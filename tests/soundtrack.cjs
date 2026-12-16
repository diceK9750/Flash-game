// Deterministic scheduling checks. Web Audio output is measured separately in the browser.
"use strict";
const assert = require("node:assert/strict"), fs = require("node:fs"), vm = require("node:vm");
const calls = [], stored = new Map();
function param() {
  return { setValueAtTime() {}, exponentialRampToValueAtTime() {}, linearRampToValueAtTime() {},
    cancelAndHoldAtTime() {}, setTargetAtTime(x) { this.target = x; } };
}
function node() {
  return { gain:param(), frequency:param(), Q:param(), connect() {}, disconnect() {}, setPeriodicWave() {},
    start(t) { calls.push(this); }, stop(t) { this.end = t || 0; } };
}
const ctx = {
  state:"running", sampleRate:8000, currentTime:0, destination:{}, createGain:node,
  createWaveShaper:node, createPeriodicWave:() => ({}), createOscillator:node, createBiquadFilter:node,
  createBufferSource:node, createBuffer:(_,n) => ({getChannelData:() => new Float32Array(n)})
};
const scope = { Hop:{}, window:{ AudioContext:class { constructor() { return ctx; } },
  localStorage:{getItem:k=>stored.get(k),setItem:(k,v)=>stored.set(k,v)} } };
vm.runInNewContext(fs.readFileSync(require.resolve("../js/audio.js"), "utf8"),scope);
const H = scope.Hop, A = H.Audio, S = H.Score;
const g = {state:"READY",history:[],body:{vx:0,vy:0}}, v = {};
let peak = 0;
function frame(dt=.016) {
  ctx.currentTime += dt;
  for (const n of A.active) if (n.end<=ctx.currentTime) n.onended();
  const state = JSON.stringify(g);
  S.update(g,v,false);
  assert.equal(JSON.stringify(g),state);
  peak = Math.max(peak,A.active.size);
}
frame(); assert.equal(calls.length,0);
A.unlock(); frame();
assert.equal(S.section,"title");
assert.equal(S.bars.length,16);
for (const bar of S.bars) assert.equal(bar[2].length,12);
let loops = 0;
for (let i=0;i<3200;i++) {
  const tick = S.tick;
  frame();
  if (S.tick < tick) loops++;
}
assert.equal(loops,2);
assert(peak < 24);
const count = calls.length;
frame(20); assert(calls.length-count<10,"no catch-up burst");
g.state = "AIM_ANGLE"; frame(); assert.equal(S.section,"aim");
g.state = "AIM_POWER"; frame(); assert.equal(S.section,"power");
g.state = "FLYING"; g.launchCutin = {mode:"full"}; frame();
assert([...A.active].some(n=>n.scoreGroup==="engine"));
A.play("LAUNCH_IMPACT");
assert(![...A.active].some(n=>n.scoreGroup==="engine"));
g.launchCutin = null;
let pose = "wind";
H.HeroAct = {choose:()=>pose};
H.Sprites = {heroLayers:()=>[]};
const foley = S.foley.bind(S), heard = [];
S.foley = (kind,k) => { heard.push(kind); foley(kind,k); };
frame(); frame();
pose="run"; frame(.33); frame();
assert.deepEqual(heard,["WHEEL","FEET"]);
H.Voice = {active:{}};
frame(); assert(S.buses.music.gain.target < .3);
H.Voice.active = null; frame(); assert.equal(S.buses.music.gain.target,.68);
const cast = ["BOOST","BOUNCE","DASH","BRAKE","STOPPER","ANGLE","GUARD"];
for (const type of cast) {
  g.history.push({type,label:type});
  frame(.5); frame();
}
assert.deepEqual(heard.slice(2),cast.map(k=>"CAST_"+k));
const pending = {type:"BOOST",label:"BOOST"};
g.history.push(pending); g.special={entry:pending}; frame();
g.special=null; g.specialCutin={type:"BOOST"}; g.combo={}; A.play("SPECIAL_BOOST"); frame();
assert.equal(heard.length,9,"no extra normal sound on success");
assert.equal(S.section,"stunt");
g.combo.skipped=true; g.combo=null; g.specialCutin=null; frame();
assert(![...A.active].some(n=>n.scoreGroup==="stunt"));
assert.equal(new Set(Object.values(S.coins).map(x=>x.join())).size,4);
assert.equal(heard.at(-1),"FEET","return to running after skip");
const atMute = heard.length;
A.setMuted(true); frame(); assert.equal(A.active.size,0);
assert.equal(stored.get("truck-crash-se-muted-v1"),"true");
g.history.push({type:"BOOST"}); frame(); A.setMuted(false); frame();
assert.equal(heard.length,atMute,"unmute does not play stale contacts");
g.body.vx=2100; frame(1); assert(heard.includes("AIR"));
g.body.grounded=true; frame(); frame();
assert.equal(heard.filter(k=>k==="SKID").length,1);
g.state="RESULT"; frame();
assert.equal(S.section,"result");
for (let i=0;i<80;i++) A.play("SPECIAL_MERCHANT");
assert(A.active.size<=S.limit);
g.state="AIM_ANGLE"; g.history=[]; frame();
assert.equal(S.section,"aim");
assert([...A.active].every(n=>n.scoreGroup==="music"));
A.setMuted(true); assert.equal(A.active.size,0);
console.log("Soundtrack PASS", {loops,peak,cast:cast.length});

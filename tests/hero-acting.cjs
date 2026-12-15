// Standalone rendering contract. Exercise the real pose selector, not a game fork.
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const read = file => fs.readFileSync(path.join(__dirname,"..",file));
const scope = {};
scope.window = scope;
vm.createContext(scope);
for (const name of ["config","graphics","hero"]) {
  vm.runInContext(read("js/"+name+".js").toString(),scope);
}
const {HeroAct:H,Anim,Comedy,Graphics} = scope.Hop;
const png = read("assets/sprites/hero/hero_flight_comic_v1/hero_repertoire.png");
const w = png.readUInt32BE(16), h = png.readUInt32BE(20);
assert.equal(w,1280);
assert.equal(h,1264);
assert.equal(Object.keys(H.cells).length,16);
for (const [id,[x,y,width,height,cx,feet]] of Object.entries(H.cells)) {
  assert(x>=0 && y>=0 && x+width<=w && y+height<=h && cx<width && feet<=height,id);
  const pose = H.motion(id,.12,1710,2);
  assert(Object.values(pose).every(v=>Number.isFinite(v) && Math.abs(v)<.5));
  for (const [key,,,radius,polygon,parent] of H.joints[id]) {
    assert(key in pose && radius>0 && polygon.length%2===0);
    assert(!parent || H.joints[id].some(([k])=>k===parent));
    polygon.forEach((n,i)=>assert(n>=0 && n<=(i%2 ? height : width),id+" "+key));
  }
}
assert.equal(H.paint({},"fly",0,0,0),false);
const body = Object.freeze({vx:410,vy:70,bounces:1});
const g = Object.freeze({state:"FLYING",body});
const choose = (name,t,game=g,ev={},still=false)=>H.choose(name,t,game,ev,null,still);
assert.equal(choose("IDLE",0,{state:"AIM_ANGLE"}),"idle");
assert.equal(choose("IDLE",0,{state:"AIM_POWER"}),"brace");
assert.equal(choose("FLIGHT_LOOP",.01,{body:{...body,bounces:0}}),"hit");
assert.equal(choose("FLIGHT_LOOP",.32),"fly");
assert.equal(choose("FLIGHT_LOOP",.8),"run");
assert.equal(choose("FLIGHT_LOOP",.8,{body:{...body,vx:1300}}),"kick");
assert.equal(choose("FLIGHT_LOOP",1.1),"wind");
assert.equal(choose("FLIGHT_LOOP",1.1,g,{},true),"fly");
assert.equal(choose("AERIAL_UP",.22),"up");
assert.equal(choose("AERIAL_DOWN",.22),"down");
assert.equal(choose("GROUND_BOUNCE",.06),"land");
assert.equal(choose("GROUND_BOUNCE",.06,{body:{...body,bounces:2}}),"squash");
assert.equal(choose("STOP_RESULT",.07),"sit");
assert.equal(choose("STOP_RESULT",.61),"proud");
assert.equal(choose("STOP_RESULT",0,g,{},true),"proud");
const contacts = ["BOOST","BOUNCE","DASH","BRAKE","ANGLE","GUARD","STOPPER"];
const reaction = hitType=>choose("FLIGHT_LOOP",2,{...g,contact:{}},{hitType,hitAge:.2,landAge:1,effAge:1});
assert.deepEqual(contacts.map(reaction),["blast","up","kick","stumble","wind","proud","sit"]);
assert.deepEqual(contacts.map(type=>H.impact({type,grand:true,t:2.1,climax:2})),
  ["blast","up","kick","stumble","wind","proud","blast"]);
assert.equal(H.impact({type:"BOOST",t:2.22}),"blast");
assert.equal(H.impact({type:"BOUNCE",t:2}),"up");
assert.deepEqual(["A","B","C","D"].map(merchantType=>choose("FLIGHT_LOOP",1,{...g,specialCutin:{merchantType}})),
  ["blast","proud","hang","up"]);
const v = {launchAt:0}, flight = {...g,phaseTime:1,body:{...body,bounces:0},effect:{label:"AERIAL DOWN"}};
assert.equal(Anim.track(flight,v).ev.effKind,"DOWN");
flight.body.bounces++;
flight.phaseTime+=.05;
const ev = Anim.track(flight,v).ev;
assert.equal(ev.effKind,null);
const stale = {merchantFx:{body,at:0,type:"D",name:"D"}};
Graphics.merchantFlourish({},flight,stale);
assert.equal(stale.merchantFx,null);
const ink = [];
Graphics.tempoText = (_,label)=>ink.push(label);
Comedy.accent({canvas:{ownerDocument:{}}},flight,ev,320,600,320,600);
assert(!ink.includes("ひぃっ") && ink.length===1);
assert.equal(Anim.track({...flight,phaseTime:0,body:{...body},effect:null},v).ev.landAge,Infinity);
console.log("Hero acting PASS: 16 drawings, joint bounds, speed, contact, specials, merchant, landing expiry and retry.");

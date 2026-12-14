// Display contract. Independent of the shared game sandbox and of external graphics packages.
const assert = require("node:assert/strict");
const fs = require("node:fs"), path = require("node:path"), vm = require("node:vm");
const scope = {};
scope.window = scope;
vm.createContext(scope);
for (const name of ["config","graphics","ui"]) {
  vm.runInContext(fs.readFileSync(path.join(__dirname,"../js",name+".js"),"utf8"),scope);
}
const { Comedy:C, UI, Graphics:G } = scope.Hop;
const names = ["IDLE","HIT","FLIGHT_LOOP","AERIAL_UP","AERIAL_DOWN","GROUND_BOUNCE","STOP_RESULT","SPECIAL_REACTION"];
const times = [0,.035,.07,.15,.23,.35,.6];
for (const name of names) {
  const poses = times.map(t => C.pose(name,t,1350,1,"AIM_POWER"));
  assert(poses.every(p => Object.values(p).every(v => Number.isFinite(v) && Math.abs(v)<1.6)));
  const changed = key => new Set(poses.map(p=>p[key])).size > 2;
  assert(changed("arm") && changed("hand") && changed("head"),name);
  if (["HIT","FLIGHT_LOOP","AERIAL_UP","AERIAL_DOWN"].includes(name)) {
    assert(changed("leg") && changed("boot") && changed("tail"),name);
    assert(poses.some(p=>p.leg*p.boot<0),name);
  }
}
assert.notDeepEqual(C.pose("FLIGHT_LOOP",.07,500,0),C.pose("FLIGHT_LOOP",.07,1600,0));
const bounce=(t,n)=>C.pose("GROUND_BOUNCE",t,1000,n);
assert(bounce(.064,1).squash>0 && bounce(.19,1).squash<0);
assert.equal(bounce(.08,1).arch,-bounce(.08,2).arch);
assert(C.pose("STOP_RESULT",.48,0,5).arm < -1);
assert.equal(C.parts(null,"HIT"),null);
assert.equal(C.parts({ready:false},"HIT"),null);
assert.equal(C.hero({}, {}, {}, {}, null,0),false);
assert.equal(C.hero({canvas:{ownerDocument:{}}},{},{state:"FLYING"},{},{short:true},0),false);
assert.equal(C.hero({canvas:{ownerDocument:{}}},{},{state:"FLYING"},{},{skipped:true},0),false);

// Exercise real rig creation/draw calls with a recording 2D context. A missing
// surface must not cause subsequent attempts to allocate on every frame.
let allocations=0,depth=0,draws=0;
const ctx = new Proxy({canvas:{ownerDocument:{}},save(){depth++},restore(){assert(depth-->0)},
  drawImage(){draws++}}, {get:(o,k)=>o[k]??(()=>{})});
scope.Path2D=class {moveTo(){} lineTo(){} closePath(){}};
scope.document={createElement(){allocations++;return {getContext:()=>ctx}}};
const cell=(frameWidth,frameHeight)=>({ready:true,image:{naturalWidth:frameWidth},data:{frameWidth,frameHeight,unit:frameHeight/96,pivot:{x:frameWidth/2,y:frameHeight-24}}});
for(const [name,cuts] of Object.entries(C.cuts)){
  const w = ["IDLE","HIT"].includes(name)||name in C.business ? 288 : 384;
  const h = name==="STOP_RESULT"?384:288, asset=cell(w,h);
  for(const [key,x,y,color,r,points] of cuts){
    assert(points.length>=6&&points.length%2===0);
    assert(points.every((p,i)=>p>=0&&p<=(i%2?h:w)),name+" "+key);
    assert(x>0&&y>0&&x<w&&y<h&&r>0&&color);
  }
  const rig=C.parts(asset,name), once=allocations;
  assert.equal(rig.parts.length,cuts.length);
  assert.equal(C.parts(asset,name),rig);
  assert.equal(allocations,once);
  const before=draws;
  const motion=name in C.business?C.business[name](.25,.8,1):C.pose(name,.16,900,3);
  assert(C.draw(ctx,rig,asset.data,200,510,1.25,motion));
  assert.equal(draws-before,cuts.length+1);
  assert.equal(depth,0);
}
scope.document.createElement=()=>{allocations++;throw Error("allocation refused")};
const refused=cell(288,288), n=allocations;
assert.equal(C.parts(refused,"HIT"),null);
assert.equal(C.parts(refused,"HIT"),null);
assert.equal(allocations,n+1);

const g=Object.freeze({state:"FLYING",phaseTime:.08,body:Object.freeze({bounces:0,grounded:false}),
  finalDistance:230,history:[],merchantStats:{revives:0},random:()=>assert.fail("presentation used RNG")});
let lines=[];
G.tempoText=(_,label)=>lines.push(label);
C.accent(ctx,g,{landAge:.02,hitAge:5,effAge:2},355,210,250,555);
C.accent(ctx,g,{landAge:5,hitAge:3,effKind:"DOWN",effAge:0},355,210,250,555);
C.accent(ctx,g,{landAge:5,hitAge:0,hitType:"BOOST",effAge:3},355,210,250,555);
assert.deepEqual(lines,[],"no stale landing, AERIAL or contact on a fresh flight");
C.accent(ctx,{...g,body:{...g.body,bounces:1}},{landAge:.2,hitAge:5,effAge:2},355,210,250,555);
assert.deepEqual(lines,["ぽよん"]);
for(const type of "ABCD") C.purchase(ctx,type,.4);
assert.deepEqual(lines.slice(-4),["ごくっ","ちりん","すいっ","ばねっ"]);
assert.equal(depth,0);
assert.match(UI.heroQuote({...g,body:{bounces:5}}),/顔なじみ/);
assert.match(UI.heroQuote({...g,endCause:{kind:"stopper"}}),/お祈り/);
assert.match(UI.heroQuote({...g,merchantStats:{revives:1}}),/生き返った/);
assert.match(UI.heroQuote({...g,history:[{type:"BOOST",label:"BOOST SPECIAL",partner:"BOUNCE"}]}),/二人/);
assert.doesNotMatch(UI.heroQuote(g),/二人|お祈り/);
console.log("Comedy PASS: 8 reaction tracks, 15 cached rigs, opposite knees, landing clocks, fallback, short/skip, 4 props and truthful quotes.");

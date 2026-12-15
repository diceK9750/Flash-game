// Exercise the actual part transforms. A whole-body spin cannot pass:
// measurements below are in trunk space, before the camera / travel tilt.
const fs = require("node:fs"), vm = require("node:vm");
const path = require("node:path"), assert = require("node:assert/strict");
const ctx = {};
vm.runInNewContext(fs.readFileSync(path.join(__dirname,"../js/hero.js"),"utf8"),{Hop:ctx});
const H = ctx.HeroAct, body = Object.freeze({vx:800,vy:-250,bounces:0});
const game = Object.freeze({body,state:"FLYING"});
const pose = (t,rm=false)=>H.choose("FLIGHT_LOOP",t,game,{},null,rm);
const keys = ["wind","sleeve","glove","cape","runner","hem","shield","thigh","shin","upper","fist","far"];
const parts = Object.fromEntries(keys.map(c=>[c,{c,x:0,y:0}]));
function frame(id,t) {
  let x=0,y=0,r=0,s=1;
  const stack=[], draws={};
  const point = (u=0,v=0)=>[x+s*u*Math.cos(r)-v*Math.sin(r),y+s*u*Math.sin(r)+v*Math.cos(r)];
  H.articulated({
    save(){ stack.push([x,y,r,s]); },
    restore(){ [x,y,r,s]=stack.pop(); },
    translate(u,v){ [x,y]=point(u,v); },
    rotate(a){ r+=s*a; },
    scale(a,b){ assert.equal(b,1); s*=a; },
    drawImage(c){ (draws[c]??=[]).push({pivot:point(),tip:point(-13,-31)}); }
  },parts,id,t);
  assert.equal(stack.length,0);
  return draws;
}
const distance = ([x,y],[a,b])=>Math.hypot(x-a,y-b);
const arms=[[],[]], steps=[];
for (let i=0;i<135;i++) {
  const t=i/60,id=pose(t);
  assert.equal(pose(t,true),"fly");
  if (id==="wind") {
    const d=frame(id,t);
    assert.deepEqual(d.wind[0].pivot,[0,0]);
    for (const side of [0,1]) {
      const shoulder=d.sleeve[side].pivot, elbow=d.glove[side].pivot;
      assert(Math.abs(distance(shoulder,elbow)-Math.hypot(17,29))<1e-6);
      const [x,y]=d.glove[side].tip;
      arms[side].push(Math.atan2(y-shoulder[1],x-shoulder[0]));
    }
  } else if (id==="run" && t>1.5) {
    const d=frame(id,t);
    assert.equal(d.fist.length,1);
    for (const side of [0,1]) {
      assert(Math.abs(distance(d.shin[side].pivot,d.thigh[side].pivot)-Math.hypot(47,2))<1e-6);
    }
    steps.push(d.shin[0].pivot[0]-d.shin[1].pivot[0]);
  }
}
const circle=2*Math.PI;
for (const path of arms) {
  let sum=0;
  for (let i=1;i<path.length;i++) {
    const step=(path[i]-path[i-1]+circle)%circle;
    assert(step>0 && step<.36);
    sum+=step;
  }
  assert(sum>circle);
}
assert(arms[0].every((a,i)=>Math.cos(a-arms[1][i])<0));
assert(Math.max(...steps)>40 && Math.min(...steps)<-40);
assert.deepEqual(H.motion("hit",.05,800,0),H.motion("hit",.09,800,0));
assert.deepEqual(Object.values(H.merchantPoses),["blast","proud","hang","up"]);
assert.equal(H.paint({},"run",0,0,0),false);
console.log("Hero wheel PASS: both palms circle independently, joints connected, alternating knees, hold and reduced mode.");

// The same 16 transparent key drawings serve the poster, launch, flight and
// result. All clocks come from the game; drawing never advances a clock.
Hop.HeroAct = {
  // Atlas rectangle, local centre of balance, sole line and world draw height.
  cells: {
    fly:     [0,0,495,375,257,373,109],
    idle:    [499,0,257,276,126,269,114],
    proud:   [760,0,243,273,128,264,114],
    brace:   [1007,0,255,251,141,249,98],
    hit:     [0,379,256,263,148,261,110],
    hang:    [260,379,270,244,143,231,103],
    blast:   [534,379,265,229,138,212,99],
    squash:  [803,379,194,229,103,224,81],
    sit:     [1001,379,235,221,116,219,85],
    run:     [0,646,212,227,118,223,101],
    wind:    [216,646,228,243,122,239,109],
    kick:    [448,646,228,227,119,214,98],
    up:      [680,646,203,305,116,304,123],
    down:    [887,646,239,250,126,243,107],
    stumble: [0,955,299,267,140,260,105],
    land:    [303,955,235,250,116,249,88]
  },

  // A child follows its parent before adding
  // its own rotation. Keep the shield/sword on the same piece as the grip.
  joints: {
    fly: [
      ["wrist",230,83,17,[178,0,275,0,284,66,252,78,243,93,211,91,193,65],"arm"],
      ["arm",251,137,18,[193,49,261,55,259,113,268,132,244,157,222,133,202,128]],
      ["hand",396,144,15,[369,135,406,56,491,60,491,153,431,171,391,169,375,156]],
      ["ankle",156,248,23,[42,168,116,168,163,214,179,237,159,283,93,349,46,321],"leg"],
      ["leg",208,235,25,[104,170,183,168,220,214,233,252,210,284,162,272,103,310]],
      ["boot",369,293,22,[329,321,355,275,383,266,395,272,449,226,495,232,495,375,382,375]],
      ["tail",182,147,24,[0,37,152,36,184,102,209,138,170,179,132,204,96,172,0,274]],
      ["hair",317,75,13,[261,26,395,23,381,95,349,73,309,74,269,99],"head"],
      ["head",310,119,13,[251,32,391,34,390,114,343,137,298,125,262,116]]
    ],
    idle: [
      ["head",103,71,6,[58,0,180,0,173,64,141,73,111,69,74,76]],
      ["arm",63,136,7,[45,123,78,139,75,182,40,166]],
      ["tail",48,141,8,[0,105,40,110,50,122,53,140,30,192,0,221]]
    ],
    proud: [
      ["head",87,68,7,[42,0,167,0,157,60,127,73,94,68,50,73]],
      ["tail",180,184,9,[175,166,211,174,218,262,182,239,178,211]]
    ],
    brace: [
      ["arm",67,120,9,[45,89,82,107,105,143,70,158,45,123]],
      ["head",154,95,6,[91,6,216,5,197,59,166,99,128,94,104,74,87,71]]
    ],
    hit: [
      ["arm",115,87,10,[45,1,143,1,103,46,123,77,110,100,56,50,30,50]],
      ["hand",168,62,8,[145,5,217,2,200,43,177,72,159,64,165,43]],
      ["boot",223,207,9,[196,193,238,183,256,263,192,263]],
      ["leg",144,194,10,[104,173,145,184,155,199,99,263,58,263]],
      ["tail",89,137,12,[0,92,90,111,99,132,86,230,5,201]]
    ],
    hang: [
      ["arm",105,70,10,[61,0,113,0,105,45,121,66,107,86,69,59]],
      ["leg",130,150,10,[47,149,131,135,146,158,111,224,57,222]],
      ["boot",207,114,12,[194,127,209,97,270,96,270,187,216,165]],
      ["tail",79,87,10,[0,0,57,0,86,78,76,108,0,189]]
    ],
    blast: [
      ["arm",136,62,8,[80,4,140,3,154,55,137,75,94,54]],
      ["hand",205,79,7,[192,70,245,31,265,43,265,103,205,96]],
      ["leg",75,159,10,[37,132,72,142,82,173,33,229,0,229]],
      ["tail",78,81,15,[0,0,77,0,101,77,70,106,0,141]]
    ],
    // Large rotations need independent, overlapping pieces (see parts).
    run: [], wind: [],
    kick: [
      ["arm",68,70,8,[25,57,75,44,81,70,56,105,26,104]],
      ["leg",94,164,8,[34,162,110,142,108,186,40,227]],
      ["boot",168,103,10,[155,86,228,32,228,130,167,121,150,105]],
      ["tail",61,50,7,[0,0,66,0,72,46,35,73,0,116]]
    ],
    up: [
      ["hand",151,73,8,[136,4,194,2,161,75,148,85,138,78]],
      ["arm",71,138,8,[25,102,60,109,86,143,52,170,23,134]],
      ["leg",108,197,8,[65,199,115,187,127,209,95,252,61,241]],
      ["boot",116,260,8,[80,245,131,250,125,305,67,305]],
      ["tail",57,198,11,[0,165,60,164,65,203,50,276,0,278]]
    ],
    down: [
      ["arm",88,85,9,[37,0,102,0,83,46,101,81,93,104,50,64]],
      ["hand",161,79,9,[145,84,146,53,158,4,202,4,185,61,166,98]],
      ["leg",114,177,11,[70,153,122,157,148,250,59,250]],
      ["boot",191,152,8,[176,145,197,128,239,149,239,219,182,215]]
    ],
    land: [
      ["arm",73,140,8,[0,79,89,120,80,150,0,141]],
      ["hand",184,138,7,[171,122,235,74,235,166,194,151]],
      ["tail",98,68,10,[0,8,130,6,118,49,100,60,75,92,0,119]]
    ],
    squash: [["tail",78,72,11,[0,9,94,3,107,57,69,70,48,116,0,109]]],
    sit: [["head",104,83,8,[61,6,164,1,160,75,126,89,79,84]]],
    stumble: [
      ["arm",59,83,7,[2,41,67,55,70,95,0,84]],
      ["hand",164,72,7,[150,71,158,27,213,24,213,78,176,89]],
      ["boot",220,123,9,[207,110,232,76,299,95,299,192,215,148]],
      ["leg",168,177,9,[144,174,178,161,244,234,244,267,157,267]]
    ]
  },


  cache: new Map(),
  sheet(ctx) {
    const img = ctx.canvas?.ownerDocument?.getElementById?.("hero-cels");
    return img?.complete && img.naturalWidth === 1280 && img.naturalHeight === 1264 ? img : null;
  },

  // Traced in local cel pixels. Cut once, at atlas resolution. The belt,
  // scabbard and shield stay on the trunk, independent of the arm cycle.
  parts(ctx,image) {
    if (this.pieces?.image === image) return this.pieces;
    const cut = (id,pivotX,pivotY,points) => {
      const [sx,sy,w,h] = this.cells[id];
      const xs = points.filter((_,i)=>!(i%2)), ys = points.filter((_,i)=>i%2);
      const x = Math.min(...xs), y = Math.min(...ys);
      const c = ctx.canvas.ownerDocument.createElement("canvas");
      c.width = Math.max(...xs)-x; c.height = Math.max(...ys)-y;
      const d = c.getContext("2d");
      d.translate(-x,-y);
      d.beginPath();
      for (let i=0; i<points.length; i+=2) d.lineTo(points[i],points[i+1]);
      d.closePath(); d.clip();
      d.drawImage(image,sx,sy,w,h,0,0,w,h);
      return {c,x:x-pivotX,y:y-pivotY};
    };
    this.pieces = {
      image,
      wind:cut("wind",0,0,[105,91,113,87,111,69,106,58,100,44,107,43,104,20,158,20,155,64,151,78,159,88,176,75,228,85,228,243,0,243,0,160,62,160,98,126,111,120,111,105]),
      sleeve:cut("wind",112,94,[88,66,94,59,104,57,109,63,110,70,121,84,121,96,116,103,110,104,103,99,94,82]),
      glove:cut("wind",95,65,[56,10,102,10,103,40,96,43,104,55,98,62,89,69,84,68,75,57,74,50,60,41]),
      // Stride: the two boots pass one another at different knee heights.
      cape:cut("wind",110,92,[0,51,73,54,89,75,115,105,115,123,102,126,75,152,0,165]),
      shield:cut("wind",172,94,[155,91,174,74,190,89,197,120,187,154,180,152,169,142,161,121]),
      runner:cut("run",0,0,[79,0,166,0,166,60,170,76,174,96,172,113,159,114,148,125,136,141,125,130,111,148,88,157,62,166,57,155,102,119,96,116,110,107,104,91,97,72,88,65,99,57,92,46,83,40]),
      hem:cut("wind",139,132,[98,146,112,138,131,129,157,129,175,145,180,150,162,151,141,160,125,158,124,141,119,147]),
      upper:cut("run",104,79,[66,78,78,67,99,66,114,70,118,85,111,94,96,89,83,90,70,91]),
      fist:cut("run",73,84,[59,83,67,76,76,75,83,79,86,89,82,97,85,108,78,114,64,116,57,111,57,103,59,99,57,93]),
      far:cut("run",167,85,[168,42,189,36,211,64,206,92,180,100,175,74,177,61,166,58]),
      thigh:cut("run",129,139,[111,145,125,130,136,140,153,121,166,116,183,116,196,122,200,132,199,142,192,151,168,148,153,153,127,159,114,157,109,153]),
      shin:cut("run",176,137,[134,185,151,164,149,158,160,145,168,136,183,132,193,143,194,154,183,174,172,188,179,214,169,227,137,227])
    };
    return this.pieces;
  },

  // Unwrapped shoulder rotation with follow-through at the elbow. The
  // off-side hand starts later in the stroke and travels behind the shield.
  wheel(t,far) {
    const phase = (t-.92)*2*Math.PI/.56;
    return phase + (far ? 2.19 : 0) - .19*Math.sin(phase + (far ? 1 : 0));
  },

  articulated(ctx,p,id,t) {
    const at = (part,x,y,angle,mirror=1) => {
      ctx.save();
      ctx.translate(x,y); ctx.rotate(angle); ctx.scale(mirror,1);
      ctx.drawImage(part.c,part.x,part.y);
      ctx.restore();
    };
    if (id === "wind") {
      at(p.cape,110,92,.08*Math.sin(t*12-1));
      for (let side=1; side>=0; --side) {
        const angle = this.wheel(t,side);
        const bend = .25*Math.sin(angle-.85) - .16;
        ctx.save();
        ctx.translate(side ? 151 : 114,side ? 91 : 94);
        ctx.rotate(angle - (side ? 1.06 : 0));
        ctx.scale(side ? -1 : 1,1);
        ctx.drawImage(p.sleeve.c,p.sleeve.x,p.sleeve.y);
        at(p.glove,-17,-29,side ? -bend : bend);
        ctx.restore();
        if (side) ctx.drawImage(p.wind.c,p.wind.x,p.wind.y);
      }
      return;
    }

    const phase = (t-.62)*2*Math.PI/.39, swing = Math.cos(phase);
    at(p.cape,109,81,.15+.11*Math.sin(phase-1.1));
    at(p.far,166,85,.53*(1-swing));
    at(p.shield,165,82,-.07);
    for (let side=1; side>=0; --side) {
      const stride = side ? -swing : swing;
      const lift = (side ? -1 : 1)*Math.sin(phase);
      const hip = .83-.97*stride+.13*lift;
      const knee = .53-.53*stride+.32*lift;
      const x = side ? 116 : 129, y = side ? 138 : 139;
      at(p.thigh,x,y,hip);
      at(p.shin,x+47*Math.cos(hip)+2*Math.sin(hip),y+47*Math.sin(hip)-2*Math.cos(hip),knee);
    }
    at(p.hem,136,116,.03*swing);
    ctx.drawImage(p.runner.c,p.runner.x,p.runner.y);
    const arm = -.89*(1-swing);
    ctx.save(); ctx.translate(104,79); ctx.rotate(arm);
    ctx.drawImage(p.upper.c,p.upper.x,p.upper.y);
    at(p.fist,-31,5,.22*Math.sin(phase-.7)-.29*(1-swing));
    ctx.restore();
  },

  motion(id, t, speed, count) {
    const hurry = Math.min(1, speed / 1700);
    const planted = ["proud","idle","brace","sit","land"].includes(id);
    const run = id === "run" || id === "wind";
    const hold = id === "fly" && t < .38;
    const rate = planted ? 5 : run ? 17 : 14;
    // Hold the startled drawing briefly. Only the drawing clock pauses.
    const beat = id === "hit" && t > .045 ? Math.max(.045,t-.055) : t;
    const clock = beat*rate + hurry*1.45*Math.sin(beat*2.6) + count*.63;
    const p = clock + .48*Math.sin(clock) + .24*Math.sin(1.57*clock);
    const a = (planted ? .28 : run ? 1.08 : hold ? .26 : 1) * (.76+.24*hurry);
    const recoil = (id === "hit" || id === "up" || id === "blast") ? Math.exp(-7*beat) : 0;
    const sink = id === "land" || id === "squash" ? Math.sin(Math.min(1,t/.2)*Math.PI) : 0;
    return {
      arch: a*.072*Math.sin(p-.4) - .14*recoil - (hold ? .068 : 0),
      squash: .064*sink + a*.021*Math.sin(2*p+.2),
      arm: a*.195*Math.sin(p),
      hand: -a*.18*Math.sin(p+.68),
      wrist: a*.17*Math.sin(p-.98), leg: -a*.22*Math.sin(p-.37),
      ankle: a*.18*Math.sin(p-1.44), boot: a*.22*Math.sin(p+.33),
      tail: .096*Math.sin(p-1.86) + .034*Math.sin(clock*1.41),
      head: a*.065*Math.sin(p-.85), hair: .046*Math.sin(p-1.48)
    };
  },

  // Skin the drawings on a sparse grid. Adjacent bones share a strip of
  // lining, even where a hand overlaps the hair or a knee crosses the cape.
  // Each vertex stores its inverse displacement per radian, computed once.
  rig(ctx,id,image,detail) {
    const cacheKey = id + detail;
    const saved = this.cache.get(cacheKey);
    if (saved?.image === image) return saved;
    const [sx,sy,w,h] = this.cells[id];
    const step = 10*detail, pad = 40*detail;
    const cols = Math.ceil((w*detail+2*pad)/step), rows = Math.ceil((h*detail+2*pad)/step);
    const width = cols*step, height = rows*step;
    const c = ctx.canvas.ownerDocument.createElement("canvas");
    c.width = width; c.height = height;
    const d = c.getContext("2d",{willReadFrequently:true});
    d.drawImage(image,sx,sy,w,h,pad,pad,w*detail,h*detail);
    const source = new Uint32Array(d.getImageData(0,0,width,height).data.buffer);
    const frame = d.createImageData(width,height);
    const joints = this.joints[id], nodes = [];
    for (let j=0; j<=rows; j++) for (let i=0; i<=cols; i++) {
      const x = (i*step-pad)/detail, y = (j*step-pad)/detail, weights = [];
      let total = 0;
      for (const [key,cx,cy,radius,polygon,parent] of joints) {
        let inside = false, dist = Infinity;
        for (let a=0, b=polygon.length-2; a<polygon.length; b=a,a+=2) {
          const ax = polygon[a], ay = polygon[a+1];
          const dx = polygon[b]-ax, dy = polygon[b+1]-ay;
          if ((ay>y) !== (ay+dy>y) && x < ax+(y-ay)*dx/dy) inside = !inside;
          const u = Math.max(0,Math.min(1,((x-ax)*dx+(y-ay)*dy)/(dx*dx+dy*dy || 1)));
          dist = Math.min(dist,(x-ax-u*dx)**2 + (y-ay-u*dy)**2);
        }
        const blend = Math.max(20,radius*2.3);
        const f = Math.min(1, .5+(inside ? .5 : -.5)*Math.sqrt(dist)/blend);
        if (f <= 0) continue;
        const wt = f*f*(3-2*f);
        total += wt;
        weights.push([key,(y-cy)*wt,(cx-x)*wt]);
        if (parent) {
          const [,px,py] = joints.find(bone=>bone[0] === parent);
          weights.push([parent,(y-py)*wt,(px-x)*wt]);
        }
      }
      nodes.push({weights,div:Math.max(1,total)/detail,dx:0,dy:0});
    }
    new Uint32Array(frame.data.buffer).set(source);
    // Only cells influenced by a joint can change. Leave the rest of the
    // original pixels in the reusable frame, including the transparent pad.
    const tiles = [];
    for (let j=0; j<rows; j++) for (let i=0; i<cols; i++) {
      const k=j*(cols+1)+i;
      if (nodes[k].weights.length || nodes[k+1].weights.length ||
          nodes[k+cols+1].weights.length || nodes[k+cols+2].weights.length) tiles.push(k);
    }
    const active = nodes.filter(n=>n.weights.length);
    const rig = {image,c,d,source,frame,out:new Uint32Array(frame.data.buffer),nodes,active,cols,tiles,pad,step};
    this.cache.set(cacheKey,rig);
    return rig;
  },

  // One bounded surface per drawing. Ghosts share the same rig. Interpolate
  // the joint offsets within each grid square, never the game's coordinates.
  deform(rig,pose) {
    const {c,d,source,frame,out,nodes,cols,tiles,step} = rig;
    const w = c.width, h = c.height;
    for (const node of rig.active) {
      let x=0, y=0;
      for (const bone of node.weights) {
        const angle = pose[bone[0]];
        x += angle*bone[1]; y += angle*bone[2];
      }
      node.dx=x/node.div; node.dy=y/node.div;
    }
    for (const k of tiles) {
      const a=nodes[k], b=nodes[k+1], e=nodes[k+cols+1], f=nodes[k+cols+2];
      const x=(k%(cols+1))*step, y=Math.floor(k/(cols+1))*step;
      for (let v=0; v<step; v++) {
        const t=v/step, left=a.dx+(e.dx-a.dx)*t, top=a.dy+(e.dy-a.dy)*t;
        const du=1+(b.dx+(f.dx-b.dx)*t-left)/step, dv=(b.dy+(f.dy-b.dy)*t-top)/step;
        let sx=x+left+.5, sy=y+v+top+.5, dest=(y+v)*w+x;
        for (let u=0; u<step; u++,sx+=du,sy+=dv) {
          out[dest++] = sx>=0 && sx<w && sy>=0 && sy<h ? source[(sy|0)*w+(sx|0)] : 0;
        }
      }
    }
    d.putImageData(frame,0,0);
  },

  paint(ctx,id,t,x,feet,mul=1,still=false,speed=800,count=0,ghost=false) {
    const image = this.sheet(ctx);
    if (!image || !this.cells[id]) return false;
    const [sx,sy,w,h,cx,cy,height] = this.cells[id], s=mul*height/h;
    try {
      if (still) {
        ctx.drawImage(image,sx,sy,w,h,x-cx*s,feet-cy*s,w*s,h*s);
      } else {
        // Supersample normal flight at ~1.5x. Keep the full artwork for close-ups.
        const detail = mul > 1.25 || h < 270 ? 1 : .5;
        const pose = this.motion(id,t,speed,count);
        ctx.save();
        try {
          ctx.translate(x,feet);
          ctx.scale(s*(1+.6*pose.squash),s*(1-pose.squash));
          ctx.translate(0,-h*.45); ctx.rotate(pose.arch); ctx.translate(0,h*.45);
          ctx.imageSmoothingEnabled = true;
          if (id === "wind" || id === "run") {
            ctx.translate(-cx,-cy);
            this.articulated(ctx,this.parts(ctx,image),id,t);
            return true;
          }
          const rig = this.rig(ctx,id,image,detail);
          // Echoes use the last drawn cel. Reuse the front cel as well
          // during hit stop, without advancing the animation or the game.
          if (ghost && !(Math.abs(rig.last-t) < .08 && rig.count === count)) {
            ctx.drawImage(image,sx,sy,w,h,-cx,-cy,w,h);
            return true;
          }
          if (!ghost && (rig.last !== t || rig.count !== count || rig.speed !== speed)) {
            this.deform(rig,pose);
            rig.last = t; rig.count = count; rig.speed = speed;
          }
          ctx.scale(1/detail,1/detail);
          ctx.drawImage(rig.c,-cx*detail-rig.pad,-cy*detail-rig.pad);
        } finally { ctx.restore(); }
      }
      return true;
    } catch { return false; }
  },

  closeup(ctx,x,y,z) {
    const image = this.sheet(ctx);
    if (!image) return false;
    try {
      // The open launch panel has no Canvas clip. Crop at the two panel
      // edges, keeping both raised hands intact at the sides.
      if (z >= 3) {
        const scale = z*.8;
        ctx.drawImage(image,0,94-150/scale,495,300/scale,x-323*scale,y-150,495*scale,300);
      } else {
        ctx.drawImage(image,241,15,155,139,x-82*z,y-78*z,155*z,139*z);
      }
      return true;
    } catch { return false; }
  },

  reactions: {
    BOOST:"blast", BOUNCE:"up", DASH:"kick", BRAKE:"stumble",
    ANGLE:"wind", GUARD:"proud", STOPPER:"sit"
  },

  merchantPoses: {A:"blast",B:"proud",C:"hang",D:"up"},

  // Keep the response visible above the left end of the diagonal wipe.
  // Finish before the next encounter. The inset never advances a timer.
  aside(ctx,type,t) {
    const id = this.merchantPoses[type];
    if (!id || t <= .07 || t >= 1.29 || !this.sheet(ctx)) return;
    const lift = Math.min(1,(t-.07)/.15,(1.29-t)/.18);
    const [, , , , , ,height] = this.cells[id];
    ctx.save();
    ctx.translate(144,163);
    const zoom = .66 + .28*lift + .08*Math.sin(Math.PI*lift);
    ctx.scale(zoom,zoom);
    ctx.globalAlpha *= lift;
    Hop.Graphics.circle(ctx,0,3,81,"#21183e");
    Hop.Graphics.circle(ctx,0,0,77,"#ffe187");
    Hop.Graphics.circle(ctx,0,0,69,"#fff5ce");
    const size = id === "blast" ? 1.31 : 1.16;
    this.paint(ctx,id,t-.07,0,height*size*.46,size);
    ctx.restore();
  },

  impact(scene) {
    const c = Hop.CONFIG, w = c.comboWitchTimes, f = c.comboFighterTimes;
    const t = scene.grand ? Hop.Graphics.grandWarp(scene,scene.t) : scene.t;
    if (scene.type === "BOOST" && t >= w.dash && t < w.liftEnd) {
      if (t >= w.rushEnd) return "up";
      const strike = Math.floor((t-w.dash)*c.comboWitchHits/(w.rushEnd-w.dash));
      return (strike & 2) ? "stumble" : "hit";
    }
    if (scene.type === "BOUNCE" && t >= f.gone && t < f.rise) return "idle";
    if (scene.type === "BRAKE" && t > .24 && t < scene.climax-.18) return "stumble";
    if (scene.type === "GUARD" && t > .32 && t < scene.climax-.18) return "proud";
    const beat = t - (scene.grand ? scene.climax : scene.type === "BOOST" ? w.blast : f.upper);
    if (beat < -.18) return "brace";
    if (beat < 0) return scene.type === "BOUNCE" ? "squash" : "hit";
    if (scene.type === "STOPPER") return beat < .4 ? "blast" : "kick";
    if (beat < .43) return this.reactions[scene.type] || "hit";
    return scene.type === "BOOST" ? "kick" : scene.type === "BOUNCE" ? "hang" : "fly";
  },

  scene(ctx,scene,k,still) {
    if (!scene) return false;
    const t = Math.max(0,scene.t-.028*k);
    const id = still || scene.short || scene.skipped ? "hit" : this.impact({...scene,t});
    return this.paint(ctx,id,t,0,Hop.CONFIG.playerRadius,1,still,1500,0,!!k);
  },

  choose(name,t,g,ev,scene,still) {
    if (name === "IDLE") return g.state === "AIM_POWER" ? "brace" : "idle";
    if (name === "STOP_RESULT") return still || t >= .48 ? "proud" : t < .30 ? "sit" : "brace";
    if (g.state === "RESULT") return "sit";
    if (still) return "fly";
    if (scene && scene.after == null && !scene.short && !scene.skipped) return this.impact(scene);
    const cut = g.specialCutin;
    const merchant = cut?.merchantType || (name === "SPECIAL_REACTION" && g.merchantVisual?.type);
    if (merchant) return this.merchantPoses[merchant];
    if (cut?.type === "STOPPER") return "blast";
    if (cut && this.reactions[cut.type]) return this.reactions[cut.type];
    if (g.contact && ev.hitAge < .39 && ev.hitAge <= ev.landAge && ev.hitAge <= ev.effAge) {
      if (ev.hitType === "BOUNCE" && ev.hitAge < .095) return "squash";
      return this.reactions[ev.hitType] || "hit";
    }
    if (name === "GROUND_BOUNCE") {
      if (t < .13) return g.body.bounces % 2 ? "land" : "squash";
      return g.body.bounces % 2 ? "hang" : "stumble";
    }
    if (name === "AERIAL_UP") return t < .075 ? "squash" : t < .37 ? "up" : "hang";
    if (name === "AERIAL_DOWN") return t < .11 ? "wind" : "down";
    if (name === "HIT" || (t < .17 && !g.body.bounces && !g.body.grounded)) return "hit";
    if (g.body.grounded) return "stumble";
    if (t < .62) return "fly";
    // A long take, two short scrambling steps, an almost convincing
    // recovery, then lose balance on the other foot next time around.
    const fast = Math.hypot(g.body.vx,g.body.vy) > 1150;
    const beat = (t-.62) % 3.7;
    if (beat < .32) return fast ? "kick" : "run";
    if (beat < .98) return "wind";
    if (beat < 1.43) return "run";
    if (beat < 1.72) return "hang";
    if (beat < 2.01) return "stumble";
    if (beat < 2.57) return "fly";
    if (beat < 3.02) return "run";
    if (beat < 3.28) return "kick";
    return g.body.vy < -450 ? "down" : "fly";
  },

  player(ctx,layer,g,ev,scene,ghost,still) {
    if (!this.sheet(ctx)) return false;
    const t = Math.max(0,(layer.name === "IDLE" ? g.phaseTime : layer.time) - .028*ghost);
    const id = this.choose(layer.name,t,g,ev,scene,still);
    const recent = g.contact && ev.hitAge < .39 && ev.hitAge <= ev.landAge && ev.hitAge <= ev.effAge;
    const clock = scene?.after === null ? scene.t : recent ? Math.min(t,ev.hitAge) : t;
    const open = !scene && g.state === "FLYING" && !g.body.grounded && !g.special && !g.specialCutin;
    const size = open ? (recent || layer.name !== "FLIGHT_LOOP" ? 1.08 : 1.21) : 1;
    return this.paint(ctx,id,clock,0,Hop.CONFIG.playerRadius,size,still,
      Math.hypot(g.body.vx,g.body.vy),g.body.bounces,!!ghost);
  }
};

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
    run: [
      ["arm",81,80,10,[54,58,95,60,91,88,68,123,39,116]],
      ["hand",177,73,7,[169,69,157,29,203,29,210,71,190,82]],
      ["leg",85,182,9,[2,156,101,162,105,187,42,227,4,227]],
      ["boot",173,158,10,[137,158,175,142,210,139,179,226,131,226]],
      ["tail",54,82,13,[0,0,72,0,67,60,54,109,23,142,0,139]]
    ],
    wind: [
      ["arm",106,65,8,[44,4,118,0,90,30,114,55,109,81,75,66]],
      ["hand",162,74,8,[149,69,167,23,219,25,208,66,168,83]],
      ["leg",109,166,10,[39,169,94,141,120,161,81,229,34,229]],
      ["boot",181,175,9,[155,177,192,158,228,187,228,243,157,243]],
      ["tail",71,91,11,[0,13,56,16,90,85,77,110,0,184]]
    ],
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

  motion(id, t, speed, count) {
    const hurry = Math.min(1, speed / 1700);
    const planted = ["proud","idle","brace","sit","land"].includes(id);
    const run = id === "run" || id === "wind";
    const hold = id === "fly" && t < .42;
    const rate = planted ? 5 : run ? 21 : 14;
    const clock = t*rate + hurry*1.45*Math.sin(t*2.6) + count*.63;
    const p = clock + .48*Math.sin(clock) + .24*Math.sin(1.57*clock);
    const a = (planted ? .28 : run ? 1.17 : hold ? .47 : 1) * (.76+.24*hurry);
    const recoil = (id === "hit" || id === "up" || id === "blast") ? Math.exp(-7*t) : 0;
    const sink = id === "land" || id === "squash" ? Math.sin(Math.min(1,t/.2)*Math.PI) : 0;
    return {
      arch: a*.072*Math.sin(p-.4) - .14*recoil,
      squash: .064*sink + a*.021*Math.sin(2*p+.2),
      arm: a*(id === "wind" ? .32 : .195)*Math.sin(p),
      hand: -a*(id === "wind" ? .29 : .18)*Math.sin(p+.68),
      wrist: a*.17*Math.sin(p-.98), leg: -a*.22*Math.sin(p-.37),
      ankle: a*.18*Math.sin(p-1.44), boot: a*.22*Math.sin(p+.33),
      tail: .085*Math.sin(p-1.74) + .033*Math.sin(clock*1.41),
      head: a*.065*Math.sin(p-.77), hair: .043*Math.sin(p-1.32)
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
    const rig = {image,c,d,source,frame,out:new Uint32Array(frame.data.buffer),nodes,cols,rows,pad,step};
    this.cache.set(cacheKey,rig);
    return rig;
  },

  // One bounded surface per drawing. Ghosts share the same rig. Interpolate
  // the joint offsets within each grid square, never the game's coordinates.
  deform(rig,pose) {
    const {c,d,source,frame,out,nodes,cols,rows,step} = rig;
    const w = c.width, h = c.height;
    for (const node of nodes) {
      let x=0, y=0;
      for (const bone of node.weights) {
        const angle = pose[bone[0]];
        x += angle*bone[1]; y += angle*bone[2];
      }
      node.dx=x/node.div; node.dy=y/node.div;
    }
    for (let j=0; j<rows; j++) for (let i=0; i<cols; i++) {
      const k=j*(cols+1)+i, a=nodes[k], b=nodes[k+1], e=nodes[k+cols+1], f=nodes[k+cols+2];
      const x=i*step, y=j*step;
      if (!a.weights.length && !b.weights.length && !e.weights.length && !f.weights.length) continue;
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
        const rig = this.rig(ctx,id,image,detail), pose = this.motion(id,t,speed,count);
        // A trailing echo may reuse a recent frame of the same drawing.
        // The leading actor always samples the exact current clock.
        if (!ghost || !(Math.abs(rig.last-t) < .08 && rig.count === count)) {
          this.deform(rig,pose);
          rig.last = t; rig.count = count;
        }
        ctx.save();
        try {
          ctx.translate(x,feet);
          ctx.scale(s*(1+.6*pose.squash),s*(1-pose.squash));
          ctx.translate(0,-h*.45); ctx.rotate(pose.arch); ctx.translate(0,h*.45);
          ctx.imageSmoothingEnabled = true;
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
    if (merchant) return ({A:"blast",B:"proud",C:"hang",D:"up"})[merchant];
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
    if (beat < .59) return "wind";
    if (beat < .92) return "run";
    if (beat < 1.25) return "hang";
    if (beat < 1.55) return "stumble";
    if (beat < 2.43) return "fly";
    if (beat < 2.82) return fast ? "run" : "wind";
    if (beat < 3.12) return "kick";
    return "fly";
  },

  player(ctx,layer,g,ev,scene,ghost,still) {
    if (!this.sheet(ctx)) return false;
    const t = Math.max(0,(layer.name === "IDLE" ? g.phaseTime : layer.time) - .028*ghost);
    const id = this.choose(layer.name,t,g,ev,scene,still);
    const clock = scene?.after === null ? scene.t : g.contact ? Math.min(t,ev.hitAge) : t;
    return this.paint(ctx,id,clock,0,Hop.CONFIG.playerRadius,1,still,
      Math.hypot(g.body.vx,g.body.vy),g.body.bounces,!!ghost);
  }
};

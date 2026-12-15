"use strict";
// Presentation only. IDs, collisions, physics and spawn weights live elsewhere.
// asset is reserved for a future image renderer; null always uses Canvas shapes.
// color (name label, contact tag/effect, Canvas fallback body) follows the redesign sprites, darkened for
// >= 4.8:1 contrast on the label box (#fff9e9) and >= 3.9:1 on the sky behind the contact tag.
Hop.CAST = Object.freeze({
  HERO: { name: "勇者", gender: "男", color: "#2467ac", shape: "hero", effect: "いざ、空の旅！", asset: null },
  BOOST: { name: "魔法使い", gender: "女", color: "#b8460f", shape: "witch", effect: "爆風でひとっ飛び！", asset: null },
  BOUNCE: { name: "武闘家", gender: "女", color: "#337c2f", shape: "fighter", effect: "空まで蹴り上げ！", asset: null },
  BRAKE: { name: "盗賊", gender: "男", color: "#866b15", shape: "thief", effect: "推進力を半分いただき！", asset: null },
  ANGLE: { name: "遊び人", gender: "男", color: "#bf3a6e", shape: "jester", effect: "くるりと方向転換！", asset: null },
  DASH: { name: "戦士", gender: "女", color: "#a8231b", shape: "warrior", effect: "猛突進！", asset: null },
  GUARD: { name: "賢者", gender: "女", color: "#2b6cb0", shape: "sage", effect: "結界をどうぞ！", asset: null },
  STOPPER: { name: "僧侶", gender: "女", color: "#1f44a8", shape: "cleric", effect: "ここでひと休み！", asset: null },
  SPECIAL_ONLY: { name: "商人", gender: "女", color: "#a3369a", shape: "merchant", effect: "とっておきの品！", asset: null, spawn: false }
});
// The panorama is painted once at game resolution. Keep the warm, darkest values
// below the characters' feet and let the cool distant silhouettes fade into haze.
Hop.Landscape = {
  create(doc) {
    const layers = [];
    let ctx, seed = 73;
    // A local seed keeps the terrain stable across reloads without touching gameplay RNG.
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const rect = (x, y, w, h, color) => { ctx.fillStyle = color; ctx.fillRect(x, y, w, h); };
    const oval = (x, y, w, h, color) => {
      ctx.fillStyle = color; ctx.beginPath(); ctx.ellipse(x, y, w, h, 0, 0, Math.PI * 2); ctx.fill();
    };
    const poly = (color, ...points) => Hop.Graphics.polygon(ctx, points, color);
    const line = (color, width, ...points) => Hop.Graphics.line(ctx, points, color, width);
    const gradient = (y0, y1, ...colors) => {
      const g = ctx.createLinearGradient(0, y0, 0, y1);
      colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color)); return g;
    };
    const strip = (width, top, bottom, speed, rise, paint, wind = 0) => {
      const canvas = doc.createElement("canvas");
      canvas.width = width + 1; canvas.height = bottom - top;
      ctx = canvas.getContext("2d"); ctx.translate(0, -top);
      paint(width);
      // Duplicate the first column so subpixel scrolling cannot expose a seam.
      ctx.drawImage(canvas, 0, 0, 1, canvas.height, width, top, 1, canvas.height);
      layers.push({ canvas, width, top, speed, rise, wind });
    };
    strip(1344, -32, 752, 0, 0, w => {
      rect(0, -32, w, 784, gradient(0, 540, "#389ddd", "#7ddbf7", "#d4f7f6", "#fff8d1"));
      const glow = ctx.createRadialGradient(1096, 129, 36, 1096, 129, 317);
      glow.addColorStop(0, "#fffcd9"); glow.addColorStop(0.25, "#fffbd7a8"); glow.addColorStop(1, "#fffcdc00");
      rect(750, -32, 594, 480, glow);
      for (const x of [220, 492, 651, 924, 1180]) poly("#fffdea23", [1096, 129], [x, 540], [x + 94, 540]);
      oval(1096, 129, 44, 44, "#fffef0");
      for (let i = 0; i < 19; i++) {
        const x = random() * w, y = 40 + random() * 260;
        poly("#ffffff32", [x - 106, y + 18], [x + 53, y - 10], [x, y + 3]);
      }
    });
    strip(1820, 40, 402, 0.045, 0.064, () => {
      const cloud = (x, y, s) => {
        ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
        const bank = [[-98, -8, 26], [-65, -15, 37], [-38, -38, 23], [-9, -30, 56], [36, -20, 37], [73, -12, 30], [104, -6, 15]];
        for (const [u, v, r] of bank) oval(u, v, r, r, "#fffef4");
        const shade = gradient(-44, 27, "#edfefd", "#ceeffd", "#e9ffff");
        for (const [u, v, r] of bank) oval(u - 5, v + 9, r, r * 0.76, shade);
        oval(-6, 10, 151, 12, shade);
        oval(-72, 0, 108, 5, "#efffff"); oval(86, 30, 68, 3, "#f5ffff");
        oval(17, -21, 36, 19, "#fffef4"); oval(55, -10, 36, 10, "#fffef4");
        ctx.restore();
      };
      cloud(187, 187, 1); cloud(461, 122, 0.47); cloud(770, 258, 0.76); cloud(1240, 213, 1.17);
      cloud(310, 346, 1.63); cloud(961, 356, 1.19); cloud(1580, 152, 0.94); cloud(1570, 318, 1.26);
      for (const [x, y, r] of [[359, 212, 7], [381, 195, 11], [414, 200, 6], [1470, 207, 8]]) {
        line("#568aba", 2, [x - r, y - 4], [x - 2, y - 2], [x, y + 1], [x + 3, y - 3], [x + r, y - 6]);
      }
    }, 7);
    strip(1820, 190, 586, 0.105, 0.24, w => {
      const mountain = (x, y, s) => {
        ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
        const face = gradient(0, 220, "#85b3d8", "#94cde5", "#ccece4");
        poly(face, [-246, 210], [-156, 129], [-129, 113], [-87, 63], [-68, 71], [-27, 18], [-19, 21],
          [0, 0], [48, 61], [60, 53], [102, 109], [119, 100], [235, 210]);
        poly("#c2e6ed", [0, 0], [48, 61], [60, 53], [102, 109], [119, 100], [182, 161], [100, 121],
          [63, 77], [71, 113], [27, 63], [29, 91], [8, 68], [-18, 113], [4, 41], [-12, 49]);
        poly("#f4ffff", [-47, 52], [-27, 18], [-19, 21], [0, 0], [48, 61], [26, 44], [27, 52],
          [5, 26], [1, 45], [-7, 34], [-19, 57], [-25, 41]);
        poly("#deeff8", [-110, 96], [-87, 63], [-68, 71], [-82, 74], [-89, 86], [-94, 81]);
        ctx.restore();
      };
      for (const [x, y, s] of [[-26, 320, 1], [406, 289, 1], [782, 278, 1.2], [1172, 297, 1.05],
        [1470, 240, 1.33], [1794, 320, 1], [198, 225, 1.34], [612, 336, 1], [1257, 360, 0.75]]) mountain(x, y, s);
      rect(0, 340, w, 246, gradient(340, 460, "#e6fffa00", "#d6f6f1"));
      poly(gradient(315, 482, "#68b5cd", "#b5e2d4"), [0, 372], [65, 346], [208, 424], [378, 353], [476, 390],
        [524, 375], [727, 441], [922, 365], [1107, 433], [1312, 323], [1458, 398], [1620, 357], [1708, 404], [w, 372], [w, 586], [0, 586]);
    });
    strip(1720, 208, 636, 0.19, 0.315, w => {
      const trees = (x, y, h) => {
        oval(x, y - h / 2, h * 0.18, h / 2, "#62aa9b");
        oval(x + 2, y - h * 0.6, h * 0.11, h * 0.37, "#86c594");
      };
      const tower = (x, y, r, h, flag) => {
        rect(x - r, y, 2 * r, h, "#fff5d7"); rect(x - r, y, r * 0.92, h, "#aacbd5");
        rect(x - r - 2, y, 2 * r + 4, 5, "#849fb9");
        const tip = y - 2.7 * r;
        poly("#6387b5", [x - r - 4, y], [x, tip], [x + r + 4, y]);
        poly("#82c5da", [x - 1, y], [x, tip], [x + r + 4, y]);
        for (let i = 12; i < h - 7; i += 19) {
          for (const dx of [-6, 4]) rect(x + dx, y + i, 3, 7, "#749abb");
        }
        if (flag) {
          rect(x - 1, tip - 17, 2, 19, "#8f979e");
          poly("#e46e66", [x, tip - 18], [x + 17, tip - 16], [x + 28, tip - 20], [x + 21, tip - 13], [x + 25, tip - 9], [x, tip - 8]);
        }
      };
      tower(1058, 298, 17, 102, true); tower(1091, 323, 13, 77, false);
      tower(1021, 337, 14, 67, false); tower(1118, 345, 11, 59, true);
      rect(988, 364, 141, 47, "#fff1cc"); rect(988, 364, 141, 5, "#aac2cb");
      for (let x = 998; x < 1129; x += 11) rect(x, 358, 6, 7, "#fff1cc");
      tower(1053, 349, 12, 52, false); tower(986, 354, 11, 52, true);
      // A stone causeway leads up to the castle's bluff.
      rect(738, 417, 239, 6, "#81acae");
      for (let x = 738; x < 975; x += 35) {
        ctx.beginPath(); ctx.arc(x + 17.5, 437, 17.5, Math.PI, 2 * Math.PI);
        ctx.strokeStyle = "#81acae"; ctx.lineWidth = 6; ctx.stroke();
        rect(x - 3, 436, 6, 34, "#81acae");
      }
      poly("#77b2a8", [850, 471], [939, 431], [964, 395], [1137, 391], [1190, 433], [1300, 491]);
      poly("#a0c59f", [1006, 460], [1051, 396], [1137, 393], [1186, 427]);
      for (let i = 0; i < 65; i++) {
        const x = 26 + random() * (w - 52);
        trees(x, 445 + 13 * Math.cos(x / 83), 12 + random() * 33);
      }
      for (const center of [143, 381, 685, 1194, 1512]) {
        for (let i = 0; i < 12; i++) {
          const x = center + 124 * random() - 62, y = 412 + i * 2 + random() * 8, r = 7 + 8 * random();
          rect(x - r, y, 2 * r, 25, "#fff0ce"); rect(x - r, y, r, 25, "#bfccbf");
          poly(i % 2 ? "#cf8b7b" : "#e8a574", [x - r - 3, y], [x, y - r], [x + r + 3, y]);
          rect(x + 2, y + 3, 4, 6, "#8ca8a6");
        }
      }
      poly("#fff1cc", [205, 390], [225, 390], [233, 440], [197, 440]);
      poly("#db8b6b", [200, 391], [215, 372], [230, 391]);
      ctx.save(); ctx.translate(215, 390); ctx.rotate(0.54);
      for (let i = 0; i < 4; i++) {
        rect(-1, -43, 2, 43, "#8ca9ae"); rect(1, -42, 8, 30, "#fff7dc"); ctx.rotate(Math.PI / 2);
      }
      ctx.restore(); oval(215, 390, 5, 5, "#a76d63");
      for (let x = 0; x < w; x += 4) {
        const y = 445 - 10 * Math.cos(x / w * Math.PI * 6);
        oval(x, y, 10, 5 + random() * 12, "#75b794");
      }
      rect(0, 445, w, 191, gradient(445, 535, "#75b794", "#c3df8b"));
    });
    strip(1480, 406, 655, 0.425, 0.55, w => {
      const hill = (color, y, ...curves) => {
        ctx.beginPath(); ctx.moveTo(0, y);
        for (const curve of curves) ctx.bezierCurveTo(...curve);
        ctx.lineTo(w, 655); ctx.lineTo(0, 655); ctx.fillStyle = color; ctx.fill();
      };
      hill("#a7d673", 460, [290, 460, 414, 543, 796, 463], [1100, 400, 1210, 460, w, 460]);
      hill("#d8ea83", 469, [331, 469, 428, 552, 831, 470], [1158, 403, 1222, 469, w, 469]);
      hill("#83c47e", 501, [220, 501, 311, 427, 727, 488], [1081, 540, 1347, 501, w, 501]);
      for (let x = 0; x < w; x += 5) {
        const y = 509 - 18 * Math.sin(x / w * Math.PI * 4);
        oval(x, y, 14, 6 + random() * 10, "#68b58b");
        if (x % 120 < 20 && x > 20) treesAtHill(x, y, 25 + random() * 35);
      }
      function treesAtHill(x, y, h) {
        oval(x, y - h / 2, 7, h / 2, "#58a781"); oval(x + 3, y - h / 2 - 3, 4, h / 2, "#8ac65e");
      }
      hill(gradient(488, 595, "#bfdf64", "#e1ef85", "#9acb59"), 502,
        [172, 502, 308, 542, 742, 498], [998, 472, 1293, 502, w, 502]);
      for (let i = 0; i < 305; i++) {
        const x = random() * w, y = 526 + random() * 82;
        oval(x, y, 1 + random() * 15, 0.5 + random() * 1.5, i % 3 ? "#91c7568c" : "#fff9a5");
      }
    });
    strip(960, 554, 752, 1, 1, w => {
      rect(0, 575, w, 20, gradient(575, 594, "#aed354", "#4b9a55"));
      rect(0, 594, w, 101, gradient(594, 676, "#c78651", "#ffe09e", "#f2c97e", "#dc9e58"));
      rect(0, 596, w, 4, "#aa6b45");
      rect(0, 603, w, 4, "#f7ba75"); rect(0, 663, w, 3, "#f0bc74");
      for (let i = 0; i < 84; i++) {
        const x = random() * w, y = 610 + random() * 59, s = random() * 18 + 4;
        poly(i % 2 ? "#ffecb493" : "#dc9c5766", [x - s, y], [x + 3, y - 3], [x + s, y], [x, y + 2]);
      }
      rect(0, 677, w, 75, gradient(677, 726, "#b7d84f", "#529e48", "#22735e"));
      for (const far of [true, false]) {
        const s = far ? 0.55 : 1;
        const leaf = far ? ["#86c047", "#65a94c", "#cee961"] : ["#88c93a", "#468f45", "#bada41"];
        for (let i = 0; i < 400; i++) {
          const x = random() * w, y = far ? 579 + random() * 12 : 681 + random() * 52, h = (5 + random() * 14) * s;
          poly(leaf[i % 3], [x - 9 * s, y - h], [x - 2 * s, y - 4 * s], [x + 4 * s, y - h - 3], [x + 3 * s, y - 5 * s],
            [x + 12 * s, y - h * 0.7], [x + 5 * s, y], [x - 5 * s, y]);
          if (i % 9 === 0) {
            const color = i % 4 ? "#fffce3" : "#ff9a76";
            for (let a = 0; a < 6; a++) oval(x + Math.cos(a * 1.047) * 3.5 * s, y - h + Math.sin(a * 1.047) * 3.5 * s, s * 2.7, s * 2.7, color);
            oval(x, y - h, 2.5 * s, 2.5 * s, "#ffb628");
          }
        }
      }
      for (let i = 0; i < 21; i++) {
        const x = 15 + random() * (w - 30), y = i % 3 ? 668 + random() * 11 : 603 + random() * 7;
        const r = 4 + random() * 9;
        oval(x - 3, y + 1, r * 1.25, 2, "#a4633d85");
        poly("#b78b6c", [x - r, y], [x - r * 0.7, y - 5], [x + 2, y - 7], [x + r, y - 1], [x + r * 0.5, y + 2]);
        poly("#ffe0a1", [x - r * 0.7, y - 5], [x + 2, y - 7], [x + r, y - 1], [x, y - 2]);
      }
    });
    return layers;
  },
  draw(ctx, camX, camY, time, reduced) {
    const c = Hop.CONFIG, ground = c.groundY + camY, doc = ctx.canvas?.ownerDocument;
    ctx.save();
    try {
      if (doc && this.layers === undefined) this.layers = this.create(doc);
      if (this.layers) {
        ctx.imageSmoothingEnabled = true;
        for (const layer of this.layers) {
          const { canvas, width, top, speed, rise, wind } = layer, y = top + rise * camY;
          if (y > c.height + 32) break;
          if (speed === 0) { ctx.drawImage(canvas, -32, y); continue; }
          const offset = reduced && speed < 1 ? 0 : (camX * speed + time * wind) % width;
          for (let x = -offset - (offset < 32 ? width : 0); x < c.width + 32; x += width) ctx.drawImage(canvas, x, y);
        }
      }
    } catch (_) { this.layers = null; }
    if (!this.layers) {
      // Canvas allocation can fail under memory pressure. No images or DOM required.
      Hop.Graphics.circle(ctx, 1064, 129, 44, "#fff8cb");
      for (let x = 0; x < c.width + 440; x += 440) Hop.Graphics.polygon(ctx, [[x - 260, ground], [x, ground - 185], [x + 260, ground]], "#8fcabc");
      ctx.fillStyle = "#92c755"; ctx.fillRect(-32, ground - 29, c.width + 64, 200);
      ctx.fillStyle = "#f7d089"; ctx.fillRect(-32, ground, c.width + 64, 83);
    }
    ctx.restore();
  }
};

Hop.Graphics = {
  polygon(ctx, points, color) {
    ctx.fillStyle = color; ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath(); ctx.fill();
  },
  circle(ctx, x, y, radius, color) {
    ctx.fillStyle = color; ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill();
  },
  line(ctx, points, color, width = 5) {
    ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.stroke();
  },
  character(ctx, id, x, feet, scale = 1, pose = 0) {
    const role = Hop.CAST[id] || Hop.CAST.HERO;
    const ink = "#26394b", skin = "#ffd9a4", hair = "#503a39";
    ctx.save(); ctx.translate(x, feet); ctx.scale(scale, scale);
    const shape = role.shape, color = role.color;
    this.line(ctx, [[-10, -19], [-12, 0]], ink, 9);
    this.line(ctx, [[10, -19], [shape === "fighter" ? 32 : 13, shape === "fighter" ? -20 - pose * 12 : 0]], ink, 9);
    this.polygon(ctx, [[-17, -44], [15, -44], [20, -16], [-20, -16]], color);
    if (role.gender === "女") this.polygon(ctx, [[-17, -62], [17, -62], [22, -32], [-22, -32]], hair);
    this.circle(ctx, 0, -54, 17, skin);
    this.line(ctx, [[-18, -39], [-27, -24]], color, 9);
    this.line(ctx, [[17, -39], [27, -32]], color, 9);
    this.circle(ctx, -5, -55, 2.2, ink); this.circle(ctx, 6, -55, 2.2, ink);
    this.line(ctx, [[-3, -46], [3, -46]], ink, 2);
    ctx.fillStyle = "#f6d879"; ctx.fillRect(-17, -26, 34, 5);
    if (shape === "hero" || shape === "warrior") {
      this.polygon(ctx, [[-16, -41], [-29, -9], [-7, -18]], shape === "hero" ? "#d64a48" : "#f09942");
      this.polygon(ctx, [[-17, -61], [-13, -72], [13, -72], [18, -61]], "#dde6e5");
      this.polygon(ctx, [[-7, -72], [0, -82], [7, -72]], color);
      this.line(ctx, [[27, -20], [34, -64]], "#e8f2f5", shape === "warrior" ? 10 : 7);
      this.line(ctx, [[22, -30], [38, -28]], "#b88634", 5);
      this.polygon(ctx, [[-32, -37], [-16, -37], [-17, -17], [-24, -10], [-33, -18]], "#f2cb65");
      this.line(ctx, [[-25, -32], [-25, -20]], color, 4);
    } else if (shape === "witch") {
      this.polygon(ctx, [[-24, -67], [1, -97], [19, -67]], color);
      this.line(ctx, [[-28, -66], [25, -66]], color, 8);
      this.line(ctx, [[28, -4], [30, -73]], "#725039", 6);
      this.circle(ctx, 30, -78, 9, "#f6ca65");
    } else if (shape === "fighter") {
      this.line(ctx, [[-16, -62], [17, -62], [30, -51]], "#fff4dc", 7);
      this.circle(ctx, -20, -66, 8, hair); this.circle(ctx, 20, -66, 8, hair);
      this.circle(ctx, -27, -25, 9, color); this.circle(ctx, 28, -34, 9, color);
    } else if (shape === "jester") {
      this.polygon(ctx, [[-18, -66], [-27, -85], [-4, -74], [17, -88], [19, -65]], color);
      this.circle(ctx, -27, -85, 5, "#ffe27b"); this.circle(ctx, 17, -88, 5, "#ffe27b");
      this.circle(ctx, 0, -51, 4, "#e86d65");
      this.circle(ctx, 32, -47, 8, "#f2ca60");
    } else if (shape === "thief") {
      this.polygon(ctx, [[-21, -56], [-15, -75], [3, -86], [22, -59], [11, -66], [-9, -66]], color);
      this.line(ctx, [[-13, -48], [13, -48]], color, 7);
      this.line(ctx, [[25, -27], [39, -56], [37, -76], [29, -82], [23, -73]], "#516576", 4);
    } else if (shape === "sage") {
      this.polygon(ctx, [[-18, -64], [-12, -88], [12, -88], [18, -64]], "#efe3ff");
      this.line(ctx, [[-12, -72], [12, -72]], color, 6);
      ctx.fillStyle = "#f9e9ad"; ctx.fillRect(-34, -39, 23, 25);
      this.line(ctx, [[-22, -38], [-22, -15]], color, 2);
      this.line(ctx, [[27, -5], [27, -65]], "#765041", 5);
      this.circle(ctx, 27, -71, 8, color);
    } else if (shape === "cleric") {
      this.polygon(ctx, [[-20, -62], [-17, -85], [0, -94], [17, -85], [20, -62]], "#fff5dd");
      this.polygon(ctx, [[0, -87], [6, -79], [0, -71], [-6, -79]], color);
      this.line(ctx, [[28, -7], [28, -63]], "#bd9b49", 5);
      ctx.strokeStyle = "#bd9b49"; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(28, -72, 10, 0, Math.PI * 2); ctx.stroke();
    } else if (shape === "merchant") {
      this.line(ctx, [[-20, -69], [20, -69]], color, 9);
      this.polygon(ctx, [[-16, -71], [-10, -85], [13, -82], [17, -71]], color);
      ctx.fillStyle = "#c9904c"; ctx.fillRect(18, -29, 24, 28);
      this.line(ctx, [[23, -29], [23, -37], [36, -37], [36, -29]], ink, 3);
    }
    ctx.restore();
  },
  // Truck entrance after the launch cut-in (display only): rush-in time (s) and start offset (px, left of its spot).
  truckRushIn: 0.22, truckRushInPx: 420,
  truck(ctx, x, ground, view = null) {
    if (Hop.Sprites?.drawTruck?.(ctx, x, ground, view)) return true; // HD truck still when loaded (display only), else the Canvas truck
    ctx.save(); this.lcViewClip(ctx, view); ctx.translate(x, ground); ctx.scale(1.12, 1.12);
    ctx.fillStyle = "#faf3da"; ctx.fillRect(-110, -91, 91, 70);
    ctx.fillStyle = "#e79748"; ctx.fillRect(-17, -72, 48, 51);
    ctx.fillStyle = "#a3dfed"; ctx.fillRect(-9, -65, 29, 24);
    ctx.fillStyle = "#687886"; ctx.fillRect(-112, -24, 149, 10);
    this.circle(ctx, -80, -12, 15, "#344655"); this.circle(ctx, 12, -12, 15, "#344655");
    this.circle(ctx, -80, -12, 6, "#e8e5d7"); this.circle(ctx, 12, -12, 6, "#e8e5d7");
    ctx.fillStyle = "#fff8ba"; ctx.fillRect(24, -35, 9, 8); ctx.restore(); return false;
  },
  contactEffect(ctx, type, x, y, age) {
    const color = Hop.CAST[type]?.color || "#8d622f";
    // 2026-10-15 smooth: uniform pop-in with a small overshoot and an eased fade (was a linear fade on a static shape).
    const u = Math.max(0, Math.min(1, age / 0.65)), pin = Math.max(0, Math.min(1, age / 0.16)), b = 1.7;
    const pop = Hop.Graphics.smooth ? 0.55 + 0.45 * (1 + (b + 1) * (pin - 1) ** 3 + b * (pin - 1) ** 2) : 1;
    ctx.save(); ctx.translate(x, y); ctx.globalAlpha = Hop.Graphics.smooth ? (1 - u) * (1 - u) * (1 + 2 * u) : Math.max(0, 1 - age / 0.65); ctx.scale(pop, pop);
    if (type === "BOOST") {
      const rays = Array.from({ length: 16 }, (_, i) => { const a = i * Math.PI / 8; const r = i % 2 ? 25 : 58; return [Math.cos(a) * r, Math.sin(a) * r]; });
      this.polygon(ctx, rays, "#ffd05d");
    } else if (type === "BRAKE") this.line(ctx, [[-70, 30], [0, 0], [70, -55]], color, 5);
    else if (type === "GUARD" || type === "STOPPER") {
      ctx.strokeStyle = color; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, 40 + age * 40, 0, Math.PI * 2); ctx.stroke();
    } else if (type === "ANGLE") {
      ctx.font = "bold 65px system-ui"; ctx.fillStyle = color; ctx.fillText("?!", -22, 0);
    } else {
      const up = type === "BOUNCE";
      for (let i = -1; i <= 1; i++) this.line(ctx, up ? [[i * 20, 35], [i * 20 + 15, -45]] : [[-80, i * 18], [35, i * 18]], color, 6);
    }
    ctx.restore();
  },
  // Display-only: early ToE/Destiny2/Symphonia-feel band cut-in progress (pure). age = total - remaining.
  // Short flash → band wipe across → hold → fade. Original geometry — not a frame copy. Never mutates game.
  specialCutinStyle(age, reducedMotion = false, strong = false) {
    const c = Hop.CONFIG, total = c.specialCutinDuration;
    const idle = { visible: false, alpha: 0, wipe: 0, portraitPop: 1, shakeX: 0, shakeY: 0, flash: 0, slide: 0 };
    if (!(age >= 0) || age >= total) return idle;
    if (reducedMotion) {
      return age < c.specialCutinReducedDuration
        ? { ...idle, visible: true, alpha: 1, wipe: 1, portraitPop: 1, slide: 0 }
        : idle;
    }
    // 2026-10-15 smooth: one continuous envelope per channel (no steps at the beat boundaries), overshoot pop,
    // slow push-in during the hold, eased slide-out exit. Beat times / covering / reduced still unchanged.
    const impactT = c.specialCutinImpact, wipeT = c.specialCutinWipe, inT = impactT + wipeT;
    const holdEnd = inT + c.specialCutinHold, cl = u => Math.max(0, Math.min(1, u));
    const easeOutQuart = u => 1 - (1 - cl(u)) ** 4, smooth = u => { u = cl(u); return u * u * (3 - 2 * u); };
    const shakeMul = strong ? 1.35 : 1, flashMul = strong ? 1.25 : 1;
    let alpha = 1, slide = 0;
    const uIn = cl(age / inT), env = (1 - uIn) ** 2;
    // Flash: peak at the hit, fades out smoothly by the end of the wipe.
    const flash = age < inT ? c.specialCutinFlashPeak * flashMul * (1 - smooth(uIn)) ** 1.6 : 0;
    // Shake: continuous decaying envelope over the whole entry (sum of two incommensurate sines, sub-frame smooth).
    const amp = env * c.specialCutinShakePx * shakeMul;
    const shakeX = (Math.sin(age * 71) * 0.65 + Math.sin(age * 113 + 1.3) * 0.35) * amp, shakeY = (Math.cos(age * 89) * 0.65 + Math.cos(age * 131 + 0.4) * 0.35) * amp * 0.6;
    // Wipe: anticipation (tiny reveal) then fast ease-out reveal, one curve.
    const wipe = age < impactT ? 0.08 + 0.2 * smooth(age / impactT) : 0.28 + 0.72 * easeOutQuart((age - impactT) / wipeT);
    // Portrait: pop that settles with one soft rebound (uniform scale), exactly 1 from the hold on.
    const P = c.specialCutinPortraitPop - 1;
    const portraitPop = age < inT ? 1 + P * (1 - uIn) ** 2 * Math.cos(uIn * Math.PI * 1.5) : 1; // ends at exactly 1, zero slope
    if (age > holdEnd) { // exit: ease-in slide to the right + smooth fade (follow-through)
      const u = cl((age - holdEnd) / Math.max(1e-6, total - holdEnd));
      alpha = 1 - smooth(u); slide = u * u;
    }
    return { visible: alpha > 0.01, alpha, wipe, portraitPop, shakeX, shakeY, flash, slide };
  },
  // Display-only (pure): true while the cut-in covers the stage — until its fade-out starts, or for the
  // reducedMotion still. The SPECIAL SUCCESS panel waits for this (UI), so it never sits on the face.
  specialCutinCovering(cut, reducedMotion = false) {
    if (!cut) return false;
    const c = Hop.CONFIG, age = cut.total - cut.remaining;
    if (!(age >= 0)) return false;
    return age < (reducedMotion ? c.specialCutinReducedDuration : c.specialCutinImpact + c.specialCutinWipe + c.specialCutinHold);
  },
  // The face sheets have a dark blue backdrop. Carry that ink into a slashed panel
  // and leave a single bright colour for the class and the double rule.
  cutinLight: {
    BOOST: "#ffb451", BOUNCE: "#b0f662", DASH: "#ff775b", BRAKE: "#ce96ff",
    ANGLE: "#ff8fc9", GUARD: "#68eeff", STOPPER: "#ffdc73", SPECIAL_ONLY: "#ffe36f"
  },
  merchantCaption: { A: "仲間の加速を増幅", B: "光をためて復活", C: "空をひとっ飛び", D: "バウンドを強化" },
  specialCutin(ctx, g, visual) {
    const cut = g.specialCutin; if (!cut) return;
    const c = Hop.CONFIG, age = cut.total - cut.remaining + this.subStep(g, g.combo ? g.combo.rate || 1 : 1);
    const style = this.specialCutinStyle(age, !!visual?.reducedMotion, !!cut.strong);
    if (!style.visible) return;
    const accent = cut.strong ? "#e8c878" : (Hop.CAST[cut.castId]?.color || "#674488");
    const tilt = c.specialCutinBandTiltDeg * Math.PI / 180;
    const bandH = c.specialCutinBandHeight;
    const cy = c.height * 0.48;
    const reveal = Math.max(0.02, Math.min(1, style.wipe));
    const bandW = c.width * 1.15;
    ctx.save();
    ctx.globalAlpha = style.alpha;
    ctx.translate(style.shakeX, style.shakeY);
    // Modest dim (early inserts were brief overlays)
    ctx.fillStyle = cut.strong ? "rgba(36,28,10,0.28)" : "rgba(10,10,18,0.30)";
    ctx.fillRect(-20, -20, c.width + 40, c.height + 40);
    if (style.flash > 0.01) {
      ctx.save();
      ctx.globalAlpha = Math.min(1, style.flash);
      ctx.fillStyle = cut.strong ? "#fff6d8" : "#ffffff";
      ctx.fillRect(-20, -20, c.width + 40, c.height + 40);
      ctx.restore();
    }
    ctx.save();
    const slidePx = (style.slide || 0) * c.width * 0.45;
    ctx.translate(c.width * 0.5 + slidePx * Math.cos(tilt), cy - slidePx * Math.sin(tilt));
    ctx.rotate(-tilt);
    // Settled band (wipe done, portrait pop over, full alpha: the hold / reduced still) = one whole-pixel blit of a
    // cached layer. The exit fade stays live: its per-element alphas stack (plate + wash + face), a group alpha would not.
    const settled = reveal >= 1 && style.portraitPop === 1 && style.alpha >= 1;
    if (!(settled && this.specialCutinBandCached(ctx, cut, accent, bandW, bandH, style.alpha))) this.specialCutinBand(ctx, cut, accent, bandW, bandH, reveal, style.portraitPop, style.alpha);
    // Keep the text on the ink panel, out of both the HUD and the eyes.
    // The merchant's name is drawn once by merchantFlourish, above the coins.
    const light = this.cutinLight[cut.castId] || "#fff6be";
    const nameMaxW = c.width * (1 - c.specialCutinNameX - c.specialCutinNameMargin);
    const enter = this.smoother((reveal - 0.67) / 0.33);
    ctx.translate(c.width * (c.specialCutinNameX - 0.5 + (1 - enter) * c.specialCutinNameSlide) + nameMaxW / 2, 0);
    ctx.globalAlpha = style.alpha * enter;
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    ctx.font = "italic 900 32px system-ui"; ctx.fillStyle = light;
    const partner = g.combo && !g.combo.solo && Hop.CAST[Hop.CONFIG.specials[cut.type]?.partner];
    const tag = cut.merchantType ? `商人   /   TYPE ${cut.merchantType}` : partner ? `${cut.castName} × ${partner.name}` : `${cut.castName}   /   SPECIAL`;
    ctx.fillText(tag, 0, -74);
    if (cut.merchantType) {
      ctx.font = "bold 31px system-ui"; ctx.fillStyle = "#fff5bb";
      ctx.fillText(this.merchantCaption[cut.merchantType] || "", 0, bandH * c.specialCutinNameY);
    } else {
      let size = c.specialCutinNameSize + 12;
      ctx.font = `900 ${size}px system-ui`;
      const nameW = ctx.measureText?.(cut.name)?.width || 0;
      if (nameW > nameMaxW) { size = Math.floor(size * nameMaxW / nameW); ctx.font = `900 ${size}px system-ui`; }
      ctx.lineWidth = 11; ctx.strokeStyle = "#100e24";
      ctx.strokeText(cut.name, 0, 6);
      ctx.fillStyle = cut.strong ? "#ffefad" : "#fffdf4";
      ctx.fillText(cut.name, 0, 6);
    }
    ctx.restore(); // band transform + wipe
    ctx.restore();
  },
  // Item illustrations live inside the cached band. The octagonal
  // medallion occupies only the far left, clear of the merchant's expression.
  merchantItem(ctx, type, badge = true) {
    ctx.save(); ctx.translate(-478, 0);
    const gold = "#ffd363", ink = "#1d153a", white = "#fff9dc";
    const paint = (p, color) => this.polygon(ctx, p, color);
    const gem = (x, y, w, h, color) => paint([[x, y - h], [x + w, y], [x, y + h], [x - w, y]], color);
    if (badge) for (const [r, col] of [[109, ink], [102, gold], [96, "#612754"], [86, "#341f49"]]) {
      const s = r * 0.44;
      paint([[-r, -s], [-s, -r], [s, -r], [r, -s], [r, s], [s, r], [-s, r], [-r, s]], col);
    }
    if (type === "A") {
      ctx.rotate(0.25);
      paint([[-16, -73], [16, -73], [12, -46], [-12, -46]], "#cb8243");
      paint([[-24, -58], [24, -58], [24, -41], [18, -41], [18, -23], [49, 2], [49, 38], [26, 62], [-26, 62], [-49, 38], [-49, 2], [-18, -23], [-18, -41], [-24, -41]], white);
      paint([[-41, 7], [-11, 2], [41, -1], [41, 34], [21, 54], [-21, 54], [-41, 34]], "#fa305e");
      this.line(ctx, [[-28, 16], [-28, 30], [-19, 39]], "#ffacc8", 8);
      gem(11, 23, 8, 16, white); gem(-47, -34, 10, 16, gold);
    } else if (type === "B") {
      ctx.rotate(-0.18);
      this.line(ctx, [[-27, -39], [0, -72], [27, -39]], gold, 7);
      paint([[-44, -38], [-26, -53], [26, -53], [44, -38], [44, 63], [-44, 63]], gold);
      paint([[-34, -34], [-21, -44], [21, -44], [34, -34], [34, 53], [-34, 53]], "#1466bb");
      gem(0, 10, 28, 36, "#31daff"); gem(0, 10, 15, 30, white);
      this.line(ctx, [[-17, -41], [17, -41]], "#ff5361", 11);
      gem(-53, -20, 9, 16, white); gem(54, 30, 7, 12, gold);
    } else if (type === "C") {
      for (let j = 0; j < 4; j++) this.line(ctx, [[-60 + 10 * j, 8 + 13 * j], [-74 + 10 * j, 17 + 13 * j]], gold, 6);
      paint([[-76, -1], [-35, -30], [26, -30], [58, -54], [85, 1], [54, 24], [-3, 24], [-40, 52]], gold);
      paint([[-63, 2], [-32, -21], [29, -21], [55, -41], [74, -2], [50, 15], [-6, 15], [-37, 39]], "#eb386e");
      gem(5, -3, 33, 15, white); gem(5, -3, 14, 8, "#8842bf");
      this.line(ctx, [[-5, 42], [46, 36]], "#79fff1", 5);
      this.line(ctx, [[7, 58], [30, 54]], "#79fff1", 4);
    } else if (type === "D") {
      ctx.rotate(-0.2);
      paint([[-46, -53], [8, -53], [9, 1], [54, 12], [64, 40], [-46, 40]], "#37cf9a");
      paint([[-52, -62], [15, -62], [15, -42], [-52, -42]], gold);
      this.line(ctx, [[-43, 40], [63, 40]], gold, 12);
      for (let j = 0; j < 3; j++) this.line(ctx, [[-20, -26 + 13 * j], [8, -26 + 13 * j]], white, 6);
      paint([[-29, 6], [-75, -23], [-69, -3], [-60, 1], [-65, 2], [-51, 19], [-29, 23]], white);
      this.line(ctx, [[-35, 60], [38, 60]], "#7df4ca", 6);
    }
    ctx.restore();
  },
  cutinFrame(ctx, cut, hw, hh) {
    const light = this.cutinLight[cut.castId] || "#fff6be";
    const ink = cut.strong ? "#20204a" : "#13162c";
    this.polygon(ctx, [[124, -hh], [hw, -hh], [hw, hh], [20, hh]], ink);
    this.polygon(ctx, [[133, -hh], [144, -hh], [40, hh], [29, hh]], light);
    this.polygon(ctx, [[-hw, -hh], [-456, -hh], [-554, hh], [-hw, hh]], ink);
    // Ink hatching, then the highlights. Nothing protrudes outside the band.
    for (let i = 0; i < 8; i++) {
      const y = -hh + 22 + i * 38;
      this.polygon(ctx, [[hw, y], [hw, y + 16], [540 - (i % 3) * 55, y + 10]], "rgba(255,255,255,0.13)");
      this.polygon(ctx, [[-hw, y], [-hw, y + 24], [-395 - (i % 3) * 56, y + 16]], "rgba(255,255,255,0.32)");
    }
    for (const dir of [-1, 1]) {
      this.polygon(ctx, [[-hw, dir * hh], [hw, dir * hh], [hw, dir * (hh - 12)], [-hw, dir * (hh - 12)]], ink);
      this.line(ctx, [[-hw, dir * (hh - 12)], [hw, dir * (hh - 12)]], light, 4);
      const y = dir < 0 ? -110 : 60;
      this.polygon(ctx, [[145, y], [610, y - 3], [560, y + 5], [200, y + 5]], light);
    }
    if (cut.merchantType) this.merchantItem(ctx, cut.merchantType);
  },
  // SPECIAL cut-in band (plate, duotone wash, face close-up, soft wash, rim) in band space (origin = band centre, tilt
  // applied by the caller), revealed left -> right to `reveal`, portrait scale x pop, layer alpha a.
  specialCutinBand(ctx, cut, accent, bandW, bandH, reveal, pop, a) {
    const c = Hop.CONFIG; let portraitFailed = false;
    ctx.save();
    ctx.globalAlpha = a;
    const hw = bandW / 2, hh = bandH / 2, skew = 36;
    // Wipe reveal left → right
    ctx.beginPath();
    ctx.rect(-hw - 4, -hh - 30, bandW * reveal + 8, bandH + 60);
    ctx.clip();
    // Opaque flat band (single-tone plate)
    ctx.beginPath();
    ctx.moveTo(-hw + skew, -hh); ctx.lineTo(hw + skew * 0.2, -hh);
    ctx.lineTo(hw - skew * 0.2, hh); ctx.lineTo(-hw - skew, hh);
    ctx.closePath();
    ctx.fillStyle = cut.strong ? "#5a4218" : "#241830";
    ctx.fill();
    // Accent duotone wash on the plate (solid, not translucent over the stage)
    ctx.save();
    ctx.clip();
    const wash = ctx.createLinearGradient(0, -hh, 0, hh);
    if (typeof wash?.addColorStop === "function") {
      wash.addColorStop(0, accent);
      wash.addColorStop(0.45, cut.strong ? "#8a6830" : "#3a2848");
      wash.addColorStop(1, cut.strong ? "#3a2a10" : "#181020");
      ctx.fillStyle = wash;
    } else ctx.fillStyle = accent;
    ctx.globalAlpha = a * 0.85;
    ctx.fillRect(-hw - skew, -hh, bandW + skew * 2, bandH + 4);
    // Decisive face close-up (CUTIN_FACE plate) filling the band — not full-body.
    ctx.globalAlpha = a;
    {
      const face = Hop.Sprites?.cutinFaceLayer?.(cut.castId);
      const fall = !face ? Hop.Sprites?.castLayer?.(cut.castId, 0) : null;
      let drawn = false;
      if (face?.asset?.ready) {
        // Drawn height = FaceFill x band height (Sprites.draw: on-screen height = 96 x scale); centre pivot.
        const scale = (face.scale || 1) * bandH * c.specialCutinFaceFill / 96 * pop;
        drawn = !!Hop.Sprites.draw(ctx, face.asset, 0, c.width * (c.specialCutinFaceCenterX - 0.5), 0, scale);
      } else if (fall?.asset?.ready) {
        const feetY = hh - 14;
        const scale = (fall.scale || 1.25) * c.specialCutinPortraitScale * pop;
        if (fall.flip) {
          ctx.save();
          try { ctx.scale(-1, 1); drawn = !!Hop.Sprites.draw(ctx, fall.asset, 0, 0, feetY, scale); }
          finally { ctx.restore(); }
        } else drawn = !!Hop.Sprites.draw(ctx, fall.asset, 0, 0, feetY, scale);
      }
      if (!drawn) { portraitFailed = !!(face?.asset?.ready || fall?.asset?.ready); this.character(ctx, cut.castId, 0, hh * 0.35, 1.6 * pop); }
      // Soft plate wash (keep face readable)
      ctx.globalAlpha = a * 0.045;
      ctx.fillStyle = cut.strong ? "#ffe9a0" : accent;
      ctx.fillRect(-hw - skew, -hh, bandW + skew * 2, bandH + 4);
    }
    ctx.globalAlpha = a;
    this.cutinFrame(ctx, cut, hw, hh);
    ctx.restore();
    // Thin rim
    ctx.globalAlpha = a;
    ctx.strokeStyle = cut.strong ? "#f0d890" : "#f5eef8";
    ctx.lineWidth = cut.strong ? 5 : 3;
    ctx.beginPath();
    ctx.moveTo(-hw + skew, -hh); ctx.lineTo(hw + skew * 0.2, -hh);
    ctx.lineTo(hw - skew * 0.2, hh); ctx.lineTo(-hw - skew, hh);
    ctx.closePath(); ctx.stroke();
    ctx.restore();
    return !portraitFailed;
  },
  // Settled SPECIAL cut-in band from a cached layer (2026-11-05 auto cycle 56, display only). Drawn live, the band is
  // a rotated anti-aliased clip with a gradient wash and a ~1200 x 1000 device-px upscaled face inside (~12 ms/frame
  // at 4x CPU on a phone viewport, under every SPECIAL's first second). Once the wipe and the portrait pop are over its
  // pixels do not change during the hold, so it is drawn once at alpha 1 into a device-space canvas with the same
  // linear transform (tilt + DPR) and then blitted 1:1 at a whole-pixel offset (<= 0.5 device px from the live
  // position). Rebuilt when the cast, strong flag, accent, transform or a face / portrait sprite's
  // load state changes. Returns false (caller draws live) without a canvas / getTransform, or under a filter or a
  // non source-over blend.
  specialCutinBandCached(ctx, cut, accent, bandW, bandH, alpha) {
    const m = ctx.getTransform?.(), f = ctx.filter, doc = typeof document !== "undefined" ? document : null;
    if (!m || (typeof f === "string" && f !== "none") || (ctx.globalCompositeOperation || "source-over") !== "source-over") return false;
    let L = this.cutinBandLayer;
    if (!L) {
      try { const cv = doc?.createElement?.("canvas"), cx = cv?.getContext?.("2d"); if (!cx) return false; L = this.cutinBandLayer = { cv, cx, key: null }; }
      catch (_) { return false; } // Optional cache; the caller draws the live band.
    }
    if (!(alpha > 0)) return true;
    const face = Hop.Sprites?.cutinFaceLayer?.(cut.castId), fall = Hop.Sprites?.castLayer?.(cut.castId, 0);
    const imageState = a => [!!a?.ready, !!a?.image?.complete, a?.image?.naturalWidth || 0, a?.image?.naturalHeight || 0];
    const key = [cut.castId, cut.merchantType, !!cut.strong, accent, bandW, bandH, m.a, m.b, m.c, m.d, ...imageState(face?.asset), ...imageState(fall?.asset)].join("|");
    // Keep a fallback for this cut-in after a transient draw failure, but retry on
    // the next cut-in or as soon as the source image's identity or readiness changes.
    if (L.key !== key || (L.failedCut && L.failedCut !== cut) || L.faceAsset !== face?.asset || L.fallAsset !== fall?.asset || L.faceImage !== face?.asset?.image || L.fallImage !== fall?.asset?.image) {
      // device-space box of the band around its origin: wipe rect (+4 / +30 px) and skewed plate + rim (5 px)
      const hw = bandW / 2 + 36 + 8, hh = bandH / 2 + 36;
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const [x, y] of [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]]) {
        const X = m.a * x + m.c * y, Y = m.b * x + m.d * y;
        x0 = Math.min(x0, X); y0 = Math.min(y0, Y); x1 = Math.max(x1, X); y1 = Math.max(y1, Y);
      }
      const ox = Math.floor(x0) - 2, oy = Math.floor(y0) - 2, w = Math.ceil(x1) + 2 - ox, h = Math.ceil(y1) + 2 - oy;
      if (!(w > 0 && h > 0 && w * h <= 16e6)) return false;
      if (L.cv.width !== w || L.cv.height !== h) { L.cv.width = w; L.cv.height = h; }
      const cx = L.cx;
      cx.setTransform(1, 0, 0, 1, 0, 0); cx.clearRect(0, 0, w, h);
      cx.globalAlpha = 1; cx.globalCompositeOperation = "source-over"; cx.filter = "none";
      cx.lineCap = ctx.lineCap; cx.lineJoin = ctx.lineJoin; cx.miterLimit = ctx.miterLimit;
      cx.setTransform(m.a, m.b, m.c, m.d, -ox, -oy);
      const portraitOK = this.specialCutinBand(cx, cut, accent, bandW, bandH, 1, 1, 1);
      Object.assign(L, { key, ox, oy, failedCut: portraitOK === false ? cut : null, faceAsset: face?.asset, fallAsset: fall?.asset, faceImage: face?.asset?.image, fallImage: fall?.asset?.image });
    }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha;
    ctx.drawImage(L.cv, Math.round(m.e) + L.ox, Math.round(m.f) + L.oy);
    ctx.restore();
    return true;
  },
  // Protect the portrait and the Canvas fallback with the same area in band coordinates.
  // The mask is independent of image loading, drawing and the cached band.
  merchantCoinMask(g, visual) {
    const cut = g?.specialCutin, c = Hop.CONFIG;
    const age = cut && cut.total - cut.remaining + this.subStep(g, g.combo ? g.combo.rate || 1 : 1);
    if (!cut?.merchantType || visual?.reducedMotion || !(age >= 0 && age < cut.total)) return null;
    const st = this.specialCutinStyle(age, false, false), tilt = c.specialCutinBandTiltDeg * Math.PI / 180;
    const cs = Math.cos(tilt), sn = Math.sin(tilt), slide = (st.slide || 0) * c.width * 0.45;
    return { x: c.width * 0.5 + slide * cs + st.shakeX, y: c.height * 0.48 - slide * sn + st.shakeY,
      cs, sn, strength: st.alpha * Math.min(1, st.wipe * 2) * 0.78 };
  },
  merchantCoinAlpha(mask, x, y, radius) {
    if (!mask) return 1;
    const dx = x - mask.x, dy = y - mask.y;
    const lx = dx * mask.cs - dy * mask.sn, ly = dx * mask.sn + dy * mask.cs;
    const ox = Math.max(0, -300 - radius - lx, lx - 70 - radius);
    const oy = Math.max(0, -145 - radius - ly, ly - 120 - radius);
    const u = Math.max(0, Math.min(1, Math.hypot(ox, oy) / 70));
    return 1 - mask.strength * (1 - u * u * (3 - 2 * u));
  },
  // Merchant SPECIAL flourish (2026-10-16, display only; never mutates game): gold coin burst + sparkles and a big
  // skill-name pop, timed on the real-time clock from the merchant cut-in's start and lasting merchantFlourishDuration
  // (longer than the cut-in). Reduced motion keeps just the still name plate.
  merchantFlourish(ctx, g, visual) {
    if (!visual) return;
    const c = Hop.CONFIG, cut = g.specialCutin, now = g.realTime || 0, rm = !!visual.reducedMotion;
    if (cut?.merchantType && visual.merchantFx?.cut !== cut) {
      const age = Math.max(0, cut.total - cut.remaining || 0);
      visual.merchantFx = { cut, body:g.body, at: now - age, type: cut.merchantType, name: cut.name };
    }
    const fx = visual.merchantFx; if (!fx) return;
    if (fx.body !== g.body || (cut && cut !== fx.cut) || (g.special && !cut)) {
      visual.merchantFx = null;
      return;
    }
    const T = c.merchantFlourishDuration, a = now - fx.at;
    if (g.state !== "FLYING" || !(a >= 0) || a >= T) { if (a >= T || g.state !== "FLYING") visual.merchantFx = null; return; }
    const fade = Math.min(1, (T - a) / 0.35), cx = c.width * 0.5, cy = c.height * 0.48;
    const coinMask = this.merchantCoinMask(g, visual);
    ctx.save();
    if (!rm) {
      // Coin burst: two waves fly out, arc under gravity and spin (uniform-scale gold discs + glint).
      for (let i = 0; i < c.merchantCoinCount; i++) {
        const wave = i % 2, t = a - wave * 0.18; if (t < 0) continue;
        const ang = (i * 2.399963) % (Math.PI * 2), sp = 520 + (i * 97) % 380;
        const x = cx + Math.cos(ang) * sp * t, y = cy + Math.sin(ang) * sp * t * 0.75 + 520 * t * t;
        const r = 13 + (i % 3) * 4, spin = t * 9 + i;
        // Ease each wave in independently to avoid all coins popping in at the same point.
        const u = Math.min(1, t / 0.1), appear = u * u * (3 - 2 * u);
        ctx.globalAlpha = fade * Math.max(0, 1 - t / (T * 0.9)) * appear;
        ctx.globalAlpha *= this.merchantCoinAlpha(coinMask, x, y, r + 3);
        ctx.fillStyle = "#b8860b"; ctx.beginPath(); ctx.arc(x, y, r + 3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#ffd447"; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fff6c0"; ctx.beginPath(); ctx.arc(x - r * 0.3 * Math.cos(spin), y - r * 0.3, r * 0.32, 0, Math.PI * 2); ctx.fill();
      }
      // Sparkles twinkling around the burst.
      for (let i = 0; i < 14; i++) {
        const ph = (a * 1.6 + i / 14) % 1, ang = i * 0.449 * Math.PI, rr = 160 + 300 * ph;
        ctx.globalAlpha = fade * Math.sin(ph * Math.PI);
        this.spark(ctx, cx + Math.cos(ang) * rr, cy + Math.sin(ang) * rr * 0.6, 10 + 10 * Math.sin(ph * Math.PI), i % 2 ? "#fff1a8" : "#ffd447", a * 4 + i);
      }
      // Gold ring shockwave at the start.
      if (a < 0.6) { ctx.globalAlpha = 0.7 * (1 - a / 0.6); ctx.strokeStyle = "#ffd447"; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(cx, cy, 60 + a * 900, 0, Math.PI * 2); ctx.stroke(); }
    }
    if (!rm) {
      ctx.globalAlpha = fade;
      Hop.Comedy.purchase(ctx,fx.type,a);
      Hop.HeroAct?.aside(ctx,fx.type,a);
    }
    // One name above the coins. As the band exits it moves to the upper
    // third, leaving the playfield and the SUCCESS panel visible below.
    const na = a - (c.specialCutinImpact + c.specialCutinWipe);
    if (na >= 0 || rm) {
      const out = rm ? (a < c.specialCutinReducedDuration ? 0 : 1) : this.smoother((na - c.specialCutinHold) / 0.25);
      const tilt = c.specialCutinBandTiltDeg * Math.PI / 180;
      const dx = c.width * (c.specialCutinNameX - c.specialCutinNameMargin) * 0.5;
      const x = cx + dx * Math.cos(tilt) * (1 - out);
      const y = (cy - dx * Math.sin(tilt)) * (1 - out) + c.height * 0.22 * out;
      const sc = rm ? 1 : Math.min(1.28, this.popScale(na, false) * c.merchantNamePop);
      this.tempoText(ctx, fx.name, x, y, 64, "#ffdc58", sc, fade, -tilt * (1 - out));
      if (out > 0) this.tempoText(ctx, this.merchantCaption[fx.type], cx, c.height * 0.22 + 60, 33, "#fff6c0", 1, fade * out);
    }
    ctx.restore();
  },
  // Smooth display (render interpolation, spring camera, smoothed tilt, pose / sprite cross-fades, extra
  // ambient motion). Off by default so geometry tests keep the raw game camera; main.js turns it on.
  smooth: false,
  lastDisplay: null, // { heroX, heroY, camX, camY, rot } of the latest smooth frame (frame traces / tests)
  // The title is a separate illustration, not a preview of object positions.
  // Reuse the live truck, cape and flight cells (including their Canvas fallbacks).
  titleTableau(ctx, time, reduced) {
    const t = reduced ? 0 : time, lift = Math.sin(t * 2.5) * 10;
    const paper = "#fffdf2", gold = "#ffdc48";
    ctx.save();
    // A paper-cut burst with a tapered wake that points from the cab to the hero.
    this.polygon(ctx, [[273,578],[932,190],[1075,343],[312,626]], "#fff4abbb");
    this.polygon(ctx, [[296,573],[941,247],[959,315],[300,607]], paper);
    for (let i = 0; i < 7; i++) {
      const x = 315 + i * 90, y = 570 - i * 41;
      this.circle(ctx, x, y, 58 - i * 4, "#fffdf2ed");
      this.circle(ctx, x + 40, y, 33 - i * 2, "#fffdf2ed");
    }
    this.spark(ctx, 323, 548, 138, "#f58322", -.16);
    this.spark(ctx, 323, 548, 125, gold, -.16);
    this.spark(ctx, 323, 548, 91, paper, .1);
    this.footShadow(ctx, 166, 611, 154, 12);
    for (let i = 0; i < 7; i++) {
      const u = (i / 7 + t * .7) % 1;
      this.circle(ctx, 100 - 135 * u, 596 - u * u * 80, 12 + u * 32, paper);
    }
    ctx.save();
    ctx.translate(249, 610 + 2 * Math.sin(t * 14)); ctx.rotate(-.04); ctx.scale(1.74, 1.74);
    if (this.truck(ctx, 0, 0) && !reduced) Hop.Sprites?.drawTruckHubs?.(ctx, 0, 0, t);
    ctx.restore();
    // No glows or CSS raster filters on the animated character.
    ctx.save(); ctx.translate(955, 459 + lift); ctx.rotate(-.11 + .018 * Math.sin(t * 2.5));
    const s = Hop.Sprites;
    const drawn = Hop.HeroAct?.paint(ctx,"fly",t,0,9,3.1,reduced) ||
      (reduced ? s?.draw?.(ctx, s.heroFlight, 0, 0, 0, 4.9) : s?.drawFlightCape?.(ctx, s.heroFlight, t, 0, 0, 4.9));
    if (!drawn) this.character(ctx, "HERO", 0, 0, 3.1);
    ctx.restore();
    // Paired surprise marks above the flailing hero.
    for (let i = 0; i < 2; i++) {
      ctx.save(); ctx.translate(1036 + 41*i, 84 + lift + 12*i); ctx.rotate(.19 + i*.28);
      this.line(ctx, [[0,-17],[0,17]], "#20244a", 24);
      this.line(ctx, [[0,-17],[0,17]], gold, 14);
      this.circle(ctx, 0, 42, 11, "#20244a"); this.circle(ctx, 0, 42, 6, gold); ctx.restore();
    }
    for (const [x,y,r] of [[98,182,27],[188,87,11],[717,72,18],[1193,143,20],[1148,454,27],[378,454,15],[730,493,10],[81,328,11]]) {
      const h = r * (1 + .14 * Math.sin(3*t + x));
      this.polygon(ctx, [[x,y-h],[x+4,y-4],[x+h*.76,y],[x+4,y+4],[x,y+h],[x-4,y+4],[x-h*.76,y],[x-4,y-4]], paper);
    }
    ctx.restore();
  },
  footShadow(ctx, x, y, radius, depth) {
    ctx.save(); ctx.translate(x, y); ctx.scale(radius, depth);
    this.circle(ctx, 0, 0, 1, "#162b4350"); ctx.restore();
  },
  draw(ctx, g, visual) {
    const D = this.smooth ? Hop.Smooth.frame(g, visual) : null;
    const camX = D ? D.camX : g.cameraX, camY = D ? D.camY : g.cameraY, bodyX = D ? D.bx : g.body.x, bodyY = D ? D.by : g.body.y;
    const c = Hop.CONFIG;
    // Leave room for the raised hands when the visual spring trails a
    // fast ascent. Shift the whole world together, never the player's feet.
    const ground = Hop.HeroAct?.sheet(ctx) && g.state === "FLYING"
      ? Math.max(c.groundY + camY, bodyY + (visual.compact ? 213 : 184)) : c.groundY + camY;
    const sx = x => c.launchX + x - camX;
    const sy = y => ground - c.playerRadius - y;
    // Combo scene (display only): one state per frame; screen shake wraps the world, not the cut-in.
    const combo = this.comboState(g);
    // Decide once per live scene whether the optional witch animation was already prepared.
    // Finishing its idle cache mid-scene must not suddenly change the visible sprite. Toggling
    // reduced motion on also suppresses it until the next scene, avoiding a pop when toggled off.
    if (combo && g.combo) {
      const S = Hop.Sprites, asset = S?.castAssets?.BOOST?.CAST, cache = S?.witchWindCache;
      const sourceValid = !!cache?.ready && cache.sourceAsset === asset && !!S?.witchWindSourceValid?.(cache);
      if (visual.witchWindScene !== g.combo) {
        visual.witchWindScene = g.combo;
        visual.witchWindGate = { scene: g.combo, asset, cache, allowed: !visual.reducedMotion && !combo.short && !combo.skipped && sourceValid };
      }
      const gate = visual.witchWindGate;
      if (visual.reducedMotion || combo.short || combo.skipped || asset !== gate.asset || cache !== gate.cache || !sourceValid) gate.allowed = false;
      visual.witchWindAllowed = !!gate.allowed;
      combo.witchWindAllowed = !!visual.witchWindAllowed;
      combo.witchWindGate = gate;
    } else if (visual.witchWindScene != null || visual.witchWindAllowed) {
      visual.witchWindScene = null; visual.witchWindAllowed = false; visual.witchWindGate = null;
    }
    // UPPER wind is independent of the witch cache. Snapshot readiness once per scene:
    // late cache completion, recovery and reduced-motion OFF cannot pop it into view.
    if (combo?.type === "BOUNCE" && g.combo) {
      const S = Hop.Sprites, asset = S?.castAssets?.BOUNCE?.UPPER, cache = S?.fighterWindCache;
      const sourceValid = !!cache?.ready && cache.sourceAsset === asset && !!S?.fighterWindSourceValid?.(cache);
      if (visual.fighterWindGate?.scene !== g.combo) {
        visual.fighterWindGate = { scene: g.combo, asset, cache, allowed: !visual.reducedMotion && !combo.short && !combo.skipped &&
          sourceValid };
      }
      const gate = visual.fighterWindGate;
      if (visual.reducedMotion || combo.short || combo.skipped || asset !== gate.asset || cache !== gate.cache || !sourceValid) gate.allowed = false;
      combo.fighterWindAllowed = gate.allowed;
      combo.fighterWindGate = gate;
    } else if (visual.fighterWindGate != null) visual.fighterWindGate = null;
    // The optional fist accent must not suddenly appear when UPPER finishes loading mid-scene.
    // Remember the original asset by identity; once unavailable or reduced-motion is enabled,
    // keep the old aura for the rest of this scene. This state belongs to the UI, not the game.
    if (combo?.type === "BOUNCE" && g.combo) {
      if (visual.fighterAuraGate?.scene !== g.combo) {
        const asset = Hop.Sprites?.castAssets?.BOUNCE?.UPPER;
        visual.fighterAuraGate = { scene: g.combo, asset, allowed: !visual.reducedMotion && !combo.short && !combo.skipped &&
          !!asset?.ready && !!asset.image?.complete && !!asset.image.naturalWidth };
      }
      const gate = visual.fighterAuraGate, asset = Hop.Sprites?.castAssets?.BOUNCE?.UPPER;
      if (visual.reducedMotion || combo.short || combo.skipped || asset !== gate.asset || !asset?.ready || !asset.image?.complete || !asset.image.naturalWidth) gate.allowed = false;
    } else if (visual.fighterAuraGate != null) visual.fighterAuraGate = null;
    if (combo) combo.room = sx(combo.heroWX); // cycle 42: hero -> left stage edge (the combo view never looks past it), for the BOOST layout
    if (combo && this.smooth) { const sub = this.subStep(g, g.combo?.rate || 1); if (combo.after === null) combo.t = Math.min(combo.end, combo.t + sub); else combo.after = Math.min(combo.afterTotal, combo.after + sub); }
    // Grand solo SPECIAL scene (cycle 34): same clock rules as the combo scene.
    const grand = this.grandState(g);
    // Optional DASH sword-light crossfade: snapshot both exact assets on the first
    // frame of this scene. A late load or a later recovery must not pop the effect in.
    if (grand?.type === "DASH" && grand.after === null && g.combo) {
      if (visual.warriorGlowGate?.scene !== g.combo) {
        let windup = null, thrust = null, windupImage = null, thrustImage = null, windupData = null, thrustData = null;
        try { windup = Hop.Sprites?.castAssets?.DASH?.WINDUP; thrust = Hop.Sprites?.castAssets?.DASH?.THRUST; windupImage = windup?.image; thrustImage = thrust?.image; windupData = windup?.data; thrustData = thrust?.data; } catch (_) { windup = thrust = null; }
        visual.warriorGlowGate = { scene: g.combo, windup, thrust, windupImage, thrustImage, windupData, thrustData,
          allowed: !visual.reducedMotion && !grand.short && !grand.skipped && this.warriorGlowAssetsReady(windup, thrust) };
      }
      const gate = visual.warriorGlowGate;
      try {
        const slots = Hop.Sprites?.castAssets?.DASH;
        if (visual.reducedMotion || grand.short || grand.skipped || slots?.WINDUP !== gate.windup || slots?.THRUST !== gate.thrust ||
            gate.windup?.image !== gate.windupImage || gate.thrust?.image !== gate.thrustImage || gate.windup?.data !== gate.windupData || gate.thrust?.data !== gate.thrustData || !this.warriorGlowAssetsReady(gate.windup, gate.thrust)) gate.allowed = false;
      } catch (_) { gate.allowed = false; }
    } else if (visual.warriorGlowGate != null) visual.warriorGlowGate = null;
    if (grand && this.smooth) { const sub = this.subStep(g, g.combo?.rate || 1); if (grand.after === null) grand.t = Math.min(grand.end, grand.t + sub); else grand.after = Math.min(grand.afterTotal, grand.after + sub); }
    const scene = combo || grand;
    const impact = grand ? this.grandImpact(grand, !!visual?.reducedMotion) : this.comboImpact(combo, !!visual?.reducedMotion);
    // cycle 53 (display only): while the launch cut-in hides the whole stage behind its opaque backdrop, everything
    // under it is still drawn with the same calls (same display-state side effects) but into an empty clip, so the
    // canvas never rasterizes it. Same pixels: the cut-in repaints every one of them.
    const lcHide = this.launchCutinCovers(ctx, g, visual);
    const lcSeen = lcHide ? this.lcHideBegin(ctx) : null;
    ctx.fillStyle = "#bce9f3"; ctx.fillRect(0, 0, c.width, c.height);
    // Tempo feedback shake (speed + hit kick, capped; none in reduced motion or while a scene / cut-in plays).
    const shake = scene || g.launchCutin ? { x: 0, y: 0 } : this.tempoShake(g, visual);
    ctx.save(); ctx.translate(impact.x + shake.x, impact.y + shake.y);
    // Combo camera (display only): zoom toward the scene actors; identity when cam.w = 0.
    let cam = grand ? this.grandCamera(grand, !!visual?.reducedMotion, sx, sy, sx(bodyX), sy(bodyY)) : this.comboCamera(combo, !!visual?.reducedMotion, sx, sy, ground, sx(bodyX), sy(bodyY));
    if (D) cam = this.camSpring(D, cam, scene); // 2026-10-15: spring-follow of the combo camera (display only)
    ctx.save();
    if (cam.w > 0) { ctx.translate(cam.ax, cam.ay); ctx.scale(cam.z, cam.z); ctx.translate(-cam.fx, -cam.fy); }
    Hop.Landscape.draw(ctx, camX, camY, D?.time || 0, D?.rm || !!visual.reducedMotion);
    if (g.state === "READY" && visual.poster) {
      this.titleTableau(ctx, g.displayTime || 0, visual.reducedMotion);
      ctx.restore(); ctx.restore(); // camera, shake
      return;
    }
    {
      const spacing = c.markerMeters * c.pixelsPerMeter;
      const first = Math.max(0, Math.floor((camX - c.launchX) / spacing));
      ctx.save(); ctx.font = "800 22px system-ui"; ctx.textAlign = "left";
      for (let i = first; sx(i * spacing) < c.width; i++) {
        const x = sx(i * spacing);
        this.line(ctx, [[x, ground + 13], [x, ground + 35]], "#945e3e", 3);
        this.polygon(ctx, [[x - 5, ground + 14], [x, ground + 9], [x + 5, ground + 14], [x, ground + 19]], "#945e3e");
        ctx.fillStyle = "#694830"; ctx.fillText(`${i * c.markerMeters} m`, x + 9, ground + 54);
      }
      ctx.restore();
    }
    const prelaunch = ["READY", "AIM_ANGLE", "AIM_POWER"].includes(g.state);
    // Enlarge only the roadside view around the feet. Keep the camera, collision origin
    // and the dedicated cinematic framing at their original scale.
    const readable = scene ? 1 : visual.roadScale || 1;
    const launchAge = g.phaseTime - visual.launchAt;
    // Character motion (display only): event clocks in visual.anim; poses from the pure Hop.Anim functions.
    const A = Hop.Anim, anim = A.track(g, visual), rm = !!visual.reducedMotion || !A.enabled, pose = anim.pose;
    // Truck (display only): hidden in READY / AIM_ANGLE / AIM_POWER and while the launch cut-in plays. From the
    // launch clock (cut-in end / skip, or the launch itself when no cut-in runs) it rushes in from the left
    // (truckRushIn s; reduced motion: appears in place), then recoils with the suspension bounce + dust as before.
    const rush = rm ? 0 : this.truckRushIn, truckAge = launchAge - rush;
    if (!prelaunch && !g.launchCutin && launchAge >= 0 && truckAge < 0.5) {
      const tx = sx(0) - 20;
      A.truck(pose, g.state, g.phaseTime, Math.max(0, truckAge), rm);
      if (truckAge < 0) { const u = 1 - launchAge / rush; pose.dx -= this.truckRushInPx * u * u; pose.dy = 0; pose.rot = 0; }
      ctx.save(); ctx.translate(tx + pose.dx, ground + pose.dy); if (pose.rot) ctx.rotate(pose.rot); ctx.translate(-tx, -ground);
      const truckSpriteDrawn = this.truck(ctx, tx, ground);
      if (truckSpriteDrawn && D && !rm) Hop.Sprites?.drawTruckHubs?.(ctx, tx, ground, g.phaseTime);
      if (D && !rm) this.truckMotion(ctx, tx, ground, truckAge, D.time, !truckSpriteDrawn);
      ctx.restore();
      if (!rm && truckAge >= 0 && truckAge < 0.45) this.dustPuffs(ctx, anim, tx + 40, ground, truckAge, 1.2);
    }
    if (cam.w === 0) this.sageForesightHints(ctx, g, sx, ground, g.phaseTime, rm);
    for (const object of g.objects) {
      const ox = sx(object.x); if (ox < -120 || ox > c.width + 120) continue;
      // Combo actors are drawn by comboBack; they fade back in place during the afterglow.
      const actor = scene && (object === scene.source || object === scene.partner);
      if (actor && scene.after === null) continue;
      ctx.save(); ctx.globalAlpha = (object.used ? 0.35 : 1) * (actor ? Math.min(1, scene.after / scene.afterTotal) : 1);
      // Phase C: CAST sprite when loaded, else the Canvas figure (same feet point; alpha above applies).
      const ready = visual.readyTargets?.find(target => target.object === object);
      this.footShadow(ctx, ox, ground + 2, 40, 6);
      A.cast(pose, object.type, g.phaseTime, !!ready && !object.used, A.usedAge(anim, object, g.phaseTime), rm, D && !object.used ? Hop.Smooth.near(bodyX - object.x, bodyY) : 0,
        A.specialNear(anim, object, g.phaseTime), g.state === "FLYING" ? A.overhead(bodyX - object.x, bodyY) : 0, A.seedOf(object));
      ctx.save(); ctx.translate(ox + pose.dx, ground + pose.dy); if (pose.rot) ctx.rotate(pose.rot); ctx.scale(pose.sx * readable, pose.sy * readable); ctx.translate(-ox, -ground);
      const near = object.used || scene || rm ? 0 : Math.max(0,1-Math.hypot(bodyX-object.x,bodyY)/210);
      if (!rm && !object.used && !scene) Hop.Comedy.roadside(ctx,object.type,ox,ground,g.phaseTime,near);
      if (!Hop.Sprites?.drawCast?.(ctx, object.type, ox, ground, object.used ? 1 : 0, g.phaseTime, rm, near)) this.character(ctx, object.type, ox, ground, 1.365, object.used ? 1 : 0);
      ctx.restore();
      // Name / READY labels step aside while the combo camera is zoomed (they would be huge).
      if (cam.w > 0) ctx.globalAlpha *= 1 - cam.w;
      ctx.textAlign = "center"; ctx.font = "900 27px system-ui";
      const ink = this.objectColor(object.type);
      this.polygon(ctx, [[ox-69,ground-174],[ox+69,ground-174],[ox+63,ground-132],[ox+9,ground-132],
        [ox,ground-123],[ox-9,ground-132],[ox-63,ground-132]], ink);
      this.polygon(ctx, [[ox-65,ground-171],[ox+65,ground-171],[ox+60,ground-137],[ox-60,ground-137]], "#fff9e9");
      ctx.fillStyle = ink; ctx.fillText(Hop.CAST[object.type].name, ox, ground - 144);
      if (ready) {
        ctx.font = "bold 27px system-ui";
        ctx.fillStyle = ready.label.startsWith("MERCHANT") ? "#754615" : "#674488";
        ctx.fillRect(ox - 85, ground - 211, 170, 34);
        ctx.fillStyle = "#fffdf2"; ctx.fillText(ready.label, ox, ground - 185);
      }
      ctx.restore();
    }
    if (!rm && !scene && g.state === "FLYING" && g.trail.length > 2) {
      // Follow actual samples, including abrupt turns. No extra trajectory prediction or state.
      ctx.save();
      ctx.beginPath();
      for (const p of g.trail) ctx.lineTo(sx(p.x), sy(p.y) - 12);
      ctx.globalAlpha = .58;
      ctx.lineWidth = 9; ctx.lineCap = ctx.lineJoin = "round";
      ctx.strokeStyle = g.effect ? "#199acc" : g.specialTrail > 0 ? "#ff9035" : "#75348e"; ctx.stroke();
      ctx.lineWidth = 4; ctx.strokeStyle = "#fff7df"; ctx.stroke();
      ctx.restore();
    }
    g.trail.forEach((point, i) => {
      ctx.globalAlpha = i / g.trail.length * (g.successVisual?.strong ? 0.95 : g.specialTrail > 0 ? 0.75 : 0.25);
      this.circle(ctx, sx(point.x), sy(point.y), 4 + i / 4, "#e99c40");
    }); ctx.globalAlpha = 1;
    const glow = this.justGlow(visual, g); // JUST afterglow (cycle 16): cyan halo over the hero trail, fading out
    if (glow > 0) { g.trail.forEach((point, i) => { const k = glow * i / g.trail.length; ctx.globalAlpha = 0.9 * k; this.circle(ctx, sx(point.x), sy(point.y), 7 + i / 3, "#22d8f5"); if (i % 3 === 0) { ctx.globalAlpha = k; this.circle(ctx, sx(point.x), sy(point.y), 2 + i / 8, "#ffffff"); } }); ctx.globalAlpha = 1; }
    const x = sx(bodyX), y = sy(bodyY);
    if (!scene && bodyY < 230) this.footShadow(ctx, x, ground + 2, 43 - 0.11 * bodyY, 7 - .02 * bodyY);
    if (D && !D.rm && g.state === "FLYING" && !g.launchCutin && !scene) this.speedLines(ctx, x, y, g.body.vx, g.body.vy, D.time);
    if (g.tempoEnabled && !visual.reducedMotion && g.state === "FLYING" && !g.launchCutin && !scene) this.windLines(ctx, g.body.vx, g.body.vy, g.realTime || 0, cam.w > 0 ? 0 : 1);
    if (combo) this.comboBack(ctx, combo, sx, sy, ground, !!visual.reducedMotion, visual.fighterAuraGate);
    if (grand) this.grandBack(ctx, grand, sx, sy, ground, !!visual.reducedMotion, visual.warriorGlowGate);
    const comboHero = combo && combo.after === null ? this.comboActors(combo).hero : null;
    // Sakuga hero reaction (cycle 35): grand scenes move / spin the hero; combos add a spin to their own hero motion.
    const sceneHero = grand ? this.grandHeroOff(grand, sx, sy, ground) : comboHero ? { dx: 0, dy: 0, rot: this.comboHeroRot(combo), hit: false } : null;
    if (g.contact && !visual.reducedMotion) this.contactEffect(ctx, g.contact.label.split(" ")[0], x, y, g.phaseTime - visual.contactAt);
    if (g.effect) {
      ctx.save(); ctx.globalAlpha = g.effect.remaining / c.effectDuration;
      this.line(ctx, [[x - 28, y + 20], [x - 12, y + (g.effect.label.endsWith("UP") ? -30 : 55)]], "#277ca5", 6); ctx.restore();
      if (g.effect.label === "AERIAL UP" && !visual.reducedMotion) this.riseBurst(ctx, x, y, 1 - g.effect.remaining / c.effectDuration);
      if (g.effect.label === "AERIAL DOWN" && !visual.reducedMotion) this.diveStreaks(ctx, x, y, g.body.vx, g.body.vy, 1 - g.effect.remaining / c.effectDuration);
    }
    // AERIAL ↓ READY cue (cycle 27): a ring closing in on the hero + a down chevron, 0.5 s (sound only under reduced motion); gone as soon as the charge is used.
    if (visual.downCueAt != null && !visual.reducedMotion && g.state === "FLYING" && !scene && g.downCharge >= 1) this.downReadyCue(ctx, x, y, (g.displayTime || 0) - visual.downCueAt);
    // Afterimages (display only): two fading ghosts along the trail while fast or spinning after a hit.
    const ev = anim.ev, speed = Math.hypot(g.body.vx, g.body.vy);
    const ghosts = g.state === "FLYING" && !rm && !comboHero && g.trail.length > 8 && (speed > 950 || ev.hitAge < 0.4);
    if (!comboHero) A.hero(pose, g.state, g.phaseTime, ev, rm, Hop.Sprites?.tiltWeight ? Hop.Sprites.tiltWeight(visual, g.phaseTime) : 1);
    if (!comboHero && D) Hop.Smooth.blendPose(D, pose, g.state);
    // Combo scene smear (2026-10-15, display only): when the hero is launched / knocked around fast, two
    // afterimages of the same sprite at the scene's earlier placements (motion blur feel).
    const comboSmear = !!comboHero && !rm && !combo.short;
    const heroGhost = k => { const p = this.comboActors({ ...combo, t: combo.t - 0.028 * k }).hero, ddx = p.dx - comboHero.dx, ddy = p.dy - comboHero.dy; return Math.hypot(ddx, ddy) > 10 ? [ddx, ddy] : null; };
    for (let k = ghosts || comboSmear ? 2 : 0; k >= 0; k--) {
    const gp = k && !comboSmear ? g.trail[g.trail.length - 1 - k * 4] : null, hg = k && comboSmear ? heroGhost(k) : null;
    if (k && !gp && !hg) continue;
    ctx.save(); if (k) { ctx.globalAlpha = k === 1 ? 0.20 : 0.09; if (gp) ctx.translate(sx(gp.x) - x, sy(gp.y) - y); else ctx.translate(hg[0], hg[1]); }
    ctx.translate(x + (comboHero?.dx || 0) + (grand ? sceneHero.dx : 0), y + (comboHero?.dy || 0) + (grand ? sceneHero.dy : 0));
    if (sceneHero?.rot) { const mid = c.playerRadius - 52; ctx.translate(0, mid); ctx.rotate(sceneHero.rot); ctx.translate(0, -mid); }
    // GROUND_BOUNCE plays upright (tilt weight 0) and the tilt eases back afterwards.
    const tilt = Hop.Sprites?.tiltWeight ? Hop.Sprites.tiltWeight(visual, g.phaseTime) : 1;
    if (D) { if (!comboHero && D.rot) ctx.rotate(D.rot); } // smoothed tilt (Smooth.frame, already weighted)
    else if (g.state === "FLYING" && !visual.reducedMotion && tilt > 0 && !comboHero) ctx.rotate(Math.max(-0.7, Math.min(0.7, -g.body.vy / 1200)) * tilt);
    if (!comboHero) { // spin about the body centre, squash / stretch about the feet (whole sprite, <= 8%)
      const pr = c.playerRadius, mid = pr - 52;
      ctx.translate(pose.dx, pose.dy + mid); if (pose.rot) ctx.rotate(pose.rot); ctx.translate(0, pr - mid); ctx.scale(pose.sx * readable, pose.sy * readable); ctx.translate(0, -pr);
    }
    // Same foot anchor and rotation as the silhouette; physics stays untouched.
    // phaseTime shares the game's pause/hidden-tab handling (no wall-clock jump).
    // Stopped on the ground (FLYING or RESULT): STOP_RESULT. FLYING order: one-shot (priority
    // table) -> FLIGHT_LOOP; RESULT without STOP_RESULT: frozen FLIGHT_LOOP. READY / AIM: HD IDLE
    // still when loaded. Else -> Canvas HERO. Feet at playerRadius; physics untouched.
    // Sprite cross-fade (display only): the previous clip's last frame fades out under the new one (~110 ms).
    const drawLayer = layer => {
      if (Hop.HeroAct?.player(ctx,layer,g,ev,scene,k,rm)) return true;
      if (D && !k && layer.asset?.ready) {
        Hop.Smooth.noteLayer(D, layer); const f = Hop.Smooth.layerFade(D);
        if (f) { const a0 = ctx.globalAlpha; ctx.globalAlpha = a0 * f.alpha; Hop.Sprites.draw(ctx, f.asset, f.time, 0, c.playerRadius, f.scale); ctx.globalAlpha = a0; }
      }
      if (!rm && Hop.Comedy.hero(ctx,layer,g,ev,scene,k)) return true;
      if (layer.name === "FLIGHT_LOOP" && g.state === "FLYING" && !g.body.grounded && !rm && !scene && Hop.Sprites?.drawFlightCape) {
        return Hop.Sprites.drawFlightCape(ctx, layer.asset, layer.time, 0, c.playerRadius, layer.scale);
      }
      return Hop.Sprites.draw(ctx, layer.asset, layer.time, 0, c.playerRadius, layer.scale);
    };
    const struck = comboHero?.hit || sceneHero?.hit;
    const spriteDrawn = (struck && Hop.HeroAct?.scene(ctx,scene,k,rm)) ||
      (struck && !rm && !scene.short && !scene.skipped &&
      Hop.Comedy.launch(ctx,0,c.playerRadius,1,Math.max(0,scene.t-0.029*k))) ||
      (struck && !!Hop.Sprites?.drawHeroHit?.(ctx, 0, c.playerRadius)) || !!Hop.Sprites?.stopLayers?.(visual, g.phaseTime).some(drawLayer) ||
      ((g.state === "FLYING" || g.state === "RESULT") && !!Hop.Sprites?.heroLayers(visual, g.phaseTime, g.state).some(drawLayer)) ||
      (prelaunch && !!Hop.Sprites?.idleLayers?.().some(drawLayer));
    if (!spriteDrawn) this.character(ctx, "HERO", 0, c.playerRadius, 0.936);
    ctx.restore();
    }
    if (!rm && !scene) Hop.Comedy.accent(ctx,g,ev,x,y,sx(anim.landX),ground);
    if (!rm && ev.landAge < 0.45) this.dustPuffs(ctx, anim, sx(anim.landX), ground, ev.landAge, anim.landV);
    if (!rm && anim.landHard && ev.landAge < 0.35) this.landRing(ctx, sx(anim.landX), ground, ev.landAge);
    if (!rm && ev.skid > 0.02) this.skidDust(ctx, x, ground, g.displayTime || 0, ev.skid);
    if (g.normalGuard || g.guardSpecial.active) this.guardCue(ctx, x, y, g.guardSpecial.active);
    // GUARD SPECIAL end (cycle 29): the barrier ring widens and fades once (sound only under reduced motion).
    if (visual.guardEndAt != null && !visual.reducedMotion && g.state === "FLYING") this.guardEndCue(ctx, x, y, (g.displayTime || 0) - visual.guardEndAt);
    if (g.successVisual?.strong && !visual.reducedMotion) {
      const age = c.stopperTrailDuration - g.successVisual.remaining;
      ctx.save(); ctx.globalAlpha = g.successVisual.remaining / c.stopperTrailDuration;
      ctx.strokeStyle = "#fff6c0"; ctx.lineWidth = 10;
      ctx.beginPath(); ctx.arc(x, y, 55 + age * 110, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    }
    if (g.merchantVisual) {
      // Merchant is an overlay participant, never a generated collision object.
      const mx = Math.max(90, Math.min(c.width - 100, x + 105));
      A.cast(pose, "SPECIAL_ONLY", g.phaseTime, false, Infinity, rm);
      ctx.save(); ctx.translate(mx + pose.dx, y + 20 + pose.dy); if (pose.rot) ctx.rotate(pose.rot); ctx.scale(pose.sx * readable, pose.sy * readable); ctx.translate(-mx, -(y + 20));
      if (!Hop.Sprites?.drawCast?.(ctx, "SPECIAL_ONLY", mx, y + 20, 0, g.phaseTime, rm)) this.character(ctx, "SPECIAL_ONLY", mx, y + 20, 1.25);
      ctx.restore();
      const lift = visual.reducedMotion ? 25 : 25 + (1 - Math.min(1, g.merchantVisual.remaining / c.specialMessageDuration)) * 20;
      this.circle(ctx, mx + 35, y - lift, 12, "#ffd867");
      // Cycle 74 (display only): Type · item-name (same labels as RESULT / SUCCESS).
      ctx.font = "bold 23px system-ui"; ctx.fillStyle = "#654417";
      const mt = g.merchantVisual.type, mn = c.merchantNames?.[mt];
      ctx.fillText(mn ? `Type ${mt} · ${mn}` : `Type ${mt}`, mx - 30, y - 110);
    }
    if (g.merchant?.type === "C") this.line(ctx, [[x - 45, y + 23], [x + 40, y + 23]], "#bc7641", 8);
    if (g.effect?.label === "BOUND BOOST") {
      ctx.strokeStyle = "#e4a542"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(x, y, 47, 0, Math.PI * 2); ctx.stroke();
    }
    if (prelaunch) {
      const a = -g.angle * Math.PI / 180;
      ctx.save(); ctx.translate(x, y - 25); ctx.rotate(a);
      const arrow = [[43,-6],[145,-6],[140,-20],[186,0],[140,20],[145,6],[43,6]];
      this.line(ctx, [...arrow,arrow[0]], "#172a4e", 9);
      this.polygon(ctx, arrow, g.state === "AIM_POWER" ? "#ffad23" : "#fff386");
      for (let j = 0; j < 3; j++) this.circle(ctx, 199 + 22*j, 0, 5-j, "#172a4e");
      ctx.restore();
      if (g.state === "AIM_POWER") {
        this.spark(ctx, x - 37, y - 115, 28, "#fff7bf");
        ctx.font = "900 38px system-ui"; ctx.fillStyle = "#9c442f"; ctx.fillText("!", x - 43, y - 102);
      }
    }
    if (!visual.reducedMotion && launchAge >= 0 && launchAge < 0.18) {
      ctx.fillStyle = `rgba(255,255,255,${0.5 * (1 - launchAge / 0.18)})`; ctx.fillRect(0, 0, c.width, c.height);
      this.contactEffect(ctx, "BOOST", sx(0), sy(0), launchAge);
    }
    const overlay = combo ? this.comboFront(ctx, combo, sx, sy, ground, !!visual.reducedMotion) : grand ? this.grandFront(ctx, grand, sx, sy, ground, !!visual.reducedMotion, visual.warriorGlowGate) : null;
    if (scene) this.sakugaImpact(ctx, scene, sx, sy, ground, grand ? sceneHero : comboHero && { ...comboHero, rot: sceneHero?.rot || 0 }, !!visual?.reducedMotion);
    const camM = scene ? ctx.getTransform?.() : null; // cycle 40: camera transform for the key-pose readout below
    ctx.restore(); // combo camera
    if (overlay) this.comboOverlay(ctx, overlay, cam);
    ctx.restore(); // screen shake
    // cycle 35: the black (inverted) impact frame stays black; the scene flash resumes on the white frame after it
    const sakA = scene && !visual?.reducedMotion ? this.sakugaImpactAge(scene) : null;
    if (impact.flash > 0 && !(sakA !== null && sakA < 0.035)) {
      // Preserve the single impact frame, soften the wash over the follow-through.
      ctx.fillStyle = `rgba(255,255,250,${sakA === null ? Math.min(.38,impact.flash) : impact.flash})`;
      ctx.fillRect(0, 0, c.width, c.height);
    }
    // cycle 40: key-pose readout. Right after the climax the white flash + bursts washed the SPECIAL's character out for
    // ~0.25 s; she is drawn once more (same placement / pose, partial alpha) above them, so the effects stay as loud
    // around her but the pose reads. Never on the black / white impact frames, the short version or reduced motion.
    if (camM && sakA === null) { const w = this.readoutWeight(scene, !!visual?.reducedMotion);
      if (w > 0) { ctx.save(); ctx.setTransform(camM); this.readoutDraw(ctx, scene, sx, sy, ground, w); ctx.restore(); } }
    if (g.flash > 0 && !visual.reducedMotion) { ctx.fillStyle = g.successVisual?.strong ? `rgba(255,250,210,${0.55 * g.flash / c.stopperFlashDuration})` : `rgba(255,255,245,${0.22 * g.flash / c.specialFlashDuration})`; ctx.fillRect(0, 0, c.width, c.height); }
    // Tempo feedback pops (chain / milestones / record) and the fast-forward badge, under the cut-ins.
    if (g.tempoEnabled) this.tempoOverlay(ctx, g, visual, x, y);
    // SPECIAL success cut-in above the world / flash; DOM special-panel stays separate.
    this.specialCutin(ctx, g, visual);
    // Merchant SPECIAL flourish (display only, over the cut-in and outliving it).
    this.merchantFlourish(ctx, g, visual);
    if (!rm && !g.specialCutin) Hop.Comedy.reverse(ctx,scene);
    if (lcSeen) this.lcHideEnd(ctx, lcSeen);
    // Launch cut-in (truck x hero) above everything while it plays.
    this.launchCutin(ctx, g, visual);
  },
  // True when this frame's launch cut-in paints an opaque backdrop over the whole stage (full / repeat cut-in,
  // approach / impact / launch beats at alpha 1, shake within the 40 px backdrop overscan), the canvas has a plain
  // source-over / alpha 1 state and Path2D exists (tests' fake contexts: false -> everything drawn as before).
  // Hidden pass: the empty clip skips rasterizing; the stage's images are only noted (drawImage has no state side
  // effects, and nothing of them would reach the screen) and then touched with one 1x1 device-pixel draw at the
  // corner the opaque backdrop repaints, so their decodes stay warm and the first fade frame does not stall.
  lcHideBegin(ctx) {
    const seen = new Set();
    ctx.save(); ctx.clip(new Path2D());
    ctx.drawImage = (img) => { if (img) seen.add(img); };
    return seen;
  },
  lcHideEnd(ctx, seen) {
    delete ctx.drawImage;
    ctx.restore();
    if (!seen.size) return;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
    for (const img of seen) { try { ctx.drawImage(img, 0, 0, 1, 1, 0, 0, 1, 1); } catch (_) { /* unusable source: skip */ } }
    ctx.restore();
  },
  launchCutinCovers(ctx, g, visual) {
    const cut = g?.launchCutin; if (!cut || typeof Path2D !== "function" || typeof ctx?.clip !== "function") return false;
    if (ctx.globalAlpha !== 1 || (ctx.globalCompositeOperation || "source-over") !== "source-over") return false;
    const st = this.launchCutinStyle(cut, !!visual?.reducedMotion);
    return st.visible && st.beat !== "still" && st.alpha >= 1 && Math.abs(st.shakeX) < 40 && Math.abs(st.shakeY) < 40;
  },
  // ---- Launch cut-in (truck x hero at AIM_POWER -> FLYING; display only, never mutates game) -------------
  // Beat times in seconds for a cut-in record (pure): impact = IMPACT start, launch = flight start, fade = fade start.
  launchCutinTimes(cut) {
    const c = Hop.CONFIG, total = cut?.total || c.launchCutinDuration;
    if (cut?.mode === "reduced") return { total, impact: 0, launch: total * 0.5, fade: total * 0.6 };
    const b = c.launchCutinBeats[cut?.mode === "repeat" ? "repeat" : "full"];
    return { total, impact: total * b[0], launch: total * b[1], fade: total * b[2] };
  },
  // Frame state (pure, deterministic in cut.elapsed). beat: approach / impact / launch / fade (reduced: still).
  launchCutinStyle(cut, reducedMotion = false) {
    const idle = { visible: false, beat: null, u: 0, alpha: 0, flash: 0, shakeX: 0, shakeY: 0, hitStop: false, burst: 0, sfx: 0, flight: 0 };
    if (!cut) return idle;
    const T = this.launchCutinTimes(cut), t = cut.elapsed, k = cut.intensity ?? 1;
    if (!(t >= 0) || t >= T.total) return idle;
    const clamp = u => Math.max(0, Math.min(1, u));
    if (reducedMotion || cut.mode === "reduced") {
      // Calm still: fade in, hold, fade out. No shake, no flash.
      const a = Math.min(clamp(t / 0.08), clamp((T.total - t) / 0.12));
      return { ...idle, visible: true, beat: "still", u: t / T.total, alpha: a, burst: 1, sfx: 1, flight: 0 };
    }
    const st = { ...idle, visible: true, alpha: 1 };
    if (t < T.impact) {
      st.beat = "approach"; st.u = t / T.impact;
    } else if (t < T.launch) {
      const dt = t - T.impact, span = T.launch - T.impact, hs = Math.min(Hop.CONFIG.launchCutinHitStop, span * 0.3);
      st.beat = "impact"; st.u = dt / span; st.hitStop = dt < hs;
      st.flash = dt < hs ? 0.85 : Math.max(0, 1 - (dt - hs) / (span * 0.35)) * 0.55;
      st.burst = clamp((dt - hs * 0.5) / (span * 0.45));
      st.sfx = clamp((dt - hs * 0.3) / (span * 0.25));
      const shakeDur = span * (0.6 + 0.4 * k) + (T.fade - T.launch) * 0.5 * k;
      const amp = (Hop.CONFIG.launchCutinShakePx + Hop.CONFIG.launchCutinShakeBonusPx * k) * Math.max(0, 1 - dt / shakeDur);
      st.shakeX = Math.sin(t * 97) * amp; st.shakeY = Math.cos(t * 83) * amp * 0.7;
    } else {
      const dt = t - T.impact, span = T.launch - T.impact;
      const shakeDur = span * (0.6 + 0.4 * k) + (T.fade - T.launch) * 0.5 * k;
      const amp = (Hop.CONFIG.launchCutinShakePx + Hop.CONFIG.launchCutinShakeBonusPx * k) * Math.max(0, 1 - dt / shakeDur);
      st.shakeX = Math.sin(t * 97) * amp; st.shakeY = Math.cos(t * 83) * amp * 0.7;
      st.beat = t < T.fade ? "launch" : "fade"; st.burst = 1; st.sfx = 1;
      st.flight = clamp((t - T.launch) / (T.total - T.launch));
      st.u = t < T.fade ? (t - T.launch) / (T.fade - T.launch) : (t - T.fade) / (T.total - T.fade);
      if (t >= T.fade) st.alpha = 1 - st.u;
    }
    return st;
  },
  // Deterministic pseudo-random in [0,1) (sparks / debris; same picture every play).
  lcRand(i) { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); },
  // Uniformly scaled hero / truck stills (5-heads-tall kept); false when the asset is missing.
  // view (optional): visible rect in the current coords; the still is cropped to it, the Canvas fallback clipped.
  lcHero(ctx, x, feet, mul, idle = false, view = null) {
    const S = Hop.Sprites, def = S?.definitions?.HERO?.[idle ? "IDLE" : "HIT"], asset = idle ? S?.heroIdle : S?.heroHit;
    if (!view && Hop.HeroAct?.paint(ctx,idle ? "idle" : "hit",0,x,feet,mul,true)) return true;
    if (asset?.ready && def && S.draw(ctx, asset, 0, x, feet, def.scale * mul, view)) return true;
    ctx.save(); this.lcViewClip(ctx, view); ctx.translate(x, feet); ctx.scale(mul, mul); this.character(ctx, "HERO", 0, 0, 0.936); ctx.restore();
    return false;
  },
  lcViewClip(ctx, view) {
    if (!view) return;
    ctx.beginPath(); ctx.rect(view.x0, view.y0, view.x1 - view.x0, view.y1 - view.y0); ctx.clip();
  },
  // fillRect of (x, y, w, h) cropped to view (whole rect without a view); nothing when empty.
  lcFillBox(ctx, x, y, w, h, view) {
    const x0 = Math.max(x, view ? view.x0 : x), y0 = Math.max(y, view ? view.y0 : y);
    const x1 = Math.min(x + w, view ? view.x1 : x + w), y1 = Math.min(y + h, view ? view.y1 : y + h);
    if (x1 > x0 && y1 > y0) ctx.fillRect(x0, y0, x1 - x0, y1 - y0);
  },
  // Screen px per sprite-cell px at mul 1 (HD cells: def.scale / unit); Canvas fallback ≈ the same size.
  lcCellPx(kind) {
    const S = Hop.Sprites, def = kind === "truck" ? S?.definitions?.TRUCK?.IDLE : S?.definitions?.HERO?.HIT;
    const asset = kind === "truck" ? S?.truckIdle : S?.heroHit, unit = asset?.data?.unit;
    return def && unit > 0 ? def.scale / unit : kind === "truck" ? 0.29 : 0.4167;
  },
  lcTruck(ctx, x, ground, mul, view = null) {
    ctx.save(); ctx.translate(x, ground); ctx.scale(mul, mul);
    const v = view && { x0: (view.x0 - x) / mul, y0: (view.y0 - ground) / mul, x1: (view.x1 - x) / mul, y1: (view.y1 - ground) / mul };
    this.truck(ctx, 0, 0, v); ctx.restore();
  },
  lcSpeedLines(ctx, w, h, t, color, n = 26, dir = -1, view = null) {
    ctx.save(); ctx.strokeStyle = color; ctx.lineCap = "round";
    for (let i = 0; i < n; i++) {
      const y = (this.lcRand(i) - 0.5) * h, len = 120 + this.lcRand(i + 50) * 260, sp = 900 + this.lcRand(i + 90) * 900;
      const x = ((this.lcRand(i + 7) * (w + len) + dir * t * sp) % (w + len) + (w + len)) % (w + len) - w / 2 - len / 2;
      ctx.lineWidth = 2 + this.lcRand(i + 30) * 5; ctx.globalAlpha = 0.35 + this.lcRand(i + 13) * 0.5;
      // view: the band rect (clip lifted); the stroke is cut at its x edges (the y overhang and the round cap past the
      // cut, <= 3.5 px, stay under the 8 px band rim)
      const x0 = view ? Math.max(x, view.x0) : x, x1 = view ? Math.min(x + len, view.x1) : x + len;
      if (!(x1 > x0)) continue;
      ctx.beginPath(); ctx.moveTo(x0, y); ctx.lineTo(x1, y); ctx.stroke();
    }
    ctx.restore();
  },
  // view (optional) = { x0, y0, x1, y1 }: each wedge is cut to that rect geometrically (no clip mask needed).
  lcFocusLines(ctx, cx, cy, inner, outer, n, color, spin = 0, view = null) {
    ctx.save(); ctx.fillStyle = color;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + spin + this.lcRand(i) * 0.08, w = 0.012 + this.lcRand(i + 40) * 0.02;
      const r0 = inner * (0.85 + this.lcRand(i + 80) * 0.4);
      let pts = [[cx + Math.cos(a - w) * outer, cy + Math.sin(a - w) * outer], [cx + Math.cos(a) * r0, cy + Math.sin(a) * r0],
        [cx + Math.cos(a + w) * outer, cy + Math.sin(a + w) * outer]];
      if (view) pts = this.lcClipPoly(pts, view);
      if (pts.length < 3) continue;
      ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
      for (let j = 1; j < pts.length; j++) ctx.lineTo(pts[j][0], pts[j][1]);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore();
  },
  // Convex polygon cut to an axis-aligned rect (Sutherland-Hodgman, pure).
  lcClipPoly(pts, r) {
    const edges = [[0, r.x0, 1], [0, r.x1, -1], [1, r.y0, 1], [1, r.y1, -1]];
    for (const [k, v, sgn] of edges) {
      const out = [], inside = p => (p[k] - v) * sgn >= 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i], q = pts[(i + 1) % pts.length], pi = inside(p), qi = inside(q);
        if (pi) out.push(p);
        if (pi !== qi) { const f = (v - p[k]) / (q[k] - p[k]); out.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]); }
      }
      pts = out; if (!pts.length) break;
    }
    return pts;
  },
  // Tilted comic band: fill + draw(w, h) clipped to the band (band-local coords, origin = band centre).
  // open(w, h, view) (optional; 2026-11-05 auto cycle 54, display only) then paints with the clip lifted: every layer
  // crops itself to the band rect view = { x0, y0, x1, y1 } (stills: source + destination rect, focus wedges: polygon
  // cut, speed lines: x cut, glow: its own box), so the same pixels land inside the band and nothing past the 8 px rim.
  // A tilted anti-aliased clip made every pixel drawn under it pay for the clip mask (approach beat ~4x CPU).
  // over(w, h) (optional) is clipped to the band again. draw may be null when open() paints everything.
  lcBand(ctx, cy, h, tilt, fill, draw, open = null, over = null) {
    const c = Hop.CONFIG, w = c.width * 1.3;
    const clip = () => { ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip(); };
    ctx.save(); ctx.translate(c.width / 2, cy); ctx.rotate(tilt);
    if (draw || !open) clip(); // the fill is the band rect itself: no clip needed for it alone
    ctx.fillStyle = fill; ctx.fillRect(-w / 2, -h / 2, w, h);
    if (draw) draw(w, h);
    if (open) { if (draw) ctx.restore(); open(w, h, { x0: -w / 2, y0: -h / 2, x1: w / 2, y1: h / 2 }); if (over) clip(); }
    if (over) over(w, h);
    if (!open || over) ctx.restore();
    ctx.lineWidth = 8; ctx.strokeStyle = "#111"; ctx.strokeRect(-w / 2, -h / 2, w, h);
    ctx.lineWidth = 3; ctx.strokeStyle = "#fff"; ctx.strokeRect(-w / 2, -h / 2 + 6, w, h - 12);
    ctx.restore();
  },
  lcText(ctx, text, x, y, size, rot, fill, stroke = "#1a0f08", scale = 1) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(scale, scale);
    ctx.font = `900 ${size}px system-ui, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    if (!this.lcTextOutline(ctx, text, size, stroke, scale)) {
      ctx.lineWidth = size * 0.26; ctx.strokeStyle = stroke; ctx.strokeText(text, 0, 0);
      ctx.lineWidth = size * 0.1; ctx.strokeStyle = "#ffffff"; ctx.strokeText(text, 0, 0);
    }
    ctx.fillStyle = fill; ctx.fillText(text, 0, 0);
    ctx.restore();
  },
  // Cut-in label outline cache (2026-11-05 auto cycle 53, display only). The two outline strokes of a label (dark rim
  // 0.26 em + white rim 0.1 em, round joins) re-stroked every glyph outline of 100+ px Japanese text at DPR 3 on every
  // frame (~10 ms/frame at 4x CPU). They are now stroked once per label into a cached canvas at device resolution and
  // blitted (bilinear) under the vector fill, which stays crisp on top. Used only near scale 1 (the settled wobble);
  // pop-in frames (scale far from 1), a filter / non source-over blend, or no canvas keep the vector strokes (false).
  // ctx is already at the label origin (translate / rotate / scale applied, font + center / middle alignment set).
  LC_OUTLINE_SCALE_TOL: 0.05, LC_OUTLINE_CACHE_MAX: 16,
  lcTextOutline(ctx, text, size, stroke, scale) {
    if (!(Math.abs(scale - 1) <= this.LC_OUTLINE_SCALE_TOL + 1e-9)) return false;
    const m = ctx.getTransform?.(), f = ctx.filter, doc = typeof document !== "undefined" ? document : null;
    if (!m || (typeof f === "string" && f !== "none") || (ctx.globalCompositeOperation || "source-over") !== "source-over") return false;
    // linear part at scale 1 (device px per label px, rotation included); the outline is cached in device space so
    // the blit is axis-aligned (only the settled wobble scale and the position change per frame)
    const a = m.a / scale, b = m.b / scale, c = m.c / scale, d = m.d / scale;
    if (![a, b, c, d, m.e, m.f].every(Number.isFinite) || !(Math.abs(a * d - b * c) > 1e-6)) return false;
    const key = `${text}|${size}|${stroke}|${ctx.font}|${[a, b, c, d].map(v => Math.round(v * 1e4)).join(",")}`, cache = this.lcOutlineCache ||= new Map();
    let e = cache.get(key);
    if (e === null) return false;
    if (!e) {
      let cv, c2;
      try { cv = doc?.createElement?.("canvas"); c2 = cv?.getContext?.("2d"); }
      catch (_) { return false; } // Draw the existing vector outlines if the cache is unavailable.
      if (!c2) return false;
      const lc = this.lcTextState(ctx, doc), setup = () => { Object.assign(c2, lc); c2.font = ctx.font; c2.textAlign = "center"; c2.textBaseline = "middle"; };
      setup();
      const mt = c2.measureText(text), mw = ctx.measureText?.(text)?.width;
      // glyph check: a detached canvas may resolve the font differently (e.g. no inherited lang = other CJK face);
      // then this label keeps the vector strokes (cached as unusable so it is not re-checked every frame)
      if (!(Number.isFinite(mt.width) && Number.isFinite(mw) && Math.abs(mt.width - mw) <= Math.max(0.5, mw * 0.002))) {
        if (cache.size >= this.LC_OUTLINE_CACHE_MAX) cache.clear();
        cache.set(key, null); return false;
      }
      const pad = size * 0.13 + 3, num = (v, dv) => Number.isFinite(v) ? v : dv, half = num(mt.width, size * text.length) / 2;
      const L = num(mt.actualBoundingBoxLeft, half) + pad, R = num(mt.actualBoundingBoxRight, half) + pad;
      const A = num(mt.actualBoundingBoxAscent, size * 0.6) + pad, D = num(mt.actualBoundingBoxDescent, size * 0.6) + pad;
      const xs = [], ys = []; for (const [u, v] of [[-L, -A], [R, -A], [-L, D], [R, D]]) { xs.push(a * u + c * v); ys.push(b * u + d * v); }
      const ox = Math.ceil(-Math.min(...xs)) + 1, oy = Math.ceil(-Math.min(...ys)) + 1; // label origin inside the cache (device px)
      cv.width = Math.max(1, ox + Math.ceil(Math.max(...xs)) + 1); cv.height = Math.max(1, oy + Math.ceil(Math.max(...ys)) + 1);
      c2.setTransform(a, b, c, d, ox, oy);
      setup(); c2.lineJoin = "round";
      c2.lineWidth = size * 0.26; c2.strokeStyle = stroke; c2.strokeText(text, 0, 0);
      c2.lineWidth = size * 0.1; c2.strokeStyle = "#ffffff"; c2.strokeText(text, 0, 0);
      e = { cv, ox, oy };
      if (cache.size >= this.LC_OUTLINE_CACHE_MAX) cache.clear();
      cache.set(key, e);
    }
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = "low";
    ctx.drawImage(e.cv, m.e - e.ox * scale, m.f - e.oy * scale, e.cv.width * scale, e.cv.height * scale);
    ctx.restore();
    return true;
  },
  // text-shaping state of the main context that a detached canvas would not share (lang is resolved, since a detached
  // canvas cannot inherit it from the page)
  lcTextState(ctx, doc) {
    const out = {};
    for (const k of ["direction", "letterSpacing", "wordSpacing", "fontKerning", "fontStretch", "fontVariantCaps", "textRendering"]) {
      if (typeof ctx[k] === "string") out[k] = ctx[k];
    }
    if (typeof ctx.lang === "string") {
      out.lang = ctx.lang !== "inherit" ? ctx.lang
        : (ctx.canvas?.closest?.("[lang]")?.getAttribute?.("lang") || doc?.documentElement?.lang || "inherit");
    }
    return out;
  },
  // One ragged ink contour with a paper centre, behind the actors. All teeth
  // share a path, so the flash of the collision needs just three fills.
  comicBurst(ctx, x, y, r, color, paper) {
    ctx.save(); ctx.translate(x, y);
    for (const [size, fill] of [[1, "#23162b"], [0.94, color], [0.82, paper]]) {
      ctx.beginPath();
      for (let i = 0; i < 34; i++) {
        const a = i * Math.PI / 17, d = size * r * (i % 2 ? 0.52 : 0.82 + i * 13 % 7 * 0.04);
        ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * d, Math.sin(a) * d * 0.77);
      }
      ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
    }
    ctx.restore();
  },
  launchCutin(ctx, g, visual) {
    const cut = g.launchCutin; if (!cut) { this.lcOutlineCache = null; return; } // label outlines: kept only while a cut-in plays
    const rm = !!visual?.reducedMotion, st = this.launchCutinStyle(cut, rm);
    if (!st.visible) return;
    const c = Hop.CONFIG, W = c.width, H = c.height, k = cut.intensity ?? 1, t = cut.elapsed;
    const label = cut.tier === "MAX" ? "MAX!!" : cut.tier === "STRONG" ? "STRONG!" : "";
    ctx.save(); ctx.globalAlpha = st.alpha;
    if (st.beat === "still") {
      // Calm version: dim + one band with the frozen collision and a small SFX label.
      ctx.fillStyle = "rgba(12,14,30,0.55)"; ctx.fillRect(0, 0, W, H);
      this.lcBand(ctx, H * 0.5, 300, -0.05, "#f7c948", () => {
        this.lcTruck(ctx, -60, 120, 1.9); this.lcHero(ctx, 210, 110, 1.9);
      });
      this.lcText(ctx, "ドカン！", W * 0.72, H * 0.28, 64, -0.08, "#ff5a2a");
      if (label) this.lcText(ctx, label, W * 0.72, H * 0.74, 40, -0.05, "#ffe14d");
      ctx.restore(); return;
    }
    ctx.translate(st.shakeX, st.shakeY);
    ctx.fillStyle = "#14111f"; ctx.fillRect(-40, -40, W + 80, H + 80);
    if (st.beat === "approach") {
      // (1) slow-mo close-ups: truck grille / headlight band + the hero's shocked face band.
      const u = st.u, slow = t * 0.25;
      this.lcFocusLines(ctx, W / 2, H / 2, 260, 900, 48, "rgba(255,255,255,0.10)", slow);
      this.lcBand(ctx, H * 0.27, 300, -0.07, "#ffb22e", null, (w, h, view) => {
        this.lcSpeedLines(ctx, w, h, slow, "#fff4c8", 26, -1, view);
        // headlight = cell (+88,-73) from the pivot: put it at band (x0, 0)
        const mul = 8.5 + 1.2 * u, px = this.lcCellPx("truck") * mul, hx = 60 + u * 140, hy = 10;
        this.lcTruck(ctx, hx - 88 * px, hy + 73 * px, mul, view);
        this.polygon(ctx, [[hx, hy], [w * 0.5, -h * 0.46], [w * 0.5, h * 0.32]], "rgba(255,249,192,0.48)");
        this.polygon(ctx, [[hx - 130, hy], [hx - 10, hy - 9], [hx, hy - 90], [hx + 12, hy - 7],
          [hx + 275, hy], [hx + 9, hy + 7], [hx, hy + 88], [hx - 8, hy + 8]], "#fffdf0");
        // the glow is fully transparent beyond R: only its box is filled (same pixels, fewer gradient samples)
        const R = 150 + 40 * Math.sin(t * 30), glow = ctx.createRadialGradient?.(hx, hy, 4, hx, hy, R);
        if (glow?.addColorStop) { glow.addColorStop(0, "rgba(255,255,230,0.95)"); glow.addColorStop(0.3, "rgba(255,240,150,0.55)"); glow.addColorStop(1, "rgba(255,240,150,0)"); ctx.fillStyle = glow; this.lcFillBox(ctx, hx - R - 2, hy - R - 2, 2 * R + 4, 2 * R + 4, view); }
      });
      this.lcBand(ctx, H * 0.73, 300, -0.07, "#3d6fd6", null, (w, h, view) => {
        this.lcFocusLines(ctx, 130, 0, 150, 800, 40, "rgba(255,255,255,0.45)", 0, view);
        // shocked face = HIT cell (+46,-140) from the pivot, centred in the band (uniform zoom)
        const mul = 10 + 1 * u, px = this.lcCellPx("hero") * mul;
        if (!Hop.HeroAct?.closeup(ctx,130,0,3.6+0.36*u)) this.lcHero(ctx, 130 - 46 * px, 30 + 140 * px, mul, false, view);
      }, () => this.lcText(ctx, "!?", 330, -60, 96, 0.12, "#ffe14d"));
      this.lcText(ctx, "ブォォォン…", W * 0.2, H * 0.52, 44, -0.07, "#ffffff", "#2a1a08", 1 + 0.05 * Math.sin(t * 20));
    } else {
      const cx = W * 0.5, cy = H * 0.52, burstR = (520 + 420 * k) * (0.35 + 0.65 * st.burst);
      // (2) IMPACT: burst rays, shattering rings, sparks; (3) launch: comic flight with afterimages.
      ctx.fillStyle = cut.tier === "MAX" ? "#ca2541" : "#e94f23"; ctx.fillRect(-40, -40, W + 80, H + 80);
      const rays = 13 + Math.round(10 * k);
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(st.hitStop ? 0 : t * 0.6);
      for (let i = 0; i < rays; i++) {
        const a0 = (i / rays) * Math.PI * 2, a1 = a0 + Math.PI / rays;
        ctx.fillStyle = i % 2 ? "#ffbe39" : "#ff842d";
        ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a0) * burstR * 2, Math.sin(a0) * burstR * 2); ctx.lineTo(Math.cos(a1) * burstR * 2, Math.sin(a1) * burstR * 2); ctx.closePath(); ctx.fill();
      }
      ctx.restore();
      this.lcFocusLines(ctx, cx, cy, 300 + 80 * k, 1100, 46, "rgba(30,10,0,0.55)", t * 2);
      // shattering rings
      for (let r = 0; r < 2 + (k > 0.5 ? 1 : 0); r++) {
        const rr = burstR * (0.35 + 0.3 * r) * (0.6 + st.burst), segs = 14;
        ctx.save(); ctx.translate(cx, cy); ctx.strokeStyle = r % 2 ? "#ffffff" : "#ffd23a"; ctx.lineWidth = 14 - r * 4; ctx.globalAlpha = st.alpha * Math.max(0, 1 - st.burst * 0.6);
        for (let s = 0; s < segs; s++) {
          const a = (s / segs) * Math.PI * 2 + r, off = st.burst * 60 * this.lcRand(s + r * 20);
          ctx.beginPath(); ctx.arc(Math.cos(a) * off, Math.sin(a) * off, rr, a, a + Math.PI * 2 / segs * 0.7); ctx.stroke();
        }
        ctx.restore();
      }
      // sparks
      ctx.save(); ctx.strokeStyle = "#fffbe6"; ctx.lineCap = "round";
      const sparks = 24 + Math.round(24 * k);
      for (let i = 0; i < sparks; i++) {
        const a = this.lcRand(i) * Math.PI * 2, sp = 0.4 + this.lcRand(i + 9) * 0.9, d = burstR * sp * (0.2 + st.burst), len = 20 + 40 * this.lcRand(i + 3);
        ctx.lineWidth = 3 + 3 * this.lcRand(i + 5); ctx.globalAlpha = st.alpha * Math.max(0, 1 - st.burst * 0.7 * sp);
        ctx.beginPath(); ctx.moveTo(cx + Math.cos(a) * d, cy + Math.sin(a) * d); ctx.lineTo(cx + Math.cos(a) * (d + len), cy + Math.sin(a) * (d + len)); ctx.stroke();
      }
      ctx.restore();
      if (st.beat === "impact") {
        // frozen collision tableau (hit-stop), slight push-in afterwards
        const z = st.hitStop ? 1.12 : 1.12 - 0.08 * st.u, mul = 2.6 * z;
        this.comicBurst(ctx, cx, cy, 285 + 45 * k + st.burst * 52, "#ffce35", "#fff9cc");
        this.lcTruck(ctx, cx - 120 * z, cy + 120 * z, mul);
        if (!Hop.Comedy.launch(ctx,cx+120*z,cy+90*z,mul*1.05,st.hitStop ? 0.05 : 0.05+st.u*0.15))
          this.lcHero(ctx, cx + 120 * z, cy + 90 * z, mul * 1.05);
      } else {
        // Rumiko flight: arcs up-right, spins, shrinks; afterimages trail; a twinkle where it vanishes.
        const f = st.flight, path = q => ({ x: cx + 80 + q * 620, y: cy + 100 - q * 560 + q * q * 120, s: 2.9 * (1 - 0.75 * q), r: -q * 7 });
        // The tapered stripe follows the same parabola as the somersault.
        if (f < 0.22) {
          ctx.save(); ctx.globalAlpha *= 1 - this.smoother(f / 0.22);
          this.comicBurst(ctx, cx, cy, 337 + 45 * k + f * 350, "#ffce35", "#fff9cc");
          ctx.restore();
        }
        const head = path(f), tail = path(Math.max(0, f - 0.5)), mid = path(Math.max(f / 2, f - 0.25));
        for (const [w, col] of [[48, "#612039"], [40, "#ffdc37"], [22, "#ffffec"]]) {
          this.polygon(ctx, [[tail.x, tail.y], [mid.x - w, mid.y - w], [head.x, head.y], [mid.x + w, mid.y + w]], col);
        }
        this.lcTruck(ctx, cx - 160 - f * 80, cy + 200 + f * 40, 2.6);
        for (let i = 5; i >= 0; i--) {
          const q = Math.max(0, f - i * 0.045), p = path(q);
          ctx.save(); ctx.globalAlpha = st.alpha * (i ? 0.12 + 0.1 * (5 - i) / 5 : 1);
          ctx.translate(p.x, p.y); ctx.rotate(p.r);
          if (!Hop.Comedy.launch(ctx,0,60*p.s,p.s,0.20+q*0.65)) this.lcHero(ctx, 0, 60 * p.s, p.s);
          ctx.restore();
        }
        if (f > 0.7) {
          const p = path(f), tw = (f - 0.7) / 0.3, r = 40 * Math.sin(tw * Math.PI);
          ctx.save(); ctx.translate(p.x + 30, p.y - 20); ctx.rotate(tw * 2); ctx.fillStyle = "#fffbd0";
          this.polygon(ctx, Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4, rr = i % 2 ? r * 0.25 : r; return [Math.cos(a) * rr, Math.sin(a) * rr]; }), "#fffbd0");
          ctx.restore();
          this.lcText(ctx, "キラーン☆", Math.min(W - 128, p.x - 40), p.y + 70, 36, -0.1, "#fff6a0", "#3a2000", Math.min(1, tw * 3));
        }
      }
      // SFX + power label
      const pop = st.sfx < 1 ? 1 + 0.13 * (1 - st.sfx) ** 3 : 1 + 0.03 * Math.sin(t * 40);
      const fly = this.smoother(st.flight / 0.46), sfxY = H * 0.19;
      this.lcText(ctx, "ドカァァァン！！", W * (0.5 - fly * 0.15), sfxY, 98 + 20 * k, -0.08, cut.tier === "MAX" ? "#ee2845" : "#ef481c", "#1a0f08", pop * (1 - fly * 0.22));
      if (label) this.lcText(ctx, label, W * 0.78, H * 0.84, 70 + 20 * k, -0.12, "#ffe14d", "#3a1200", st.sfx < 1 ? pop : 1 + 0.06 * Math.sin(t * 30));
      this.polygon(ctx, [[-40, 606], [400, 581], [331, 661], [-40, 681]], "#23162b");
      if (cut.just) this.lcText(ctx, "JUST!", 152, 546, 78, -0.1, "#64faff", "#062a3a", pop);
      this.lcText(ctx, `POWER ${Math.round((cut.power ?? 1) * 100)}%`, 178, 630, 40, -0.05, "#ffffff", "#23162b");
    }
    ctx.restore();
    if (st.flash > 0.01) { ctx.fillStyle = `rgba(255,255,255,${Math.min(1, st.flash) * st.alpha})`; ctx.fillRect(0, 0, W, H); }
  },
  // ---- Combo SPECIAL scenes (display only; never mutate game) -------------------------------------------
  // Scene clock (pure). live = g.combo (scene time t = elapsed - S, S = cut-in fade start; negative while the
  // cut-in still covers the stage), after = g.comboAfter (final tableau, then the afterglow age `after`).
  // Render interpolation for the frozen-scene clocks (display only): the part of a physics step already
  // accumulated but not yet stepped (g.accumulator is read, never written). 0 unless the smooth display is on.
  subStep(g, rate = 1) {
    if (!this.smooth || !g || g.state !== "FLYING" || !(g.combo || g.specialCutin || g.comboAfter)) return 0;
    const a = g.accumulator, h = Hop.CONFIG.physicsStep; return Number.isFinite(a) ? Math.max(0, Math.min(h, a)) * rate : 0;
  },
  comboSceneStart(short) { const c = Hop.CONFIG; return short ? c.specialCutinReducedDuration : c.specialCutinImpact + c.specialCutinWipe + c.specialCutinHold; },
  comboState(g) {
    const live = g?.combo, after = live ? null : g?.comboAfter, k = live || after;
    if (!k || (k.type !== "BOOST" && k.type !== "BOUNCE")) return null;
    const S = this.comboSceneStart(k.short), c = Hop.CONFIG;
    const full = k.short ? c.comboReducedDuration : k.type === "BOOST" ? c.comboWitchDuration : c.comboFighterDuration;
    const end = full - S, afterAge = after ? Math.max(0, after.total - after.remaining) : null;
    return { type: k.type, short: !!k.short, t: live ? live.elapsed - S : end, end, after: afterAge, afterTotal: after ? after.total : 0,
      heroWX: k.heroX, heroY: k.heroY, source: k.source, partner: k.partner, skipped: !!k.skipped };
  },
  ease(u) { u = Math.max(0, Math.min(1, u)); return 1 - (1 - u) ** 3; },
  // Actor travel / camera push (2026-10-15): slow-in slow-out with a quick middle (no full-speed first frame).
  glide(u) { u = Math.max(0, Math.min(1, u)); return u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2; },
  smoother(u) { u = Math.max(0, Math.min(1, u)); return u * u * u * (u * (u * 6 - 15) + 10); },
  // Uniform size of the fighter (pure): normal until she has dropped out of the bottom of the screen, giant
  // (comboFighterScale, the whole sprite, one factor for x and y) from then on — the growth happens off-screen.
  comboFighterScale(t) { const c = Hop.CONFIG; return t >= c.comboFighterTimes.gone ? c.comboFighterScale : 1; },
  // Fighter feet offset below the ground line (screen px, + = down) that puts the whole sprite (mul x) below the
  // canvas bottom (ground >= groundY since cameraY >= 0), and the offset that puts the giant fist on the hero.
  comboFighterHiddenDy(mul) { const c = Hop.CONFIG; return c.height - c.groundY + 112 * mul + 40; },
  // UPPER still: fist top ~96 px x mul above the feet, ~19 px x mul in front of them (comboFighterFistDx).
  comboFighterContactDy(st, mul) { const c = Hop.CONFIG; return Math.max(-60, -c.playerRadius - (st.heroY || 0) + 96 * mul - 30); },
  comboFighterFistDx(mul) { return 19 * mul; },
  // Actor placements in world x / pose / scale for a scene time (pure). Used by the drawing and by tests.
  // pose = CAST slot name (combo poses PUNCH / UPPER / CAST, else IDLE / KICK / USED); face = "left" / "right"
  // (Sprites.drawCastScaled mirrors a slot whose drawn facing differs, about the feet).
  // cycle 42 (display only): BOOST layout at the left stage edge; st.room = hero screen x (world px to the stage edge).
  COMBO_WITCH_FIT: 190, COMBO_RUSH_FIT: 135, COMBO_HOP_EDGE: 60,
  comboActors(st) {
    const c = Hop.CONFIG, H = st.heroWX, t = st.t, lerp = (a, b, u) => a + (b - a) * this.glide(u);
    const src = st.source?.x ?? H, par = st.partner?.x ?? H + 500;
    const out = { hero: { dx: 0, dy: 0, hit: t >= 0 }, witch: null, fighter: null };
    if (st.type === "BOOST") {
      const W = c.comboWitchTimes, hits = c.comboWitchHits, step = (W.rushEnd - W.dash) / hits;
      // Witch: chants with the staff raised (CAST), fires the big spell with the staff thrust (USED).
      const witchPose = st.short ? (t >= 0 ? "CAST" : "IDLE") : t < 0.15 ? "IDLE" : t < W.liftEnd - 0.05 ? "CAST" : "USED";
      // cycle 42: hero too close to the left stage edge for her spot (H - 120) -> she stands on the right (H + 200, past the rush)
      const room = st.room ?? Infinity, wX = room < this.COMBO_WITCH_FIT ? H + 200 : H - 120, rushL = room >= this.COMBO_RUSH_FIT;
      out.witch = { x: st.short && t >= 0 ? wX : lerp(src, wX, t / W.dash), pose: witchPose, scale: 1 };
      out.witch.face = out.witch.x < H ? "right" : "left";
      if (st.short) {
        out.fighter = t >= 0 ? { x: H - 40, pose: "UPPER", face: "right", scale: 1, rotate: 0 } : { x: par, pose: "IDLE", face: "left", scale: 1, rotate: 0 };
        out.hits = t >= 0 ? hits : 0; out.hero.dy = 0; return out;
      }
      if (t < W.dash) out.fighter = { x: lerp(par, H + 75, t / W.dash), pose: "IDLE", face: "left", scale: 1, rotate: 0, dash: Math.max(0, t) / W.dash };
      else if (t < W.rushEnd) {
        // Rush: PUNCH (every third blow the old KICK), teleporting left / right every two blows, always facing the hero.
        // cycle 42: no room on the hero's left (stage edge) -> every blow from the right, no teleport ghost
        const k = Math.min(hits - 1, Math.floor((t - W.dash) / step)), u = (t - W.dash - k * step) / step, right = !rushL || Math.floor(k / 2) % 2 === 0;
        out.fighter = { x: H + (right ? 1 : -1) * (75 - 14 * (1 - u)), pose: k % 3 === 2 ? "KICK" : "PUNCH", face: right ? "left" : "right", scale: 1, rotate: 0,
          ghost: rushL && k > 0 && k % 2 === 0 ? (right ? -1 : 1) : 0, ghostU: u };
        out.hits = k + 1; out.hitU = u;
        out.hero.dx = Math.sin(t * 73) * 4; out.hero.dy = Math.cos(t * 59) * 3;
      } else {
        // Finisher: UPPER from the hero's left, launching the hero; then she hops back out of the blast.
        const u = (t - W.rushEnd) / (W.liftEnd - W.rushEnd);
        const hopX = H - Math.max(40, Math.min(170, room - this.COMBO_HOP_EDGE)); // cycle 42: hop back only as far as the stage edge allows
        out.fighter = { x: t < W.liftEnd ? H - 40 : lerp(H - 40, hopX, (t - W.liftEnd) / 0.2), pose: "UPPER", face: "right", scale: 1, rotate: -0.12 * this.ease(u * 1.6) };
        out.hits = hits; out.finish = true;
        out.hero.dy = -c.comboWitchLiftPx * this.ease(u) + (t > W.liftEnd ? Math.sin((t - W.liftEnd) * 9) * 3 : 0);
      }
      return out;
    }
    const F = c.comboFighterTimes, max = c.comboFighterScale, easeIn = u => Math.max(0, Math.min(1, u)) ** 2;
    const arrived = st.short ? t >= 0 : t >= F.arrive;
    // Witch comes from the right (facing her way), then turns to the fighter and casts the buff (CAST).
    out.witch = { x: st.short && t >= 0 ? H - 330 : lerp(par, H - 330, t / F.arrive), pose: arrived && (st.short || t < F.gone) ? "CAST" : "IDLE", face: arrived ? "right" : "left", scale: 1 };
    if (st.short) { // calm still: the giant fighter's fist already on the hero (no drop / rumble / shake)
      out.fighter = t >= 0 ? { x: H - this.comboFighterFistDx(max), pose: "UPPER", face: "right", scale: max, rotate: 0, dy: this.comboFighterContactDy(st, max), beat: "upper" }
        : { x: src, pose: "IDLE", face: src < H ? "right" : "left", scale: 1, rotate: 0, dy: 0, beat: "arrive" };
      return out;
    }
    let f;
    if (t < F.rise) { // walk in, buff, crouch, drop out of the bottom of the screen, hidden
      const x = lerp(src, H - 150, t / F.arrive), scale = this.comboFighterScale(t);
      let dy = 0, beat = t < F.arrive ? "arrive" : t < F.buffEnd ? "buff" : t < F.crouch ? "crouch" : t < F.gone ? "drop" : "hidden";
      if (beat === "crouch") dy = 10 * this.ease((t - F.buffEnd) / (F.crouch - F.buffEnd));
      else if (beat === "drop") dy = 10 + (this.comboFighterHiddenDy(1) - 10) * easeIn((t - F.crouch) / (F.gone - F.crouch));
      else if (beat === "hidden") dy = this.comboFighterHiddenDy(scale);
      f = { x: beat === "hidden" ? H - this.comboFighterFistDx(max) : x, pose: "IDLE", scale, rotate: 0, dy, beat };
      if (beat === "hidden") f.rumble = (t - F.gone) / (F.rise - F.gone);
    } else { // erupt from below, fist first (UPPER), hit at F.upper, hit-stop, follow-through upward
      const contact = this.comboFighterContactDy(st, max), hidden = this.comboFighterHiddenDy(max);
      let dy, beat;
      if (t < F.upper) { beat = "rise"; dy = hidden + (contact - hidden) * this.ease((t - F.rise) / (F.upper - F.rise)); }
      else { beat = "upper"; dy = contact - c.comboFighterFollowPx * this.ease((t - F.upper - F.hitstop) / 0.3); }
      f = { x: H - this.comboFighterFistDx(max), pose: "UPPER", scale: max, rotate: 0, dy, beat };
      if (beat === "rise") f.rise = (t - F.rise) / (F.upper - F.rise);
    }
    f.face = f.x < H ? "right" : "left";
    out.fighter = f;
    if (t >= F.upper + F.hitstop) out.hero.dy = -c.comboFighterLiftPx * this.ease((t - F.upper - F.hitstop) / 0.25);
    else if (t >= F.gone && t < F.upper) { out.hero.dx = Math.sin(t * 61) * 1.5; out.hero.dy = Math.cos(t * 47) * 1.5; } // trembling with the ground
    return out;
  },
  // 先見の結界 hint (display only, 2026-10-13d): for each untouched on-screen sage whose game.sageConditionMet is
  // true, a faint pale-gold arc from the sage to the qualifying 僧侶 / 盗賊 plus a soft glow and a 先見 mark on the
  // sage. Gentle pulse; static under reduced motion. Returns the number of hints drawn (tests).
  sageForesightHints(ctx, g, sx, ground, t, rm) {
    const c = Hop.CONFIG; let drawn = 0;
    if (!g.sageForesightTarget) return 0;
    for (const sage of g.objects) {
      if (sage.used || sage.type !== "GUARD") continue;
      const ax = sx(sage.x); if (ax < -120 || ax > c.width + 120) continue;
      const target = g.sageForesightTarget(sage); if (!target) continue;
      const bx = sx(target.x), a = rm ? 0.55 : 0.45 + 0.2 * Math.sin(t * 3.2), y = ground - 70, lift = Math.min(90, 30 + (bx - ax) * 0.18);
      ctx.save();
      ctx.globalAlpha = a; ctx.strokeStyle = "#ffe7a3"; ctx.lineWidth = 4; ctx.setLineDash([10, 8]); ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(ax, y); ctx.quadraticCurveTo((ax + bx) / 2, y - lift, bx, y); ctx.stroke(); ctx.setLineDash([]);
      const glow = ctx.createRadialGradient(ax, y, 6, ax, y, 70);
      if (glow) { // (null from stub contexts in node tests)
        glow.addColorStop(0, "rgba(255,236,170,0.55)"); glow.addColorStop(1, "rgba(255,236,170,0)");
        ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(ax, y, 70, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = Math.min(1, a + 0.35); ctx.font = "bold 22px system-ui"; ctx.textAlign = "center";
      ctx.fillStyle = "rgba(120,86,20,0.75)"; ctx.fillRect(ax - 30, ground - 250, 60, 30);
      ctx.fillStyle = "#fff3c4"; ctx.fillText("先見", ax, ground - 227);
      ctx.restore(); drawn++;
    }
    return drawn;
  },
  // Combo camera (pure, display only). Returns the zoom weight w (0 = normal camera), the full zoom z and the
  // focus (fx, fy) in normal screen coordinates; draw maps p -> (ax, ay) + z * (p - (fx, fy)).
  // Focus = centre of the bounding box of the scene actors (hero, witch, fighter), zoom fits that box up to
  // comboZoomMax (so the giant fighter pulls the camera back); the launched hero is followed. Zooms in over
  // comboZoomIn when the scene starts, back to normal over comboZoomOut of the afterglow (following the hero).
  // Skip, the short (reducedMotion) version or reducedMotion: no zoom.
  comboCamera(st, reducedMotion, sx, sy, ground, heroScreenX, heroScreenY) {
    const c = Hop.CONFIG, none = { w: 0, z: 1, fx: c.width / 2, fy: c.height / 2, ax: c.width / 2, ay: c.height / 2 };
    if (!st || st.short || st.skipped || reducedMotion || c.comboZoomMax <= 1) return none;
    const box = this.comboBox(st, sx, sy, ground);
    let z = Math.max(1, Math.min(c.comboZoomMax, c.width * c.comboZoomFill / (box.r - box.l), c.height * c.comboZoomFill / (box.b - box.t)));
    let fx = (box.l + box.r) / 2, fy = (box.t + box.b) / 2, w;
    if (st.after === null) w = this.smoother(st.t / c.comboZoomIn);
    else {
      w = 1 - this.smoother(st.after / c.comboZoomOut);
      const u = this.ease(st.after / (c.comboZoomOut * 0.5)); // follow the flying hero
      fx += (heroScreenX - fx) * u; fy += (heroScreenY - 30 - fy) * u;
    }
    if (!(w > 0)) return none;
    const hx = c.width / 2 / z, hy = c.height / 2 / z;
    fx = Math.max(hx, Math.min(c.width - hx, fx)); fy = Math.max(hy, Math.min(c.height - hy, fy));
    const zoom = 1 + (z - 1) * w;
    return { w, z: zoom, full: z, fx, fy, ax: fx + (c.width / 2 - fx) * w, ay: fy + (c.height / 2 - fy) * w };
  },
  // Spring-follow of the combo camera transform (display only, 2026-10-15). screen = o + z * p; z and o follow
  // the pure target with a critically damped spring (exact for any dt), so zoom-in / re-framing / zoom-out
  // glide instead of snapping. Snaps (no glide) with no scene, skip, the short version or reduced motion.
  CAM_SPRING: 10,
  camSpring(d, target, st) {
    const S = Hop.Smooth, time = d.time, k = d.comboCam || (d.comboCam = { z: 1, zV: 0, ox: 0, oxV: 0, oy: 0, oyV: 0, at: -1 });
    const tz = target.z, tox = target.ax - target.z * target.fx, toy = target.ay - target.z * target.fy;
    const dt = k.at < 0 ? 0 : Math.max(0, Math.min(0.1, time - k.at)); k.at = time;
    if (!st || st.short || st.skipped || d.rm || dt === 0 && target.w === 0) { k.z = tz; k.ox = tox; k.oy = toy; k.zV = k.oxV = k.oyV = 0; return target; }
    S.spring(k, "z", tz, this.CAM_SPRING, dt); S.spring(k, "ox", tox, this.CAM_SPRING, dt); S.spring(k, "oy", toy, this.CAM_SPRING, dt);
    if (k.z < 1) { k.z = 1; k.zV = Math.max(0, k.zV); }
    const w = Math.max(target.w, Math.min(1, Math.abs(k.z - 1) * 4 + Math.hypot(k.ox, k.oy) / 40));
    if (target.w === 0 && w < 0.002) return target;
    return { w, z: k.z, full: target.full, fx: 0, fy: 0, ax: k.ox, ay: k.oy };
  },
  // Screen bounding box of the actors (normal camera) with a margin. The rush teleports are boxed by the
  // fighter's stance so the camera does not jitter.
  camBlend(t, R) { const u = Math.max(0, Math.min(1, (t - (R - 0.14)) / 0.26)); return u * u * (3 - 2 * u); },
  comboBox(st, sx, sy, ground, noBlend = false) {
    const c = Hop.CONFIG, A = this.comboActors(st), H = st.heroWX, m = c.comboZoomMargin;
    const boxes = [];
    const cast = (x, s = 1) => boxes.push([sx(x) - 48 * s, ground - 122 * s, sx(x) + 48 * s, ground]);
    const hx = sx(H) + A.hero.dx, hy = sy(st.heroY) + A.hero.dy;
    boxes.push([hx - 42, hy + c.playerRadius - 88, hx + 42, hy + c.playerRadius]);
    // Fighter SPECIAL eruption / uppercut: tight on the hero and the fist below her (the witch leaves the frame),
    // following the launched hero upward.
    const R = c.comboFighterTimes.rise, blendK = st.type === "BOUNCE" && !st.short && !noBlend ? this.camBlend(st.t, R) : 0;
    if (blendK > 0 && blendK < 1) { // 2026-10-15: cross-blend the two framings (no camera jump at the eruption)
      const a = this.comboBox({ ...st, t: Math.min(st.t, R - 1e-6) }, sx, sy, ground, true), b = this.comboBox({ ...st, t: Math.max(st.t, R) }, sx, sy, ground, true);
      const L = (p, q) => p + (q - p) * blendK; return { l: L(a.l, b.l), t: L(a.t, b.t), r: L(a.r, b.r), b: L(a.b, b.b) };
    }
    const erupt = st.type === "BOUNCE" && !st.short && st.t >= c.comboFighterTimes.rise;
    if (erupt) { const hy0 = sy(st.heroY), fist = sx(A.fighter.x) + this.comboFighterFistDx(A.fighter.scale); const up = c.comboFighterFollowPx * this.ease((st.t - c.comboFighterTimes.upper - c.comboFighterTimes.hitstop) / 0.3);
      boxes.push([fist - 90, hy0 - 40 - up, fist + 90, hy0 + 150 - up * 1.2]); }
    if (A.witch && !erupt) cast(A.witch.x, A.witch.scale || 1);
    if (A.fighter && !erupt) {
      const W = c.comboWitchTimes;
      // Fighter SPECIAL: the camera frames the normal-size stance only, so the giant fist bursts out of the frame.
      if (st.type === "BOOST" && st.t >= W.dash) cast(H + 75); else if (st.type === "BOUNCE") cast(A.fighter.x); else cast(A.fighter.x, A.fighter.scale || 1);
    }
    const l = Math.min(...boxes.map(b => b[0])) - m, t = Math.min(...boxes.map(b => b[1])) - m;
    const r = Math.max(...boxes.map(b => b[2])) + m, b = Math.max(...boxes.map(b => b[3])) + m * 0.5;
    return { l, t, r, b };
  },
  // Screen shake / white flash for the current frame (pure; 0 for the short version or reducedMotion).
  comboImpact(st, reducedMotion) {
    if (!st || st.short || reducedMotion) return { x: 0, y: 0, flash: 0 };
    const c = Hop.CONFIG, t = st.t + (st.after || 0);
    let amp = 0, flash = 0;
    if (st.type === "BOOST") {
      const W = c.comboWitchTimes, b = t - W.blast;
      if (b >= 0) { amp = c.comboShakePx * Math.max(0, 1 - b / 0.55); flash = Math.max(0, 0.85 - b * 2.6); }
      else if (t >= W.rushEnd && t < W.rushEnd + 0.12) amp = c.comboShakePx * 0.5;
      else if (t >= W.dash && t < W.rushEnd) amp = 1.5;
    } else {
      const F = c.comboFighterTimes, u = t - F.upper;
      if (u >= 0) { amp = c.comboShakePx * (u < F.hitstop ? 1.4 : Math.max(0, 1 - (u - F.hitstop) / 0.55)); flash = u < F.hitstop ? 0.55 : Math.max(0, 0.45 - (u - F.hitstop) * 2.5); }
      else if (t >= F.rise) amp = c.comboShakePx * 0.6;                                   // eruption
      else if (t >= F.gone) amp = 1.5 + 3 * (t - F.gone) / (F.rise - F.gone);             // rumble (ゴゴゴ…) builds up
      else if (t >= F.crouch) amp = 2;                                                    // drop into the ground
    }
    // Continuous shake (no 60 Hz stepping): two incommensurate sines per axis, sub-frame smooth.
    return { x: (Math.sin(t * 67) * 0.7 + Math.sin(t * 109 + 2.1) * 0.3) * amp, y: (Math.cos(t * 83) * 0.7 + Math.cos(t * 127 + 0.7) * 0.3) * amp * 0.7, flash };
  },
  comboCast(ctx, id, a, sx, ground, alpha = 1, windTime = null, windAlpha = 1, fighterWindGate = null) {
    if (!a) return;
    const opts = { face: a.face, rotate: a.rotate, alpha };
    if (Number.isFinite(windTime)) { opts.windTime = windTime; opts.windAlpha = windAlpha; }
    const gate = id === "BOUNCE" && a.pose === "UPPER" && Number.isFinite(windTime) ? fighterWindGate : null;
    const witchGate = id === "BOOST" && a.pose === "CAST" && Number.isFinite(windTime) ? fighterWindGate : null;
    if (gate) opts.fighterWindGate = gate;
    if (witchGate) opts.witchWindGate = witchGate;
    let ok = null;
    try { ok = Hop.Sprites?.drawCastScaled?.(ctx, id, sx(a.x), ground + (a.dy || 0), a.pose, a.scale || 1, opts); }
    catch (_) { if (gate) gate.allowed = false; if (witchGate) witchGate.allowed = false; /* Draw the existing Canvas fallback. */ }
    if (!ok && gate) gate.allowed = false;
    if (!ok && witchGate) witchGate.allowed = false;
    // Canvas fallback (no sprite): pose 0 / 1, the Canvas figures face the viewer's left.
    if (!ok) { ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(sx(a.x), ground + (a.dy || 0)); if (a.rotate) ctx.rotate(a.rotate); if (a.face === "right") ctx.scale(-1, 1); this.character(ctx, id, 0, 0, 1.365 * (a.scale || 1), a.pose === "IDLE" ? 0 : 1); ctx.restore(); }
    return !!ok;
  },
  // Pose in-between (2026-10-15, display only): for POSE_FADE s after an actor's pose / facing changes in place,
  // the previous still fades out over the new one (cross-fade of existing sprites; same uniform scale).
  POSE_FADE: 0.1,
  // Refine only the one 1/120 s interval that brackets a pose change. The existing coarse search
  // and geometry guards stay intact; six bisections reduce timing steps to ~0.13 ms.
  poseTransitionAge(back, step, isCurrent) {
    let current = back - step, previous = back;
    for (let i = 0; i < 6; i++) {
      const mid = (current + previous) / 2;
      if (isCurrent(mid)) current = mid; else previous = mid;
    }
    return (current + previous) / 2;
  },
  comboCastBlend(ctx, id, key, st, a, sx, ground, alpha = 1, reducedMotion = false, fighterAuraGate = null) {
    if (!a) return;
    const sourceScale = a.scale || 1; // compare scene geometry, before the visual-only pose pulse
    a = this.comboSakuga(st, key, a); // cycle 35 sakuga layer (lean / pose overshoot)
    const eligible = !reducedMotion && !st.short && !st.skipped && st.after === null;
    const witchWind = id === "BOOST" && key === "witch" && st.witchWindAllowed && eligible;
    const fighterWind = id === "BOUNCE" && key === "fighter" && st.type === "BOUNCE" && st.fighterWindGate?.allowed &&
      Number.isFinite(st.fighterWindGate.startAt) && eligible;
    const wind = witchWind || fighterWind;
    const start = fighterWind ? st.fighterWindGate.startAt : st.type === "BOOST" ? 0.15 : Hop.CONFIG.comboFighterTimes.arrive;
    const end = fighterWind ? st.end : st.type === "BOOST" ? Hop.CONFIG.comboWitchTimes.liftEnd - 0.05 : Hop.CONFIG.comboFighterTimes.gone;
    const windTime = wind ? Math.max(0, Math.min(st.t, end) - start) : null;
    const windAlpha = witchWind ? this.smoother((st.t - start) / 0.15) : 1;
    const drawn = this.comboCast(ctx, id, a, sx, ground, alpha, windTime, windAlpha, fighterWind ? st.fighterWindGate : witchWind ? st.witchWindGate : null);
    if (id === "BOUNCE" && st.type === "BOUNCE" && a.pose === "UPPER" && drawn === false && fighterAuraGate) fighterAuraGate.allowed = false;
    if (st.short || st.after !== null || st.skipped || reducedMotion) return;
    const h = 1 / 120;
    for (let back = h; back <= this.POSE_FADE + 1e-9; back += h) {
      const p = this.comboActors({ ...st, t: st.t - back })[key];
      if (!p) return;
      if (p.pose === a.pose && p.face === a.face) continue;
      if (Math.abs(p.x - a.x) > 40 || (p.scale || 1) !== sourceScale || Math.abs((p.dy || 0) - (a.dy || 0)) > 40) return;
      const age = this.poseTransitionAge(back, h, distance => {
        const q = this.comboActors({ ...st, t: st.t - distance })[key];
        return !!q && q.pose === a.pose && q.face === a.face;
      });
      const u = Math.max(0, Math.min(1, age / this.POSE_FADE)), k = 1 - u * u * (3 - 2 * u);
      // the previous pose is drawn at the current placement so only the drawing changes
      this.comboCast(ctx, id, { ...a, pose: p.pose, face: p.face }, sx, ground, alpha * k * 0.9, windTime, windAlpha, fighterWind ? st.fighterWindGate : witchWind ? st.witchWindGate : null);
      return;
    }
  },
  spark(ctx, x, y, r, color, rot = 0) {
    const pts = Array.from({ length: 16 }, (_, i) => { const a = rot + i * Math.PI / 8, rr = i % 2 ? r * 0.38 : r; return [x + Math.cos(a) * rr, y + Math.sin(a) * rr]; });
    this.polygon(ctx, pts, color);
  },
  // ---- Grand solo SPECIAL scenes (2026-10-17 cycle 34, display only; never mutates game) -------------------------
  // 戦士 DASH 戦陣突破 / 僧侶 STOPPER 聖光反転 / 盗賊 BRAKE 影すり抜け / 遊び人 ANGLE 水平曲芸 / 賢者 GUARD 聖護結界. The record is
  // g.combo / g.comboAfter with solo: true (frozen game step, tap skip, repeat rate, reducedMotion short still).
  GRAND: { DASH: { color: "#ff5a36", glow: "#ffd2a0", stroke: "#4a1208" }, STOPPER: { color: "#ffe9a0", glow: "#fffbe6", stroke: "#5b4210" },
    BRAKE: { color: "#b06bff", glow: "#e6d0ff", stroke: "#1e0d33" }, ANGLE: { color: "#ffdf3a", glow: "#ff8fd0", stroke: "#6a1b5a" },
    GUARD: { color: "#5fe0ff", glow: "#d8fbff", stroke: "#0d3550" } },
  grandState(g) {
    const live = g?.combo, after = live ? null : g?.comboAfter, k = live || after;
    if (!k || !k.solo || !this.GRAND[k.type]) return null;
    const c = Hop.CONFIG, S = this.comboSceneStart(k.short), full = k.short ? c.comboReducedDuration : c.grandDurations[k.type], end = full - S;
    const afterAge = after ? Math.max(0, after.total - after.remaining) : null;
    return { type: k.type, short: !!k.short, t: live ? live.elapsed - S : end, end, after: afterAge, afterTotal: after ? after.total : 0,
      heroWX: k.heroX, heroY: k.heroY, source: k.source, skipped: !!k.skipped, grand: true, climax: c.grandClimax[k.type] };
  },
  // Scene clock for drawing: the short (reducedMotion) version is a still tableau just after the climax.
  grandT(st) { return st.short ? st.climax + 0.45 : this.grandWarp(st, st.t + (st.after || 0)); },
  grandImpact(st, reducedMotion) {
    if (!st || st.short || reducedMotion) return { x: 0, y: 0, flash: 0 };
    const c = Hop.CONFIG, t = this.grandT(st), b = t - st.climax;
    let amp = 0, flash = 0;
    if (b >= 0) { amp = c.grandShakePx[st.type] * Math.max(0, 1 - b / 0.6); flash = Math.max(0, c.grandFlash[st.type] - b * 2.4); }
    else if (st.type === "DASH" && t > 0.1) amp = 1 + 2.5 * Math.min(1, t / st.climax);       // charge rumble
    else if (st.type === "GUARD" && t > 0.15) amp = 0.8;
    else if (st.type === "STOPPER" && t > 0.3) amp = 0.6 + 1.6 * Math.min(1, (t - 0.3) / 0.85);
    return { x: (Math.sin(t * 67) * 0.7 + Math.sin(t * 109 + 2.1) * 0.3) * amp, y: (Math.cos(t * 83) * 0.7 + Math.cos(t * 127 + 0.7) * 0.3) * amp * 0.7, flash };
  },
  // Hero centre on screen (the hero is frozen at the success point; the scene plays around it).
  grandHero(st, sx, sy) { return { x: sx(st.heroWX), y: sy(st.heroY) - 40 }; },
  grandCamera(st, reducedMotion, sx, sy, heroScreenX, heroScreenY) {
    const c = Hop.CONFIG, none = { w: 0, z: 1, fx: c.width / 2, fy: c.height / 2, ax: c.width / 2, ay: c.height / 2 };
    if (!st || st.short || st.skipped || reducedMotion) return none;
    const h = this.grandHero(st, sx, sy), l = h.x - 205, r = h.x + 205, top = h.y - 175, bot = h.y + 130;
    let z = Math.max(1, Math.min(c.comboZoomMax, c.width * c.comboZoomFill / (r - l), c.height * c.comboZoomFill / (bot - top)));
    let fx = h.x, fy = (top + bot) / 2, w;
    const t = this.grandT(st), b = t - st.climax;
    if (st.after === null) w = this.smoother(st.t / c.comboZoomIn);
    else { w = 1 - this.smoother(st.after / c.comboZoomOut); const u = this.ease(st.after / (c.comboZoomOut * 0.5)); fx += (heroScreenX - fx) * u; fy += (heroScreenY - 30 - fy) * u; }
    if (!(w > 0)) return none;
    z *= 1 + 0.07 * Math.exp(-Math.abs(b) * 9); // punch-in at the climax (continuous)
    const hx = c.width / 2 / z, hy = c.height / 2 / z;
    fx = Math.max(hx, Math.min(c.width - hx, fx)); fy = Math.max(hy, Math.min(c.height - hy, fy));
    const zoom = 1 + (z - 1) * w;
    return { w, z: zoom, full: z, fx, fy, ax: fx + (c.width / 2 - fx) * w, ay: fy + (c.height / 2 - fy) * w };
  },
  // The SPECIAL's own character: leaps from its roadside spot to the hero's height (same 5-head sprite, uniform scale).
  // Side the SPECIAL's character comes from: +1 = the hero's left (normal), -1 = the right when the hero is in the left
  // half of the screen (the zoomed camera cannot look past the stage edge).
  grandBack1(st, sx) { return sx(st.heroWX) < Hop.CONFIG.width * 0.5 ? -1 : 1; },
  // DASH finishing pose (cycle 37): distance past the hero (world px) where the warrior settles. GRAND_FINISH_GAP keeps
  // her clear of the hero sprite; limited by the room the zoomed grand camera (fixed zoom, clamped to the stage, the
  // climax punch-in included) shows on that side, minus her half width + a margin. Never below the old 30 px.
  GRAND_SLASH_BACK: 195, // BRAKE reappear distance (cycle 39)
  GRAND_FINISH_GAP: 125, GRAND_FINISH_EDGE: 60, GRAND_FINISH_HOP: 100, // HOP: least room on the other side for the cycle-38 leap back
  // Stage-edge room (cycle 41): world px between the hero and the zoomed grand view's edge on `side` (+1 right, -1 left),
  // with the fixed scene zoom + climax punch-in (same view grandFinishGap uses). Display only.
  GRAND_THRUST_REACH: 85, // cycle 42: least room between the DASH warrior's centre and the view edge ahead of her (sword + margin)
  GRAND_KNOCK: 55, GRAND_KNOCK_EDGE: 70, // DASH knock-back; least room kept between the hero's centre and the view edge
  GRAND_WHEEL_EDGE: 70, GRAND_WHEEL_SOFT: 60, // ANGLE cartwheel: least room kept for the jester's centre; soft-limit knee (widest loop excursion is 172.4 px; >= 60 px of loop kept)
  softLimit(e, L, soft, min = 60) { // e >= 0 -> e' < max(L, min), slope 1 at 0 (C1, no pop), e' = e below L - soft
    L = Math.max(L, min); const w = Math.min(soft, L), e0 = L - w; return e <= e0 ? e : e0 + w * Math.tanh((e - e0) / w);
  },
  grandRoom(st, sx, side) {
    const c = Hop.CONFIG, hs = sx(st.heroWX);
    let half = c.width / 2;
    if (!st.short) { const z = Math.max(1, Math.min(c.comboZoomMax, c.width * c.comboZoomFill / 410, c.height * c.comboZoomFill / 305)) * 1.07; half = c.width / 2 / z; }
    const fx = Math.max(half, Math.min(c.width - half, hs));
    return side < 0 ? hs - (fx - half) : fx + half - hs;
  },
  grandFinishGap(st, sx, side) {
    const c = Hop.CONFIG, hs = sx(st.heroWX);
    let half = c.width / 2;
    if (!st.short) { const z = Math.max(1, Math.min(c.comboZoomMax, c.width * c.comboZoomFill / 410, c.height * c.comboZoomFill / 305)) * 1.07; half = c.width / 2 / z; }
    const fx = Math.max(half, Math.min(c.width - half, hs)), room = side < 0 ? hs - (fx - half) : fx + half - hs;
    return Math.max(30, Math.min(this.GRAND_FINISH_GAP, room - this.GRAND_FINISH_EDGE));
  },
  // Sakuga (2026-10-17 cycle 35): every scene is 5-6 beats (anticipation -> leap arc with spin -> settle -> wind-up ->
  // action -> follow-through / finishing pose). Uniform scale pulses only (5-head proportions kept); overshoot / settle
  // from damped springs; the scene clock holds at the climax (hit-stop) while the impact frames play.
  easeOutBack(u, s = 1.70158) { u = Math.max(0, Math.min(1, u)) - 1; return 1 + (s + 1) * u * u * u + s * u * u; },
  osc(a, f = 18, d = 7) { return a <= 0 ? 0 : Math.exp(-d * a) * Math.sin(f * a); },
  GRAND_HITSTOP: 0.08,
  // Adopted grand-scene poses (cycle 36): idle -> pose 1 -> pose 2 [-> pose 3]; the key pose faces the hero.
  GRAND_POSES: { DASH: ["IDLE", "WINDUP", "THRUST", "FINISH"], STOPPER: ["IDLE", "PRAY", "RELEASE"], BRAKE: ["IDLE", "SHADOW", "SLASH"], ANGLE: ["IDLE", "HANDSTAND", "TADA"], GUARD: ["IDLE", "CHANT", "BARRIER"] },
  GRAND_KEY_POSE: { DASH: "THRUST", STOPPER: "PRAY", BRAKE: "SLASH", ANGLE: "HANDSTAND", GUARD: "CHANT" },
  grandWarp(st, t) { const cl = st.climax, h = this.GRAND_HITSTOP; return t < cl ? t : t < cl + h ? cl : t - h; },
  grandActor(st, sx, sy, ground) {
    const c = Hop.CONFIG, t = this.grandT(st), H = st.heroWX, h = this.grandHero(st, sx, sy), feet = h.y + 40 + c.playerRadius, fd = feet - ground;
    const src = st.source?.x ?? H - 300, S = c.grandActorScale, cl = u => Math.max(0, Math.min(1, u)), CL = st.climax, b = t - CL;
    const bk = this.grandBack1(st, sx), fr = bk > 0 ? "right" : "left", fl = bk > 0 ? "left" : "right";
    const arc = (x0, x1, d0, d1, u, hgt) => { const g = this.glide(u); return { x: x0 + (x1 - x0) * g, dy: d0 + (d1 - d0) * g - Math.sin(Math.PI * cl(u)) * hgt }; };
    const a = { pose: "IDLE", scale: S, face: fr, rotate: 0, alpha: 1, ghosts: [], beat: "" };
    const crouch = (u, x) => Object.assign(a, { x, dy: 10 * Math.sin(Math.PI / 2 * cl(u)), rotate: -bk * 0.16 * this.ease(u), scale: S * (1 - 0.04 * cl(u)), beat: "anticipation" });
    const land = (la, x, d) => { a.x = x; a.dy = d + 12 * this.osc(la, 15, 7); a.scale = S * (1 + 0.06 * this.osc(la, 22, 8)); a.rotate += bk * 0.12 * this.osc(la, 14, 7); };
    if (st.type === "DASH") {
      const X0 = H - bk * 190;
      if (t < 0.14) crouch(t / 0.14, src);
      else if (t < 0.5) { const u = (t - 0.14) / 0.36; Object.assign(a, arc(src, X0, 10, fd, u, 110), { rotate: bk * Math.PI * 2 * this.smoother(u), scale: S * (0.95 + 0.1 * Math.sin(Math.PI * u)), beat: "leap" }); }
      else if (t < 0.75) { const u = (t - 0.5) / 0.25; a.rotate = -bk * 0.3 * this.ease(u); land(t - 0.5, X0 - bk * 30 * this.ease(u), fd); a.pose = "WINDUP"; a.beat = "windup"; }
      else if (t < CL) { const u = (t - 0.75) / (CL - 0.75), e = u * u * u; Object.assign(a, { x: X0 - bk * 30 + bk * 175 * e, dy: fd - 8 * Math.sin(Math.PI * u), rotate: -bk * 0.3 + bk * 0.62 * this.ease(u), pose: "THRUST", beat: "dash" });
        for (let k = 1; k <= 4; k++) { const uk = cl(u - 0.07 * k), ek = uk * uk * uk; a.ghosts.push({ x: X0 - bk * 30 + bk * 175 * ek, dy: fd, alpha: 0.5 - k * 0.1, rotate: a.rotate }); } }
      else { // impact -> follow-through slide -> turn back (scale pulse) -> finishing pose with breath
        // cycle 37: the follow-through slides on until the finishing pose stands clear of the hero (it was drawn behind
        // the hero, 30 px past it, and hidden); as far as the zoomed view has room on that side (never off-screen).
        // cycle 42: the slide past the hero also stops where the THRUST sprite (sword ahead) would run off the stage edge.
        const dF = this.grandFinishGap(st, sx, bk), dS = Math.max(-45, Math.min(dF, this.grandRoom(st, sx, bk) - this.GRAND_THRUST_REACH));
        const slide = u => X0 + bk * 145 + bk * (45 + dS) * this.ease(cl(u / 0.4)), xF = slide(b);
        // cycle 38: too little room past the hero (only right after the launch, e.g. ?debug=dash) -> after the slide she
        // leaps back over the hero (backflip, same pose / facing, no mirror) and strikes the finishing pose on the side
        // that has room, facing the hero. Only if neither side has room is the pose drawn in front of the hero (cycle 37).
        const dB = dF < this.GRAND_FINISH_GAP ? this.grandFinishGap(st, sx, -bk) : 0, hop = dB >= this.GRAND_FINISH_HOP;
        if (b >= 0.72 && dF < this.GRAND_FINISH_GAP && !hop) a.front = true;
        Object.assign(a, { x: xF, dy: fd, pose: b < 0.72 ? "THRUST" : "FINISH", rotate: bk * 0.32 * (1 - this.ease(cl(b / 0.5))) + bk * 0.12 * this.osc(b, 14, 5), scale: S * (1 + 0.09 * this.osc(b, 22, 8)), beat: b < 0.6 ? "follow" : "pose" });
        if (hop && b >= 0.36) {
          const xT = H - bk * dB, u = cl((b - 0.36) / 0.36), xS = slide(0.36);
          if (b < 0.72) Object.assign(a, { x: xS + (xT - xS) * this.glide(u), dy: fd - 150 * Math.sin(Math.PI * u), rotate: a.rotate - bk * Math.PI * 2 * this.smoother(u), beat: "leap back" });
          else { a.x = xT; a.dy = fd + 12 * this.osc(b - 0.72, 15, 7); a.scale *= 1 + 0.06 * this.osc(b - 0.75, 24, 9); a.dy += 2 * Math.sin(t * 5); }
        } else if (b > 0.65) { const v = cl((b - 0.65) / 0.3); a.dy -= 28 * Math.sin(Math.PI * v); a.scale *= 1 + 0.06 * this.osc(b - 0.8, 24, 9); a.dy += 2 * Math.sin(t * 5); }
      }
    } else if (st.type === "STOPPER") {
      const X0 = H - bk * 150;
      if (t < 0.12) crouch(t / 0.12, src);
      else if (t < 0.45) { const u = (t - 0.12) / 0.33; Object.assign(a, arc(src, X0, 10, fd, u, 140), { rotate: bk * 0.3 * Math.sin(Math.PI * u), scale: S * (0.96 + 0.08 * Math.sin(Math.PI * u)), beat: "leap" }); }
      else if (t < 0.8) { const u = (t - 0.45) / 0.35; a.rotate = -bk * 0.15 * this.easeOutBack(u); land(t - 0.45, X0, fd); a.scale *= 1 + 0.04 * this.easeOutBack(u); a.pose = t > 0.5 ? "PRAY" : "IDLE"; a.beat = "pray"; }
      else if (t < CL) { const u = (t - 0.8) / (CL - 0.8); Object.assign(a, { x: X0, dy: fd - 22 * this.ease(u) + 3 * Math.sin(t * 40) * u, rotate: -bk * 0.15 + bk * 0.22 * this.ease(u), pose: "PRAY", scale: S * 1.04, beat: "channel" }); }
      else { const pop = -38 * this.ease(cl(b / 0.12)) * (1 - this.ease(cl((b - 0.12) / 0.55)));
        Object.assign(a, { x: X0, dy: fd - 22 * (1 - this.smoother(cl((b - 0.5) / 0.6))) + pop, pose: b < 0.75 ? "RELEASE" : "IDLE", scale: S * (1.04 + 0.12 * this.osc(b, 20, 6)), rotate: -bk * 0.22 * (1 - this.ease(cl(b / 0.3))) + bk * 0.06 * this.osc(b, 12, 5), beat: b < 0.6 ? "reverse" : "bow" });
        if (b > 0.6) a.rotate += bk * 0.24 * Math.sin(Math.PI * cl((b - 0.6) / 0.6)); }
    } else if (st.type === "BRAKE") {
      // cycle 39: she reappears GRAND_SLASH_BACK px from the hero so the 75 px lunge stops with the SLASH pose beside the
      // hero (dagger tip at the hero) instead of half hidden behind the hero sprite (was 150 -> 75 px, ~70% of the hero box).
      const X1 = H - bk * this.GRAND_SLASH_BACK, X2 = H - bk * 205;
      if (t < 0.12) crouch(t / 0.12, src);
      else if (t < 0.26) { const u = (t - 0.12) / 0.14; Object.assign(a, { x: src, dy: 10 - 24 * this.ease(u), alpha: 1 - u, scale: S * (1 - 0.45 * u * u), rotate: bk * 0.9 * u, pose: "SHADOW", beat: "vanish" }); }
      else if (t < 1.05) Object.assign(a, { x: src, dy: 0, alpha: 0, pose: "SHADOW", beat: "shadow" });
      else if (t < CL) { const u = (t - 1.05) / (CL - 1.05); Object.assign(a, { x: X1, dy: fd, alpha: cl(u * 2), scale: S * (0.6 + 0.4 * this.easeOutBack(u, 2.4)), rotate: -bk * 0.6 * (1 - this.easeOutBack(u)), face: fr, pose: "SHADOW", beat: "reappear" }); }
      else if (b < 0.3) { const u = this.ease(cl(b / 0.12)); Object.assign(a, { x: X1 + bk * 75 * u, dy: fd, pose: "SLASH", face: fr, rotate: bk * 0.22 * u, scale: S * (1 + 0.08 * this.osc(b, 22, 8)), beat: "lunge" }); }
      else { const u = cl((b - 0.3) / 0.45); Object.assign(a, arc(X1 + bk * 75, X2, fd, fd, u, 110), { pose: u < 1 ? "SLASH" : "IDLE", face: fr, rotate: -bk * Math.PI * 2 * this.smoother(u), beat: u < 1 ? "backflip" : "land" });
        if (u >= 1) land(b - 0.75, X2, fd); }
      for (let k = 0; k < 6; k++) { // shadow clones: each an arc with a spin and an overshoot at the far side
        const t0 = 0.18 + k * 0.15, u = (t - t0) / 0.24; if (u < 0 || u > 1.6) continue;
        const dir = k % 2 ? -1 : 1, uu = this.easeOutBack(cl(u), 1.2), x = H - dir * 300 + dir * 600 * uu, dy = fd + [-60, 40, -20, 70, -45, 15][k] - 45 * Math.sin(Math.PI * cl(u));
        a.ghosts.push({ x, dy, alpha: 0.6 * (1 - cl((u - 1) / 0.6)) * cl(u * 6), face: dir > 0 ? "right" : "left", rotate: dir * (0.25 + 0.5 * Math.sin(Math.PI * cl(u))), pose: "SHADOW", clone: true });
      }
    } else if (st.type === "ANGLE") {
      const X1 = H - bk * 130, cy = fd - 60 * S;
      if (t < 0.12) crouch(t / 0.12, src);
      else if (t < 0.35) { const u = (t - 0.12) / 0.23; Object.assign(a, arc(src, H - bk * 130, 10, cy + 60 * S, u, 120), { rotate: bk * Math.PI * 2 * this.smoother(u), beat: "leap" }); }
      else if (t < 1.1) {
        const u = this.smoother((t - 0.35) / 0.75), th = (bk > 0 ? Math.PI : 0) + u * Math.PI * 2, rx = 130 * Math.cos(th), ry = 85 * Math.sin(th) - 14 * Math.sin(th * 2), rot = bk * u * Math.PI * 4;
        // cycle 41: on the stage-edge side (+bk) the loop is squeezed toward the hero so the jester stays in the zoomed view
        // (smooth: identity up to the knee, then a tanh soft limit at room - GRAND_WHEEL_EDGE; no velocity pop, untouched with room)
        let ex = rx - Math.sin(rot) * 60 * S; if (ex * bk > 0) ex = bk * this.softLimit(ex * bk, this.grandRoom(st, sx, bk) - this.GRAND_WHEEL_EDGE, this.GRAND_WHEEL_SOFT);
        Object.assign(a, { x: H + ex, dy: cy + ry + Math.cos(rot) * 60 * S, rotate: rot, pose: "HANDSTAND", scale: S * (1 + 0.05 * Math.sin(u * Math.PI * 10)), beat: "cartwheel" });
      } else if (t < CL) { const u = (t - 1.1) / (CL - 1.1); Object.assign(a, arc(X1, X1, cy + 60 * S, fd, u, 40), { rotate: 0, pose: "HANDSTAND", beat: "land" }); }
      else { Object.assign(a, { x: X1, dy: fd - 44 * Math.sin(Math.PI * cl(b / 0.35)), pose: b < 0.85 ? "TADA" : "IDLE", face: fr, scale: S * (1 + 0.14 * this.osc(b, 18, 6)), rotate: bk * 0.4 * this.osc(b, 12, 5), beat: b < 0.7 ? "ta-da" : "bow" });
        if (b > 0.7) { const v = cl((b - 0.7) / 0.5); a.rotate += bk * 0.32 * Math.sin(Math.PI * v); } }
    } else { // GUARD
      const X0 = H - bk * 160;
      if (t < 0.12) crouch(t / 0.12, src);
      else if (t < 0.4) { const u = (t - 0.12) / 0.28; Object.assign(a, arc(src, X0, 10, fd, u, 120), { rotate: bk * 0.5 * Math.sin(Math.PI * u), beat: "leap" }); }
      else if (t < 0.55) { land(t - 0.4, X0, fd); a.beat = "land"; }
      else if (t < CL) { const u = (t - 0.55) / (CL - 0.55); Object.assign(a, { x: X0, dy: fd - 30 * this.ease(u) - 4 * Math.sin(t * 7), rotate: -bk * 0.08 * Math.sin(t * 6) - bk * 0.1 * u, scale: S * (1 + 0.03 * Math.sin(t * 8)), pose: u > 0.15 ? "CHANT" : "IDLE", beat: "chant" }); }
      else { const pop = -22 * this.ease(cl(b / 0.1)) * (1 - this.ease(cl((b - 0.1) / 0.4)));
        Object.assign(a, { x: X0, dy: fd - 30 + pop + 30 * this.easeOutBack(cl((b - 0.8) / 0.5), 2.2), rotate: bk * 0.18 * this.osc(b, 10, 4), scale: S * (1 + 0.12 * this.osc(b, 20, 6)), pose: b < 1.05 ? "BARRIER" : "IDLE", beat: b < 0.8 ? "seal" : "descend" }); }
    }
    // Facing (cycle 36): one mirror parity per scene so every pose keeps the adopted weapon / staff hand; the key pose
    // faces the hero, the others show their adopted direction (the warrior's wind-up coils away, the priest's release
    // is cast skyward). Shadow clones keep their own direction.
    const gf = Hop.Sprites?.grandFace?.bind(Hop.Sprites);
    if (gf) {
      const par = gf(st.type, this.GRAND_KEY_POSE[st.type]) !== fr, face = p => { const d = gf(st.type, p); return par ? (d === "left" ? "right" : "left") : d; };
      a.face = face(a.pose); for (const g of a.ghosts) if (!g.clone) g.face = face(g.pose || a.pose);
    }
    return a;
  },
  // Hero reaction in the grand scenes (display only; settles to rest before the scene ends so the flight resumes in place).
  grandHeroOff(st, sx, sy, ground) {
    const t = this.grandT(st), CL = st.climax, b = t - CL, cl = u => Math.max(0, Math.min(1, u)), bk = this.grandBack1(st, sx);
    let dx = 0, dy = 0, rot = 0, hit = false;
    if (st.type === "DASH") { if (b >= 0) { const kb = Math.max(0, Math.min(this.GRAND_KNOCK, this.grandRoom(st, sx, bk) - this.GRAND_KNOCK_EDGE)); // cycle 41: never out of view at the stage edge
      dx = bk * kb * this.ease(cl(b / 0.18)) * (1 - this.smoother(cl((b - 0.25) / 0.9))); rot = bk * Math.PI * 2 * this.ease(cl(b / 0.55)); hit = b < 0.45; } else if (t > 0.75) dx = -bk * 4 * Math.sin(t * 50); }
    else if (st.type === "STOPPER") { if (t > 0.8 && b < 0) dy = -24 * this.ease((t - 0.8) / (CL - 0.8)) + 2 * Math.sin(t * 37);
      if (b >= 0) { dy = (-24 - 60 * this.easeOutBack(cl(b / 0.35))) * (1 - this.smoother(cl((b - 0.6) / 0.6))); rot = -bk * 0.3 * this.osc(b, 10, 4); } }
    else if (st.type === "BRAKE") { for (let k = 0; k < 6; k++) { const tk = 0.18 + k * 0.15 + 0.12, dir = k % 2 ? -1 : 1; dx += dir * 12 * this.osc(t - tk, 25, 9); rot += dir * 0.14 * this.osc(t - tk, 22, 8); }
      if (b >= 0) { rot += -bk * Math.PI * 2 * this.ease(cl(b / 0.6)); dx += bk * 30 * this.osc(b, 8, 4); hit = b < 0.4; } }
    else if (st.type === "ANGLE") { if (t > 0.35 && t < 1.1) rot = bk * 0.3 * Math.sin((t - 0.35) * 9) * Math.sin(Math.PI * (t - 0.35) / 0.75);
      if (b >= 0) { rot = -bk * Math.PI * 2 * this.ease(cl(b / 0.5)); dx = bk * 24 * this.osc(b, 9, 4); dy = -30 * Math.sin(Math.PI * cl(b / 0.4)); } }
    else { if (b >= 0) { dy = (-14 * this.ease(cl(b / 0.3)) + 3 * Math.sin(b * 6)) * (1 - this.smoother(cl((b - 0.9) / 0.5))); rot = -bk * 0.12 * this.osc(b, 6, 3); } }
    rot = Math.atan2(Math.sin(rot), Math.cos(rot)); // a finished full spin rests at 0
    const env = st.after !== null ? 0 : 1 - this.smoother(cl((st.t - (st.end - 0.3)) / 0.3));
    return { dx: dx * env, dy: dy * env, rot: rot * env, hit: hit && st.after === null };
  },
  // Impact frames (2 x ~2 display frames during the hit-stop): inverted silhouettes (white on black), then black on white,
  // with focus lines. Not in the short version / reduced motion. Returns true when drawn (tests).
  // Key-pose readout (cycle 40): weight 0.. READOUT_MAX from the climax, held READOUT_HOLD s, eased out over READOUT_FADE s.
  READOUT_MAX: 0.85, READOUT_HOLD: 0.18, READOUT_FADE: 0.25,
  readoutWeight(st, reducedMotion) {
    if (!st || st.short || st.skipped || st.after !== null || reducedMotion) return 0;
    const c = Hop.CONFIG, b = st.grand ? this.grandT(st) - st.climax : st.t - (st.type === "BOOST" ? c.comboWitchTimes.blast : c.comboFighterTimes.upper);
    if (b < 0) return 0;
    return this.READOUT_MAX * (1 - this.smoother(Math.max(0, Math.min(1, (b - this.READOUT_HOLD) / this.READOUT_FADE))));
  },
  readoutDraw(ctx, st, sx, sy, ground, w) {
    if (st.grand) { const A = this.grandActor(st, sx, sy, ground); if (A.alpha > 0.01) this.grandCastBlend(ctx, st.type, st, A, sx, sy, ground, w * A.alpha); return; }
    const A = this.comboActors(st);
    if (A.witch && (A.witch.alpha ?? 1) > 0.05) this.comboCastBlend(ctx, "BOOST", "witch", st, A.witch, sx, ground, w);
    if (A.fighter && A.fighter.beat !== "hidden" && (A.fighter.alpha ?? 1) > 0.05) this.comboCastBlend(ctx, "BOUNCE", "fighter", st, A.fighter, sx, ground, w);
  },
  sakugaImpactAge(st) {
    if (!st || st.short || st.after !== null || st.skipped) return null;
    const c = Hop.CONFIG, T = st.grand ? st.climax : st.type === "BOOST" ? c.comboWitchTimes.blast : c.comboFighterTimes.upper;
    const raw = st.grand ? st.t : st.t, a = raw - T; return a >= 0 && a < 0.07 ? a : null;
  },
  sakugaImpact(ctx, st, sx, sy, ground, heroOff, reducedMotion) {
    const a = this.sakugaImpactAge(st); if (a === null || reducedMotion) return false;
    const c = Hop.CONFIG, inv = a < 0.035, hx = sx(st.heroWX) + (heroOff?.dx || 0), hy = sy(st.heroY) + (heroOff?.dy || 0);
    ctx.save(); ctx.fillStyle = inv ? "rgba(8,6,16,0.9)" : "rgba(255,255,250,0.92)"; ctx.fillRect(-2000, -2000, c.width + 4000, c.height + 4000);
    ctx.strokeStyle = inv ? "rgba(255,255,255,0.85)" : "rgba(20,10,30,0.8)";
    for (let i = 0; i < 28; i++) { const an = i * Math.PI * 2 / 28 + this.lcRand(i) * 0.15, r0 = 120 + 60 * this.lcRand(i + 40); ctx.lineWidth = 2 + 4 * this.lcRand(i + 80);
      ctx.beginPath(); ctx.moveTo(hx + Math.cos(an) * r0, hy - 40 + Math.sin(an) * r0); ctx.lineTo(hx + Math.cos(an) * 1400, hy - 40 + Math.sin(an) * 1400); ctx.stroke(); }
    ctx.filter = inv ? "brightness(0) invert(1)" : "brightness(0)";
    const actors = st.grand ? [[st.type, this.grandActor(st, sx, sy, ground)]] : Object.entries({ BOOST: this.comboActors(st).witch, BOUNCE: this.comboActors(st).fighter }).filter(e => e[1] && e[1].beat !== "hidden");
    for (const [id, p] of actors) if ((p.alpha ?? 1) > 0.05) this.comboCast(ctx, id, { ...p, alpha: 1 }, sx, ground, 1);
    ctx.save(); ctx.translate(hx, hy); if (heroOff?.rot) ctx.rotate(heroOff.rot);
    if (!Hop.Sprites?.drawHeroHit?.(ctx, 0, c.playerRadius)) this.circle(ctx, 0, c.playerRadius - 45, 34, inv ? "#ffffff" : "#000000");
    ctx.restore(); ctx.filter = "none"; ctx.restore();
    return true;
  },
  // Combo scenes (mage / monk): display-time sakuga layer on top of the pure comboActors placements: lean into the
  // motion (follow-through), a uniform overshoot pulse on every pose change. Teleports (rush) do not lean.
  comboSakuga(st, key, a) {
    if (!a || st.short || st.after !== null || st.skipped) return a;
    const p = this.comboActors({ ...st, t: st.t - 0.05 })[key]; if (!p) return a;
    const dxp = a.x - p.x, vx = Math.abs(dxp) > 120 ? 0 : dxp / 0.05, vy = Math.abs((a.dy || 0) - (p.dy || 0)) > 160 ? 0 : ((a.dy || 0) - (p.dy || 0)) / 0.05;
    const lean = Math.max(-0.2, Math.min(0.2, vx / 3200)) + Math.max(-0.08, Math.min(0.08, -vy / 9000)) * Math.sign(vx || 1);
    let age = null; for (let k = 1; k <= 18; k++) { const q = this.comboActors({ ...st, t: st.t - k / 60 })[key]; if (!q) break; if (q.pose !== a.pose || q.face !== a.face) { age = (k - 0.5) / 60; break; } }
    const pulse = age === null ? 0 : 0.07 * Math.exp(-age * 12) * Math.cos(age * 24);
    return { ...a, rotate: (a.rotate || 0) + lean, scale: (a.scale || 1) * (1 + pulse) };
  },
  // Match the actual combo pose, its animation pulse, facing and rotation. Optional images may
  // be missing or not decoded; preserve each effect's prior Canvas origin in that case.
  comboWitchTip(st, actor, sx, ground, fallback, reducedMotion = false) {
    try {
      const a = this.comboSakuga(st, "witch", actor), S = Hop.Sprites, layer = S?.comboLayer?.("BOOST", a.pose);
      if (!layer || layer.name !== a.pose || !layer.asset?.image?.complete || !layer.asset.image.naturalWidth) return fallback;
      const p = S.castPoint("BOOST", sx(a.x), ground + (a.dy || 0), a.pose, a.scale || 1, { face: a.face, rotate: a.rotate });
      if (!Number.isFinite(p?.x) || !Number.isFinite(p?.y)) return fallback;
      // During the BOOST CAST -> USED visual fade, move the magic origin along the same
      // smooth timing curve. The outgoing point is sampled immediately before the change,
      // preserving its exact pre-transition transform rather than jumping with the pulse.
      const change = Hop.CONFIG.comboWitchTimes.liftEnd - 0.05, age = st.t - change;
      if (st.type !== "BOOST" || st.short || st.skipped || st.after !== null || reducedMotion || a.pose !== "USED" || age < 0 || age >= this.POSE_FADE) return p;
      const prevSt = { ...st, t: change - 1e-7 }, prev = this.comboActors(prevSt).witch;
      if (!prev || prev.pose !== "CAST" || prev.face !== actor.face || Math.abs(prev.x - actor.x) > 40) return p;
      const old = this.comboSakuga(prevSt, "witch", prev), oldLayer = S.comboLayer("BOOST", old.pose);
      if (!oldLayer || oldLayer.name !== old.pose || !oldLayer.asset?.image?.complete || !oldLayer.asset.image.naturalWidth) return p;
      const q = S.castPoint("BOOST", sx(old.x), ground + (old.dy || 0), old.pose, old.scale || 1, { face: old.face, rotate: old.rotate });
      if (!Number.isFinite(q?.x) || !Number.isFinite(q?.y)) return p;
      const u = age / this.POSE_FADE, k = u * u * (3 - 2 * u);
      return { x: q.x + (p.x - q.x) * k, y: q.y + (p.y - q.y) * k };
    } catch (_) { return fallback; }
  },
  comboHeroRot(st) {
    if (!st || st.short || st.after !== null || st.skipped) return 0;
    const c = Hop.CONFIG, t = st.t, cl = u => Math.max(0, Math.min(1, u)); let r = 0;
    if (st.type === "BOOST") { const W = c.comboWitchTimes; if (t >= W.dash && t < W.rushEnd) { const step = (W.rushEnd - W.dash) / c.comboWitchHits, k = Math.floor((t - W.dash) / step), u = (t - W.dash - k * step); r = (k % 2 ? 1 : -1) * 0.16 * this.osc(u + 0.02, 30, 10) * 3; }
      else if (t >= W.rushEnd) r = -0.5 * this.ease(cl((t - W.rushEnd) / 0.3)) * (1 - this.smoother(cl((t - W.blast) / 0.5))) + 0.1 * this.osc(t - W.blast, 12, 5); }
    else { const F = c.comboFighterTimes, u = t - F.upper - F.hitstop; if (u >= 0) r = Math.PI * 2 * this.ease(cl(u / 0.55)); }
    r = Math.atan2(Math.sin(r), Math.cos(r));
    const end = st.end; return r * (1 - this.smoother(cl((t - (end - 0.25)) / 0.25)));
  },
  grandRand(i, k = 0) { return this.lcRand(i * 7.31 + k * 13.7 + 1.9); },
  // ---- Grand-scene poses (2026-10-18 cycle 36, display only) ----
  // Pose in-between for the grand scenes: for POSE_FADE s after the pose changes the previous still fades out over the
  // new one at the same placement, plus a 2-frame white smear silhouette of the new pose (anime smear frame). Same
  // uniform scale; nothing in the short version / reduced motion / after a skip.
  grandPoseChange(st, A, sx, sy, ground) {
    if (st.short || st.after !== null || st.skipped) return null;
    const step = 1 / 120;
    for (let back = step; back <= this.POSE_FADE + 1e-9; back += step) {
      const p = this.grandActor({ ...st, t: st.t - back }, sx, sy, ground);
      if (p.pose !== A.pose) {
        if (Math.abs(p.x - A.x) > 60 || Math.abs((p.dy || 0) - (A.dy || 0)) > 60) return null;
        const age = this.poseTransitionAge(back, step, distance => this.grandActor({ ...st, t: st.t - distance }, sx, sy, ground).pose === A.pose);
        return { back: age, pose: p.pose, face: p.face };
      }
    }
    return null;
  },
  grandCastBlend(ctx, id, st, A, sx, sy, ground, alpha, reducedMotion = false, warriorGlowGate = null) {
    const drawn = this.comboCast(ctx, id, A, sx, ground, alpha);
    if (id === "DASH" && (A.pose === "WINDUP" || A.pose === "THRUST") && drawn === false && warriorGlowGate) warriorGlowGate.allowed = false;
    if (reducedMotion) return null;
    const ch = this.grandPoseChange(st, A, sx, sy, ground); if (!ch) return null;
    // The priest's IDLE -> PRAY silhouettes overlap around the face. Fade only that
    // prior pose a little sooner, retaining the same continuous entrance and placement.
    const duration = id === "STOPPER" && ch.pose === "IDLE" && A.pose === "PRAY" ? 0.07 : this.POSE_FADE;
    const u = Math.max(0, Math.min(1, ch.back / duration)), k = u * u * (3 - 2 * u);
    // The warrior's wind-up and thrust have very different silhouettes; a faint prior pose
    // suggests motion without doubling her face and sword. Other characters are unchanged.
    const previousOpacity = id === "DASH" ? 0.22 : 0.85;
    const oldDrawn = this.comboCast(ctx, id, { ...A, pose: ch.pose, face: ch.face }, sx, ground, alpha * (1 - k) * previousOpacity);
    if (id === "DASH" && ch.pose === "WINDUP" && oldDrawn === false && warriorGlowGate) warriorGlowGate.allowed = false;
    if (ch.back < 0.05) { ctx.save(); ctx.filter = "brightness(0) invert(1)"; this.comboCast(ctx, id, A, sx, ground, alpha * 0.6 * (1 - ch.back / 0.05)); ctx.filter = "none"; ctx.restore(); }
    return ch;
  },
  // Screen point of the drawn pose's hotspot (sword / dagger tip, staff orb, cane top); a body estimate before the
  // pose sprites are loaded so the effects still play.
  grandTip(st, A, sx, ground, warriorGlowGate = null) {
    const x = sx(A.x), feet = ground + (A.dy || 0);
    let p = null;
    try { p = Hop.Sprites?.castPoint?.(st.type, x, feet, A.pose, A.scale, { face: A.face, rotate: A.rotate }); } catch (_) { /* The existing body estimate is the fallback. */ }
    if (Number.isFinite(p?.x) && Number.isFinite(p?.y)) return p;
    if (warriorGlowGate && st.type === "DASH" && (A.pose === "WINDUP" || A.pose === "THRUST")) warriorGlowGate.allowed = false;
    const s = A.scale || 1, dx = (A.face === "right" ? 1 : -1) * 45 * s, dy = -100 * s, r = A.rotate || 0;
    return { x: x + dx * Math.cos(r) - dy * Math.sin(r), y: feet + dx * Math.sin(r) + dy * Math.cos(r) };
  },
  warriorGlowAssetsReady(windup, thrust) {
    try { return [windup, thrust].every(a => !!a?.ready && !!a.image?.complete && a.image.naturalWidth > 0 && a.image.naturalHeight > 0 && !!a.data); }
    catch (_) { return false; }
  },
  // Two lights stay attached to their respective sword tips while the poses crossfade.
  // This is presentation only; failed optional lookups latch the scene to the old effect.
  warriorGlowTransition(st, A, sx, sy, ground, gate) {
    if (!gate?.allowed || st.type !== "DASH" || st.short || st.skipped || st.after !== null) return null;
    const smooth = u => { u = Math.max(0, Math.min(1, u)); return u * u * (3 - 2 * u); }, t = this.grandT(st);
    if (A.pose === "WINDUP" && t >= 0.67 && t < 0.75) return { current: 1 - 0.78 * smooth((t - 0.67) / 0.08) };
    if (A.pose !== "THRUST" || t >= 0.85) return null;
    try {
      const ch = this.grandPoseChange(st, A, sx, sy, ground);
      if (!ch || ch.pose !== "WINDUP") return null;
      const p = Hop.Sprites?.castPoint?.("DASH", sx(A.x), ground + (A.dy || 0), ch.pose, A.scale, { face: ch.face, rotate: A.rotate });
      if (!Number.isFinite(p?.x) || !Number.isFinite(p?.y)) { gate.allowed = false; return null; }
      const k = smooth(ch.back / this.POSE_FADE);
      return { current: k, previous: 0.22 * (1 - k), oldTip: p };
    } catch (_) { gate.allowed = false; return null; }
  },
  // GUARD magic circle strokes (origin = circle centre, strokeStyle set by the caller): 2 rings, hexagram, 12 runes.
  guardCirclePaths(ctx, R, draw, t) {
    const cl = u => Math.max(0, Math.min(1, u));
    ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(0, 0, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * draw); ctx.stroke();
    ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, R * 0.8, Math.PI / 2, Math.PI / 2 - Math.PI * 2 * draw, true); ctx.stroke();
    ctx.rotate(t * 0.9);
    for (let tri = 0; tri < 2; tri++) { const u = cl(draw * 2 - tri * 0.6); if (u <= 0) continue; ctx.beginPath();
      for (let i = 0; i <= 3 * u; i++) { const an = tri * Math.PI / 3 + i * Math.PI * 2 / 3 - Math.PI / 2; const px = Math.cos(an) * R * 0.8, py = Math.sin(an) * R * 0.8; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
    ctx.rotate(-t * 1.8); ctx.lineWidth = 2;
    for (let i = 0; i < 12; i++) { if (i / 12 > draw) break; const an = i * Math.PI / 6, rx = Math.cos(an) * R * 0.9, ry = Math.sin(an) * R * 0.9;
      ctx.save(); ctx.translate(rx, ry); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(-5, -6); ctx.lineTo(5, -6); ctx.moveTo(0, -6); ctx.lineTo(0, 6); ctx.moveTo(-4, 3); ctx.lineTo(4, 3); ctx.stroke(); ctx.restore(); }
  },
  // GUARD magic-circle glow at reduced resolution (cycle 52, display only). The old per-stroke shadowBlur 16 blurred
  // the full-resolution circle area every frame (~10 ms/frame at 4x CPU on a phone viewport). Here the strokes are
  // drawn at 1/GUARD_GLOW_DOWN scale into a small cached canvas, blurred there by an equivalent shadow (blur / DOWN,
  // drawn through a shadow offset so the shadow lands apart from the source copy), and that glow is upscaled under the crisp strokes, which
  // the caller then draws at full resolution without a shadow. The glow is smooth, so upsampling changes it only
  // slightly. Returns false (caller keeps the old shadowed strokes) without a canvas / getTransform, or under a filter
  // or a non source-over blend.
  GUARD_GLOW_DOWN: 3,
  GUARD_GLOW_EVERY: 3,
  guardCircleGlow(ctx, x, y, R, draw, t, color, alpha) {
    const m = ctx.getTransform?.(), f = ctx.filter, doc = typeof document !== "undefined" ? document : null;
    if (!m || (typeof f === "string" && f !== "none") || (ctx.globalCompositeOperation || "source-over") !== "source-over") return false;
    let L = this.guardGlowLayer;
    if (!L) {
      try { const a = doc?.createElement?.("canvas"), b = doc?.createElement?.("canvas"), ca = a?.getContext?.("2d"), cb = b?.getContext?.("2d");
        if (!ca || !cb) return false; L = this.guardGlowLayer = { a, b, ca, cb }; }
      catch (_) { return false; } // Keep the existing shadowed-stroke fallback.
    }
    if (!(alpha > 0)) return true;
    const D = this.GUARD_GLOW_DOWN, blur = 16, k = Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d));
    const cx = m.a * x + m.c * y + m.e, cy = m.b * x + m.d * y + m.f;
    // Cycle 59 (display only): the blurred layer is rebuilt only every GUARD_GLOW_EVERY-th frame (or when the camera
    // zoom drifts > 4% / the circle outgrows the layer). In between, the last layer is reused, re-centred on the
    // circle and scaled by the zoom ratio; the glow under the crisp strokes lags the rotation by at most one frame.
    L.n = (L.n || 0) + 1; const rot = (m.a / k).toFixed(3) + ":" + (m.b / k).toFixed(3) + ":" + (m.c / k).toFixed(3) + ":" + (m.d / k).toFixed(3);
    const ns = Math.ceil(((Math.ceil(R / 8) * 8 + 6) * k + 1.5 * blur + 4) / D) * 2;
    const reuse = L.bk > 0 && (L.n - L.bn) < this.GUARD_GLOW_EVERY && Math.abs(k / L.bk - 1) < 0.04 && ns <= L.bns && L.bm === rot;
    if (!reuse) {
      const r = ns * D / 2, ox = Math.floor(cx) - r, oy = Math.floor(cy) - r;
      const wb = 2 * ns + 8; // glow canvas: shadow lands in [0, ns), the source copy (discarded) at [ns + 8, wb)
      if (L.a.width < ns || L.a.height < ns) { L.a.width = Math.max(L.a.width, ns); L.a.height = Math.max(L.a.height, ns); }
      if (L.b.width < wb || L.b.height < ns) { L.b.width = Math.max(L.b.width, wb); L.b.height = Math.max(L.b.height, ns); }
      const { ca, cb } = L;
      ca.setTransform(1, 0, 0, 1, 0, 0); ca.clearRect(0, 0, ns, ns); ca.globalAlpha = 1;
      ca.lineCap = ctx.lineCap; ca.lineJoin = ctx.lineJoin; ca.miterLimit = ctx.miterLimit;
      ca.setTransform(m.a / D, m.b / D, m.c / D, m.d / D, (m.e - ox) / D, (m.f - oy) / D); ca.translate(x, y); ca.strokeStyle = color;
      this.guardCirclePaths(ca, R, draw, t);
      cb.setTransform(1, 0, 0, 1, 0, 0); cb.clearRect(0, 0, wb, ns); cb.globalAlpha = 1;
      cb.shadowColor = color; cb.shadowBlur = blur / D; cb.shadowOffsetX = -(ns + 8); cb.shadowOffsetY = 0;
      cb.drawImage(L.a, 0, 0, ns, ns, ns + 8, 0, ns, ns); cb.shadowColor = "rgba(0,0,0,0)"; cb.shadowBlur = 0; cb.shadowOffsetX = 0;
      L.bn = L.n; L.bk = k; L.bns = ns; L.bm = rot; L.fx = cx - ox; L.fy = cy - oy; L.bR = R * k;
    }
    const bns = L.bns, sc = k / L.bk, fx = L.fx, fy = L.fy;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha; ctx.imageSmoothingEnabled = true;
    // Cycle 58 (display only): blit a band around the ring instead of the full square. Coverage (not source size)
    // dominated cost; corners + empty centre are skipped. Hole keeps the outer rings (0.8R / R) and most of the
    // hexagram glow; imageSmoothing stays on (no nearest banding). Band geometry is in layer pixels (U), mapped to the
    // screen as cx + (U - fx) * sc.
    const S = bns * D, r = S / 2, rin = Math.max(0, 0.55 * L.bR - 1.5 * blur), rout = r, step = 12 * D;
    const blit = (x0, x1, y0, y1) => { const dw = x1 - x0; if (dw > 0) ctx.drawImage(L.b, x0 / D, y0 / D, dw / D, (y1 - y0) / D, cx + (x0 - fx) * sc, cy + (y0 - fy) * sc, dw * sc, (y1 - y0) * sc); };
    for (let dy = 0; dy < S; dy += step) {
      const y0 = dy, y1 = Math.min(S, dy + step), ym = 0.5 * (y0 + y1) - r, ay = Math.abs(ym);
      if (ay >= rout) continue;
      const xOut = Math.sqrt(rout * rout - ym * ym);
      if (ay >= rin) blit(Math.max(0, Math.floor(r - xOut)), Math.min(S, Math.ceil(r + xOut)), y0, y1);
      else { const xIn = Math.sqrt(rin * rin - ym * ym);
        blit(Math.max(0, Math.floor(r - xOut)), Math.min(S, Math.ceil(r - xIn)), y0, y1);
        blit(Math.max(0, Math.floor(r + xIn)), Math.min(S, Math.ceil(r + xOut)), y0, y1); }
    }
    ctx.restore();
    return true;
  },
  // GUARD barrier dome, cached (cycle 60, display only). After its 0.3 s growth the dome only breathes by +-3%, but its
  // radial-gradient fill, circle clip and ~60 antialiased hex strokes were re-rasterized every frame (~5 ms/frame at 4x
  // CPU on a phone viewport). The fill + clipped lattice are drawn once at the largest radius (GUARD_DOME_R0) into a
  // device-pixel layer (rebuilt only when the camera zoom drifts > 4% or rotates) and blitted, scaled by zoom ratio x
  // R / R0 (<= 3%), row by row over the disc only. The white rim stays a live stroke. Returns false (caller draws live)
  // without a canvas / getTransform, or under a filter or a non source-over blend.
  GUARD_DOME_MIN: 100,
  GUARD_DOME_R0: 108 * 1.03,
  guardDomeCached(ctx, x, y, R, alpha) {
    const m = ctx.getTransform?.(), f = ctx.filter, doc = typeof document !== "undefined" ? document : null;
    if (!m || (typeof f === "string" && f !== "none") || (ctx.globalCompositeOperation || "source-over") !== "source-over") return false;
    let L = this.guardDomeLayer;
    if (!L) {
      try { const a = doc?.createElement?.("canvas"), ca = a?.getContext?.("2d"); if (!ca) return false; L = this.guardDomeLayer = { a, ca }; }
      catch (_) { return false; } // Keep the existing live barrier fallback.
    }
    const k = Math.max(Math.hypot(m.a, m.b), Math.hypot(m.c, m.d)); if (!(k > 0)) return false;
    if (!(alpha > 0)) return true;
    const R0 = this.GUARD_DOME_R0, rot = (m.a / k).toFixed(3) + ":" + (m.b / k).toFixed(3) + ":" + (m.c / k).toFixed(3) + ":" + (m.d / k).toFixed(3);
    if (!(L.k > 0) || Math.abs(k / L.k - 1) >= 0.04 || L.rot !== rot) {
      const n = Math.ceil(2 * (R0 + 2) * k) + 2, c0 = n / 2, ca = L.ca;
      if (L.a.width < n || L.a.height < n) { L.a.width = Math.max(L.a.width, n); L.a.height = Math.max(L.a.height, n); }
      ca.setTransform(1, 0, 0, 1, 0, 0); ca.clearRect(0, 0, L.a.width, L.a.height); ca.globalAlpha = 1;
      ca.lineCap = ctx.lineCap; ca.lineJoin = ctx.lineJoin; ca.miterLimit = ctx.miterLimit;
      ca.save(); ca.setTransform(m.a, m.b, m.c, m.d, c0, c0); ca.beginPath(); ca.arc(0, 0, R0, 0, Math.PI * 2);
      const gr = ca.createRadialGradient(0, 0, R0 * 0.2, 0, 0, R0); gr.addColorStop(0, "rgba(120,230,255,0.08)"); gr.addColorStop(1, "rgba(120,230,255,0.45)"); ca.fillStyle = gr; ca.fill();
      ca.clip(); ca.strokeStyle = "rgba(220,250,255,0.85)"; ca.lineWidth = 2; ca.beginPath(); this.guardLatticePath(ca, 0, 0, R0); ca.stroke(); ca.restore();
      L.k = k; L.rot = rot; L.n = n; L.c0 = c0; L.builds = (L.builds || 0) + 1;
    }
    const sc = (k / L.k) * (R / R0), cx = m.a * x + m.c * y + m.e, cy = m.b * x + m.d * y + m.f, c0 = L.c0, rr = Math.min(c0, (R0 + 1) * L.k), step = 24;
    ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = alpha; ctx.imageSmoothingEnabled = true;
    for (let y0 = Math.max(0, Math.floor(c0 - rr)); y0 < Math.min(L.n, c0 + rr); y0 += step) { // rows over the disc only
      const y1 = Math.min(L.n, y0 + step), ym = Math.min(Math.abs(y0 - c0), Math.abs(y1 - c0)), hw = y0 <= c0 && y1 >= c0 ? rr : Math.sqrt(Math.max(0, rr * rr - ym * ym));
      const x0 = Math.max(0, Math.floor(c0 - hw)), x1 = Math.min(L.n, Math.ceil(c0 + hw)); if (x1 <= x0) continue;
      ctx.drawImage(L.a, x0, y0, x1 - x0, y1 - y0, cx + (x0 - c0) * sc, cy + (y0 - c0) * sc, (x1 - x0) * sc, (y1 - y0) * sc); }
    ctx.restore();
    return true;
  },
  // GUARD barrier-dome hex lattice path (centre x, y; hexes wholly outside radius R + 22 are skipped, cycle 57).
  guardLatticePath(ctx, x, y, R) {
    for (let gx = -4; gx <= 4; gx++) for (let gy = -4; gy <= 4; gy++) { const cx = x + gx * 36 + (gy % 2 ? 18 : 0), cy = y + gy * 31; if (Math.hypot(cx - x, cy - y) > R + 22) continue;
      for (let i = 0; i <= 6; i++) { const an = i * Math.PI / 3 + Math.PI / 6; const px = cx + Math.cos(an) * 20, py = cy + Math.sin(an) * 20; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } }
  },
  // Additive radial glow (col = "r,g,b").
  grandGlow(ctx, x, y, r, col, a) {
    if (!(r > 1) || !(a > 0.01)) return;
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = Math.min(1, a);
    const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(255,255,255,0.85)"); g.addColorStop(0.2, `rgba(${col},0.7)`); g.addColorStop(1, `rgba(${col},0)`);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.restore();
  },
  // Hotspot trail (sword / dagger / cane swing): the tip positions over the last n * dt s while the actor holds one of
  // `poses`, drawn as a tapered additive ribbon with a white core. cols: one colour or a list (rainbow).
  grandTrail(ctx, st, sx, sy, ground, poses, n, dt, cols, width, a) {
    const pts = [];
    for (let k = 0; k < n; k++) { const p = this.grandActor({ ...st, t: st.t - k * dt }, sx, sy, ground); if (!poses.includes(p.pose) || p.alpha < 0.05) break; pts.push(this.grandTip(st, p, sx, ground)); }
    if (pts.length < 2 || !(a > 0.01)) return pts.length;
    ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
    for (const core of [false, true]) for (let k = pts.length - 1; k > 0; k--) {
      const u = k / pts.length; ctx.globalAlpha = a * (1 - u) * (core ? 0.9 : 0.75);
      ctx.strokeStyle = core ? "#ffffff" : Array.isArray(cols) ? cols[k % cols.length] : cols; ctx.lineWidth = (core ? 0.35 : 1) * width * (1 - u * 0.8) + 1;
      ctx.beginPath(); ctx.moveTo(pts[k].x, pts[k].y); ctx.lineTo(pts[k - 1].x, pts[k - 1].y); ctx.stroke();
    }
    ctx.restore(); return pts.length;
  },
  // Light / particle effects that follow each adopted pose (the art carries none). Drawn over the actor, behind the hero.
  grandPoseFx(ctx, st, A, sx, sy, ground, fade, back = false, reducedMotion = false, warriorGlowGate = null) { // back: the part drawn behind the actor (rays, pillars, decals)
    if (!(A.alpha > 0.05) || !(fade > 0.01)) return;
    const t = this.grandT(st), b = t - st.climax, cl = u => Math.max(0, Math.min(1, u)), tip = this.grandTip(st, A, sx, ground, warriorGlowGate?.allowed ? warriorGlowGate : null), ax = sx(A.x), afeet = ground + (A.dy || 0);
    const swordLight = !back && !reducedMotion ? this.warriorGlowTransition(st, A, sx, sy, ground, warriorGlowGate) : null;
    const dir = A.face === "right" ? 1 : -1, S = A.scale || 1, R = (i, k) => this.grandRand(i, k);
    ctx.save();
    if (st.type === "DASH") {
      if (A.pose === "WINDUP") { const u = cl((t - 0.5) / 0.25); // power gathering at the sword tip
      if (!back) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
        // The twelve old-pose rays reach zero as the pose changes, using the same
        // asset/scene gate as the sword lights. Geometry and timing stay unchanged.
        const rayFade = swordLight ? cl((swordLight.current - 0.22) / 0.78) : 1;
        for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6 + t * 2.5, r0 = 30 + 150 * (1 - ((t * 3 + R(i, 20)) % 1));
          ctx.globalAlpha = fade * 0.8 * u * rayFade; ctx.strokeStyle = i % 2 ? "#ffd27a" : "#ff6a2a"; ctx.lineWidth = 3;
          ctx.beginPath(); ctx.moveTo(tip.x + Math.cos(an) * r0, tip.y + Math.sin(an) * r0); ctx.lineTo(tip.x + Math.cos(an) * r0 * 0.55, tip.y + Math.sin(an) * r0 * 0.55); ctx.stroke(); }
        ctx.restore();
        this.grandGlow(ctx, tip.x, tip.y, 26 + 46 * u + 6 * Math.sin(t * 40), "255,140,50", fade * (0.5 + 0.5 * u) * (swordLight?.current ?? 1));
        ctx.globalAlpha = fade * u * (swordLight?.current ?? 1); this.spark(ctx, tip.x, tip.y, 14 + 22 * u, "#fff6d8", t * 9); }
      if (back) { ctx.globalAlpha = fade * 0.7 * u; ctx.strokeStyle = "#ff8a3a"; ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(ax, afeet, 40 + 40 * u, 10 + 6 * u, 0, 0, Math.PI * 2); ctx.stroke(); }
      } else if (A.pose === "THRUST") { // blazing thrust: tip comet trail, wind rings, flame glow
      const a = fade * (b < 0 ? 1 : 1 - cl((b - 0.35) / 0.35));
      if (!back) { this.grandTrail(ctx, st, sx, sy, ground, ["THRUST"], 12, 0.014, ["#ff5a20", "#ff9a40", "#ffd060"], 30, a);
        this.grandGlow(ctx, tip.x, tip.y, 55 + 10 * Math.sin(t * 50), "255,170,70", a * (swordLight?.current ?? 1));
        ctx.globalAlpha = a * (swordLight?.current ?? 1); this.spark(ctx, tip.x, tip.y, 26 + 8 * Math.sin(t * 30), "#ffffff", t * 12);
        ctx.strokeStyle = "rgba(255,240,210,0.9)"; ctx.lineWidth = 3;
        for (let k = 0; k < 3; k++) { const ph = (t * 6 + k / 3) % 1; ctx.globalAlpha = a * (1 - ph) * 0.8; ctx.beginPath(); ctx.ellipse(ax - dir * (20 + 120 * ph), afeet - 62 * S, 10 + 8 * ph, 44 + 24 * ph, 0, 0, Math.PI * 2); ctx.stroke(); }
        if (swordLight?.oldTip) {
          // Continue the previous glow and star with their actual wind-up size, colour and
          // rotation, then fade them out while the new sword light fades in.
          const oldAlpha = fade * swordLight.previous, q = swordLight.oldTip;
          this.grandGlow(ctx, q.x, q.y, 72 + 6 * Math.sin(t * 40), "255,140,50", oldAlpha);
          ctx.save(); ctx.globalAlpha = oldAlpha; this.spark(ctx, q.x, q.y, 36, "#fff6d8", t * 9); ctx.restore();
        } }
      if (back) { this.grandGlow(ctx, ax, afeet - 60 * S, 90, "255,90,30", a * 0.45); }
      } else if (A.pose === "FINISH") { const v = cl((b - 0.72) / 0.2), e = 1 - cl((b - 1.6) / 0.6), a = fade * v * e; // sword raised: light pillar + star glint
      if (back) { const w = 16 * (1 + 0.25 * Math.sin(t * 34)) * (0.4 + 0.6 * v);
        ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = a * 0.85;
        const g = ctx.createLinearGradient(tip.x - w * 2, 0, tip.x + w * 2, 0); g.addColorStop(0, "rgba(255,150,60,0)"); g.addColorStop(0.5, "rgba(255,245,220,0.95)"); g.addColorStop(1, "rgba(255,150,60,0)");
        ctx.fillStyle = g; ctx.fillRect(tip.x - w * 2, -1200, w * 4, tip.y + 1200); ctx.restore(); }
      if (!back) { this.grandGlow(ctx, tip.x, tip.y, 60 + 30 * v, "255,200,120", a);
        ctx.globalAlpha = a; this.spark(ctx, tip.x, tip.y, 34 + 14 * Math.sin(t * 9), "#ffffff", t * 2); this.spark(ctx, tip.x, tip.y, 20, "#ffd27a", -t * 3 + 0.4); }
      if (back) { for (let i = 0; i < 16; i++) { const life = (t * 1.1 + R(i, 21)) % 1; ctx.globalAlpha = a * (1 - life); this.circle(ctx, ax + (R(i, 22) - 0.5) * 140, afeet - life * 220, 2 + 3 * R(i, 23), i % 3 ? "#ff9a40" : "#fff2c0"); }
        ctx.globalAlpha = a * 0.8; ctx.strokeStyle = "#ff7a30"; ctx.lineWidth = 5; ctx.beginPath(); ctx.ellipse(ax, afeet, 60 + 20 * v, 13, 0, 0, Math.PI * 2); ctx.stroke(); }
      }
    } else if (st.type === "STOPPER") {
      if (A.pose === "PRAY") { const u = cl((t - 0.5) / 0.35); // prayer: god rays, holy sigil, rising motes, glowing staff
      if (back) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.translate(ax, afeet - 70 * S); ctx.rotate(t * 0.5);
        for (let i = 0; i < 10; i++) { ctx.rotate(Math.PI / 5); ctx.globalAlpha = fade * 0.22 * u; ctx.fillStyle = "#fff4c0"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(220, -16); ctx.lineTo(220, 16); ctx.closePath(); ctx.fill(); }
        ctx.restore();
        ctx.save(); ctx.globalAlpha = fade * 0.85 * u; ctx.strokeStyle = "#ffe98a"; ctx.lineWidth = 3; ctx.shadowColor = "#fff3b0"; ctx.shadowBlur = 12;
        ctx.beginPath(); ctx.ellipse(ax, afeet, 74, 17, 0, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.ellipse(ax, afeet, 52, 12, 0, 0, Math.PI * 2); ctx.stroke();
        for (let i = 0; i < 8; i++) { const an = t * 1.6 + i * Math.PI / 4; this.circle(ctx, ax + Math.cos(an) * 63, afeet + Math.sin(an) * 14.5, 3, "#fffbe6"); }
        ctx.beginPath(); ctx.moveTo(ax - 24, afeet); ctx.lineTo(ax + 24, afeet); ctx.moveTo(ax, afeet - 6); ctx.lineTo(ax, afeet + 6); ctx.stroke(); ctx.restore(); }
      if (!back) { for (let i = 0; i < 18; i++) { const life = (t * 0.9 + R(i, 24)) % 1; ctx.globalAlpha = fade * u * (1 - life); this.spark(ctx, ax + (R(i, 25) - 0.5) * 150 + Math.sin(t * 3 + i) * 8, afeet - 10 - life * 230, 4 + 4 * R(i, 26), "#fffbe6", t * 2 + i); }
        // Use the same scene-time ramp in every display mode, avoiding a flash when
        // reduced motion is toggled during an already-running full scene.
        this.grandGlow(ctx, tip.x, tip.y, 30 + 8 * Math.sin(t * 12) + 20 * u, "255,236,150", fade * (0.4 + 0.6 * u) * u); }
      } else if (A.pose === "RELEASE") { const a = fade * (1 - cl((b - 0.6) / 0.25)), v = this.ease(cl(b / 0.15)); // release: beam from the staff, rotating rays, burst rings
      if (back) { ctx.save(); ctx.globalCompositeOperation = "lighter"; const w = 26 * (1 + 0.2 * Math.sin(t * 40));
        const g = ctx.createLinearGradient(tip.x - w * 2, 0, tip.x + w * 2, 0); g.addColorStop(0, "rgba(255,230,140,0)"); g.addColorStop(0.5, "rgba(255,255,245,1)"); g.addColorStop(1, "rgba(255,230,140,0)");
        ctx.globalAlpha = a * 0.9; ctx.fillStyle = g; ctx.fillRect(tip.x - w * 2, -1200, w * 4, (tip.y + 1200) * v);
        ctx.translate(tip.x, tip.y); ctx.rotate(t * 1.5);
        for (let i = 0; i < 12; i++) { ctx.rotate(Math.PI / 6); ctx.globalAlpha = a * 0.3; ctx.fillStyle = i % 2 ? "#fff3b0" : "#ffffff"; ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(180 * v, -9); ctx.lineTo(180 * v, 9); ctx.closePath(); ctx.fill(); }
        ctx.restore(); }
      if (!back) { for (let k = 0; k < 3; k++) { const u = cl((b - k * 0.1) / 0.45); if (u <= 0 || u >= 1) continue; ctx.globalAlpha = a * (1 - u); ctx.strokeStyle = k % 2 ? "#ffffff" : "#ffe98a"; ctx.lineWidth = 8 * (1 - u) + 1; ctx.beginPath(); ctx.arc(tip.x, tip.y, 20 + 170 * this.ease(u), 0, Math.PI * 2); ctx.stroke(); }
        this.grandGlow(ctx, tip.x, tip.y, 44 + 10 * Math.sin(t * 20), "255,240,170", a * 0.8);
        ctx.globalAlpha = a; this.spark(ctx, tip.x, tip.y, 30, "#ffffff", t * 4); }
      }
    } else if (st.type === "BRAKE") {
      if (A.pose === "SHADOW") { const a = fade * A.alpha; // shadow dash: smoke wake + violet dagger trail
      if (back) { for (let i = 0; i < 12; i++) { const life = (t * 2.2 + R(i, 27)) % 1; ctx.globalAlpha = a * 0.5 * (1 - life); this.circle(ctx, ax - dir * (20 + 140 * life), afeet - 20 - 110 * R(i, 28) * S, 10 + 18 * life, i % 3 ? "#2a0b45" : "#5b2a90"); } }
      if (!back) { this.grandTrail(ctx, st, sx, sy, ground, ["SHADOW"], 9, 0.016, "#9a5cff", 14, a);
        this.grandGlow(ctx, tip.x, tip.y, 28, "170,110,255", a * 0.8); }
      } else if (A.pose === "SLASH") { const a = fade * (1 - cl((b - 0.55) / 0.25)); // slash through: crescent, dagger trail, glint
      if (!back) { this.grandTrail(ctx, st, sx, sy, ground, ["SLASH"], 14, 0.012, ["#b06bff", "#d9b8ff", "#7d4bc0"], 32, a);
        if (b < 0.35) { const u = this.ease(cl(b / 0.14)), cx = ax, cy = afeet - 70 * S, a0 = dir > 0 ? -Math.PI * 0.75 : -Math.PI * 0.25;
          ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
          for (let k = 0; k < 3; k++) { ctx.globalAlpha = a * (1 - cl((b - 0.12) / 0.23)) * (0.5 + k * 0.25); ctx.strokeStyle = k === 2 ? "#ffffff" : k ? "#d9b8ff" : "#7d4bc0"; ctx.lineWidth = 22 - k * 7;
            ctx.beginPath(); ctx.arc(cx, cy, 120 + k * 4, a0, a0 + dir * Math.PI * 1.1 * u, dir < 0); ctx.stroke(); }
          ctx.restore(); }
        this.grandGlow(ctx, tip.x, tip.y, 40 + 10 * Math.sin(t * 40), "190,120,255", a);
        ctx.globalAlpha = a; this.spark(ctx, tip.x, tip.y, 22, "#ffffff", t * 10); }
      }
    } else if (st.type === "ANGLE") {
      const hues = ["#ff4d6d", "#ffb340", "#ffe066", "#5fd35f", "#4dc3ff", "#a46bff"];
      if (A.pose === "HANDSTAND") { const a = fade; // cartwheel: rainbow cane trail, star sprinkles from the cane
      // Keep the trail behind the jester, including when reduced motion changes mid-scene.
      if (back) this.grandTrail(ctx, st, sx, sy, ground, ["HANDSTAND"], 16, 0.014, hues, 22, a);
      if (!back) {
        // Ease in the cane glow and sparks on the shared clock. Short, skipped and
        // afterglow scenes keep their existing presentation.
        const q = st.short || st.skipped || st.after !== null ? 1 : cl((t - 0.35) / 0.1), reveal = q * q * (3 - 2 * q);
        for (let i = 0; i < 8; i++) { const life = (t * 3 + R(i, 29)) % 1, an = R(i, 30) * Math.PI * 2; ctx.globalAlpha = a * (1 - life) * reveal; this.spark(ctx, tip.x + Math.cos(an) * 60 * life, tip.y + Math.sin(an) * 60 * life + 40 * life * life, 7 * (1 - life) + 3, hues[i % 6], t * 8 + i); }
        this.grandGlow(ctx, tip.x, tip.y, 30, "255,230,120", a * 0.9 * reveal); }
      } else if (A.pose === "TADA") { const a = fade * (1 - cl((b - 0.75) / 0.15)); // ta-da: spotlight, fireworks, cane star
      if (back) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = a * 0.28;
        const g = ctx.createLinearGradient(0, afeet - 600, 0, afeet); g.addColorStop(0, "rgba(255,250,200,0)"); g.addColorStop(1, "rgba(255,240,170,0.8)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(ax - 30, afeet - 600); ctx.lineTo(ax + 30, afeet - 600); ctx.lineTo(ax + 110, afeet); ctx.lineTo(ax - 110, afeet); ctx.closePath(); ctx.fill();
        ctx.beginPath(); ctx.ellipse(ax, afeet, 110, 20, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
      if (!back) { for (let f = 0; f < 3; f++) { const u = cl((b - 0.04 - f * 0.16) / 0.5); if (u <= 0 || u >= 1) continue; // three fireworks
          const fx = ax + [-1, 1, 0][f] * 130 + dir * 40, fy = afeet - [230, 200, 290][f] * S, r = 110 * this.ease(u);
          for (let i = 0; i < 20; i++) { const an = i * Math.PI / 10 + f, px = fx + Math.cos(an) * r, py = fy + Math.sin(an) * r + 40 * u * u; ctx.globalAlpha = a * (1 - u);
            this.line(ctx, [[fx + Math.cos(an) * r * 0.6, fy + Math.sin(an) * r * 0.6 + 40 * u * u], [px, py]], hues[(i + f * 2) % 6], 3); this.circle(ctx, px, py, 6 * (1 - u) + 2, hues[(i + f * 2) % 6]); }
          this.grandGlow(ctx, fx, fy, 40 * (1 - u), "255,230,180", a * (1 - u)); }
        this.grandGlow(ctx, tip.x, tip.y, 36 + 8 * Math.sin(t * 16), "255,225,120", a);
        ctx.globalAlpha = a; this.spark(ctx, tip.x, tip.y, 26, "#ffffff", t * 5); }
      }
    } else if (st.type === "GUARD") {
      if (A.pose === "CHANT") { const u = cl((t - 0.6) / 0.3); // chant: pulsing orb, mana stream to the hero, orbiting glyphs
        const h = this.grandHero(st, sx, sy);
      if (!back) { for (let i = 0; i < 14; i++) { const q = (t * 1.4 + i / 14) % 1, wob = Math.sin(q * Math.PI * 3 + i) * 14 * Math.sin(Math.PI * q);
          ctx.globalAlpha = fade * u * Math.sin(Math.PI * q); this.spark(ctx, tip.x + (h.x - tip.x) * q, tip.y + (h.y - tip.y) * q + wob, 5, i % 2 ? "#e8fdff" : "#7df9ff", t * 4 + i); } }
        ctx.save(); ctx.strokeStyle = "#9df3ff"; ctx.lineWidth = 2; ctx.shadowColor = "#7df9ff"; ctx.shadowBlur = 10;
        for (let i = 0; i < 8; i++) { const an = t * 2 + i * Math.PI / 4, gx = ax + Math.cos(an) * 75, gy = afeet - 80 * S + Math.sin(an) * 22; if ((Math.sin(an) < 0) !== back) continue; ctx.globalAlpha = fade * u * (0.55 + 0.45 * Math.sin(an));
          ctx.beginPath(); ctx.moveTo(gx - 6, gy - 7); ctx.lineTo(gx + 6, gy - 7); ctx.moveTo(gx, gy - 7); ctx.lineTo(gx, gy + 7); ctx.moveTo(gx - 5, gy + 3); ctx.lineTo(gx + 5, gy + 3); ctx.stroke(); }
        ctx.restore();
      if (!back) {
        // The CHANT pose begins when its scene progress exceeds 0.15. Match the
        // glow's entrance to that moment instead of abruptly appearing at full opacity.
        const q = cl((t - (0.55 + 0.15 * (st.climax - 0.55))) / 0.1), reveal = q * q * (3 - 2 * q);
        this.grandGlow(ctx, tip.x, tip.y, 22 + 10 * Math.abs(Math.sin(t * 9)) + 12 * u, "110,220,255", fade * (0.45 + 0.4 * u) * reveal);
      }
      } else if (A.pose === "BARRIER") { const a = fade * (1 - cl((b - 0.85) / 0.2)), v = this.ease(cl(b / 0.12)); // barrier: orb flash, rays, hex shards
      if (back) { ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.translate(tip.x, tip.y); ctx.rotate(-t * 0.8);
        for (let i = 0; i < 16; i++) { ctx.rotate(Math.PI / 8); ctx.globalAlpha = a * 0.3; ctx.fillStyle = i % 2 ? "#bff8ff" : "#ffffff"; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(210 * v, -7); ctx.lineTo(210 * v, 7); ctx.closePath(); ctx.fill(); }
        ctx.restore(); }
      if (!back) { const h = this.grandHero(st, sx, sy);
        // The shared warped scene clock keeps this reveal frozen during hit-stop.
        const revealU = cl(b / 0.12), reveal = revealU * revealU * (3 - 2 * revealU);
        ctx.save(); ctx.strokeStyle = "#e8fdff"; ctx.lineWidth = 2;
        for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6 + R(i, 31), r = 40 + 230 * this.ease(cl(b / 0.7)), px = h.x + Math.cos(an) * r, py = h.y + Math.sin(an) * r * 0.8;
          ctx.globalAlpha = a * (1 - cl(b / 0.8)) * reveal; ctx.beginPath(); for (let j = 0; j <= 6; j++) { const q = j * Math.PI / 3 + b * 6 + i; const qx = px + Math.cos(q) * 9, qy = py + Math.sin(q) * 9; j ? ctx.lineTo(qx, qy) : ctx.moveTo(qx, qy); } ctx.stroke(); }
        ctx.restore();
        this.grandGlow(ctx, tip.x, tip.y, 30 + 40 * (1 - cl(b / 0.5)), "150,235,255", a * 0.8);
        ctx.globalAlpha = a; this.spark(ctx, tip.x, tip.y, 24, "#ffffff", t * 3); }
      }
    }
    ctx.restore();
  },
  // The jester's horizontal rainbow is shared between the normal back layer and the legacy
  // short / skipped / afterglow front layer; geometry and timing stay identical.
  grandAngleArrow(ctx, hero, b, fade) {
    if (!(b >= 0 && b < 0.6)) return false;
    const cl = u => Math.max(0, Math.min(1, u)), u = this.ease(cl(b / 0.45)), ax = hero.x - 420 + 840 * u;
    ctx.save(); ctx.globalAlpha = fade * (1 - cl((b - 0.35) / 0.25));
    ["#ff4d6d", "#ffb340", "#ffe066", "#5fd35f", "#4dc3ff", "#a46bff"].forEach((col, i) => this.line(ctx, [[ax - 300, hero.y - 25 + i * 9], [ax, hero.y - 25 + i * 9]], col, 8));
    this.polygon(ctx, [[ax, hero.y - 45], [ax + 60, hero.y + 2], [ax, hero.y + 50]], "#ffffff"); ctx.restore();
    return true;
  },
  // Same deterministic confetti trajectories as before; only its layer changes in the full scene.
  grandAngleConfetti(ctx, hero, b, fade) {
    if (!(b >= 0)) return false;
    const cl = u => Math.max(0, Math.min(1, u)), cols = ["#ff4d6d", "#ffb340", "#ffe066", "#5fd35f", "#4dc3ff", "#a46bff", "#ffffff"];
    for (let i = 0; i < 72; i++) {
      const an = -Math.PI * this.grandRand(i, 9), v = 300 + 420 * this.grandRand(i, 10), u = Math.min(b, 1.4);
      const px = hero.x + Math.cos(an) * v * u + Math.sin(b * 8 + i) * 8, py = hero.y + Math.sin(an) * v * u + 520 * u * u;
      ctx.save(); ctx.globalAlpha = fade * (1 - cl((b - 0.9) / 0.5)); ctx.translate(px, py); ctx.rotate(b * 9 + i); ctx.fillStyle = cols[i % 7]; ctx.fillRect(-5, -3, 10, 6); ctx.restore();
    }
    return true;
  },
  // The priest's cross keeps its original trajectory while changing its layer in the full scene.
  grandStopperCross(ctx, hero, t, b, fade) {
    if (!(t > 0.6 && b < 0.6)) return false;
    const cl = u => Math.max(0, Math.min(1, u)), k = b < 0 ? cl((t - 0.6) / 0.4) : 1 - b / 0.6;
    ctx.save(); ctx.globalAlpha = fade * k;
    this.line(ctx, [[hero.x, hero.y - 70 * k - 30], [hero.x, hero.y + 70 * k + 30]], "#ffffff", 6);
    this.line(ctx, [[hero.x - 45 * k - 20, hero.y - 10], [hero.x + 45 * k + 20, hero.y - 10]], "#ffffff", 6);
    ctx.restore(); return true;
  },
  // The rapid slash paths are unchanged; draw them behind the hero in live scenes.
  grandBrakeSlashes(ctx, hero, t, fade) {
    for (let k = 0; k < 6; k++) { const t0 = 0.18 + k * 0.15 + 0.1, u = (t - t0) / 0.4; if (u < 0 || u > 1) continue;
      const dir = k % 2 ? -1 : 1, yy = hero.y + [-30, 20, -5, 35, -20, 10][k]; ctx.save(); ctx.globalAlpha = fade * (1 - u);
      this.line(ctx, [[hero.x - 150 * dir, yy - 40 * dir], [hero.x + 150 * dir, yy + 40 * dir]], k % 2 ? "#ffffff" : this.GRAND.BRAKE.color, 7 * (1 - u) + 2); ctx.restore(); }
  },
  // BRAKE's finishing X and reappearance smoke keep their original shapes and timing.
  // They stay behind the actors even if reduced motion changes during a scene.
  grandBrakeCross(ctx, hero, b, fade) {
    if (!(b >= 0 && b < 0.7)) return false;
    const cl = u => Math.max(0, Math.min(1, u)), u = this.ease(cl(b / 0.12)), a = 1 - cl((b - 0.3) / 0.4);
    ctx.save(); ctx.globalAlpha = fade * a;
    this.line(ctx, [[hero.x - 130 * u, hero.y - 110 * u], [hero.x + 130 * u, hero.y + 110 * u]], "#ffffff", 10);
    this.line(ctx, [[hero.x + 130 * u, hero.y - 110 * u], [hero.x - 130 * u, hero.y + 110 * u]], this.GRAND.BRAKE.color, 10);
    ctx.restore(); return true;
  },
  grandBrakeSmoke(ctx, hero, t, fade, back1) {
    if (!(t > 1.1 && t < 1.7)) return false;
    const u = Math.max(0, Math.min(1, (t - 1.1) / 0.6));
    ctx.save(); ctx.globalAlpha = fade * (1 - u) * 0.8;
    for (let i = 0; i < 7; i++) this.circle(ctx, hero.x - back1 * 140 + Math.cos(i) * 50 * (0.5 + u), hero.y + 30 + Math.sin(i * 1.7) * 30 * (0.5 + u), 18 + 16 * u, "#5a4a70");
    ctx.restore(); return true;
  },
  // A silhouette for each solo finale. Use the same scene clock as the actors
  // (including hit-stop). Everything goes behind the bodies and idle smears.
  grandEmblem(ctx, type, b, ax, feet, hero, dir) {
    const priest = type === "STOPPER", charge = priest ? 0.58 : 0.26;
    const enter = type === "ANGLE" ? this.smoother(b / 0.23) : this.smoother((b + charge) / charge);
    const alpha = enter * (1 - this.smoother((b - 0.32) / 0.45));
    if (!(alpha > 0)) return;
    const open = this.ease((b + 0.08) / 0.36);
    ctx.save(); ctx.globalAlpha *= alpha;
    if (priest) {
      // The sky turns indigo as the cleric prays. The two fans of gilt
      // feathers open upwards when the light reverses.
      ctx.fillStyle = "rgba(22,23,82,0.57)"; ctx.fillRect(-40, -40, Hop.CONFIG.width + 80, Hop.CONFIG.height + 80);
      ctx.translate(ax, feet - 58);
      for (const side of [-1, 1]) {
        ctx.save(); ctx.scale(side, 1); ctx.rotate(0.28 - open * 0.43);
        for (let i = 4; i >= 0; i--) {
          const x = 111 - i * 10 + 14 * open, y = -77 + 24 * i;
          this.polygon(ctx, [[10, 13], [35, y * 0.55 - 14], [x, y], [x - 14, y + 22], [53, y * 0.61 + 18]], "#eaac47");
          this.polygon(ctx, [[14, 10], [37, y * 0.55 - 11], [x - 5, y + 4], [x - 17, y + 18], [53, y * 0.61 + 14]], "#fff9dc");
        }
        ctx.restore();
      }
    } else if (type === "GUARD") {
      ctx.translate(ax, feet - 55);
      for (let i = 0; i < 6; i++) {
        const x = Math.cos(i * Math.PI / 3) * (73 + 17 * open), y = Math.sin(i * Math.PI / 3) * 68;
        this.polygon(ctx, [[x, y - 29], [x + 12, y], [x, y + 29], [x - 12, y]], "#0d639a");
        this.polygon(ctx, [[x, y - 25], [x, y + 25], [x - 10, y]], "#9cfff9");
        this.polygon(ctx, [[x, y - 25], [x + 10, y], [x, y + 4]], "#ffffff");
      }
    } else if (type === "ANGLE") {
      // A hand of cards opens like a fan behind the jester's bow.
      ctx.translate(ax, feet - 36);
      for (let i = -2; i <= 2; i++) {
        ctx.save(); ctx.rotate(i * (0.19 + open * 0.41));
        ctx.fillStyle = "#52204b"; ctx.fillRect(-19, -115, 38, 57);
        ctx.fillStyle = "#fffdea"; ctx.fillRect(-16, -112, 32, 51);
        this.polygon(ctx, [[0, -106], [11, -90], [0, -74], [-11, -90]], i % 2 ? "#da2256" : "#203962");
        ctx.restore();
      }
    } else {
      const dash = type === "DASH";
      ctx.translate(hero.x, hero.y);
      if (dash) ctx.scale(dir, 1);
      for (let i = -2; i <= 2; i++) {
        const y = i * 39, slope = dash ? -18 : (i % 2 ? 146 : -146);
        const x = -400 + ((i + 2) % 3) * 50 + open * 170;
        this.polygon(ctx, [[x, y - slope], [x + 90, y - slope - 17], [x + 500, y + slope], [x + 260, y + 14]],
          dash ? "rgba(190,39,18,0.7)" : "rgba(50,13,91,0.69)");
        this.polygon(ctx, [[x, y - slope], [x + 80, y - slope - 6], [x + 500, y + slope]], dash ? "#ffd049" : "#cc99ff");
      }
    }
    ctx.restore();
  },
  // Behind the hero: darkness, aura, pillar, magic circle, actor + afterimages / clones.
  grandBack(ctx, st, sx, sy, ground, reducedMotion = false, warriorGlowGate = null) {
    const c = Hop.CONFIG, T = this.GRAND[st.type], t = this.grandT(st), b = t - st.climax, h = this.grandHero(st, sx, sy), rm = st.short;
    const fade = st.after === null ? 1 : Math.max(0, 1 - st.after / st.afterTotal), cl = u => Math.max(0, Math.min(1, u));
    const A = this.grandActor(st, sx, sy, ground), ax = sx(A.x), afeet = ground + A.dy;
    ctx.save(); ctx.globalAlpha = fade;
    // themed screen tint (inside the camera: oversized rect)
    const tint = { DASH: "rgba(80,10,0,", STOPPER: "rgba(255,240,190,", BRAKE: "rgba(20,0,40,", ANGLE: "rgba(255,120,200,", GUARD: "rgba(0,40,70," }[st.type];
    const tk = st.type === "BRAKE" ? 0.5 * cl(t / 0.3) * (1 - cl((t - 1.4) / 0.6)) : 0.22 * cl(t / 0.3);
    if (tk > 0) { ctx.fillStyle = tint + tk + ")"; ctx.fillRect(-2000, -2000, c.width + 4000, c.height + 4000); }
    if (!reducedMotion && !st.short && !st.skipped && st.after === null) this.grandEmblem(ctx, st.type, b, ax, afeet, h, this.grandBack1(st, sx));
    if (st.type === "BRAKE" && !st.short && !st.skipped && st.after === null) this.grandBrakeSlashes(ctx, h, t, fade);
    if (st.type === "BRAKE") {
      this.grandBrakeCross(ctx, h, b, fade);
      this.grandBrakeSmoke(ctx, h, t, fade, this.grandBack1(st, sx));
    }
    if (st.type === "DASH") {
      const k = cl(t / st.climax), pul = 1 + 0.08 * Math.sin(t * 30);
      if (b < 0.4) { ctx.save(); ctx.globalAlpha *= (b < 0 ? 0.35 + 0.45 * k : 0.8 * (1 - b / 0.4)); ctx.fillStyle = T.color;
        ctx.beginPath(); ctx.ellipse(ax, afeet - 60, (60 + 40 * k) * pul, (85 + 40 * k) * pul, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
      for (let i = 0; i < 14; i++) { // rising embers
        const life = (t * 1.3 + this.grandRand(i)) % 1, ex = ax + (this.grandRand(i, 1) - 0.5) * 120, ey = afeet - life * 170;
        ctx.globalAlpha = fade * (1 - life) * (b < 0.8 ? 1 : 0); this.circle(ctx, ex, ey, 3 + 3 * this.grandRand(i, 2), i % 3 ? "#ffb347" : "#fff2c0");
      }
      ctx.globalAlpha = fade;
      if (t > 0.1 && b < 0.9) { ctx.strokeStyle = "rgba(60,20,10,0.75)"; ctx.lineWidth = 4; // ground cracks at the take-off point
        for (let i = 0; i < 6; i++) { const L = 70 * cl((t - 0.1) / 0.5), an = Math.PI + (i - 2.5) * 0.35, bk = this.grandBack1(st, sx); ctx.beginPath(); ctx.moveTo(ax, afeet); ctx.lineTo(ax + bk * Math.cos(an) * L * 0.6, afeet + 6 + i % 2 * 4); ctx.lineTo(ax + bk * Math.cos(an) * L, afeet + 10); ctx.stroke(); } }
      if (t >= 0.72 && b < 0.35) { ctx.save(); ctx.globalAlpha = fade * (b < 0 ? 1 : 1 - b / 0.35); // dash streaks
        const bk = this.grandBack1(st, sx); for (let i = 0; i < 9; i++) { const y = h.y - 90 + i * 22, len = 300 + 200 * this.grandRand(i, 3); this.line(ctx, [[h.x - bk * len, y], [h.x + bk * 40, y]], i % 2 ? "#ffffff" : T.color, 3 + (i % 3)); } ctx.restore(); }
    } else if (st.type === "STOPPER") {
      // halo behind the priest
      ctx.save(); ctx.globalAlpha = fade * 0.7 * cl(t / 0.4); ctx.strokeStyle = "#fff3b0"; ctx.lineWidth = 6;
      ctx.beginPath(); ctx.arc(ax, afeet - 135, 26 + 4 * Math.sin(t * 6), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
      // holy pillar: descends 0.3..0.85, holds, then reverses upward at the climax
      const desc = cl((t - 0.3) / 0.55), wid = 120 * this.ease(cl((t - 0.3) / 0.3)) * (b < 0 ? 1 : 1 + 0.6 * cl(b / 0.2)) * (1 - cl((b - 0.6) / 0.5));
      if (wid > 1) {
        const topY = -400, front = topY + (afeet + 60 - topY) * this.ease(desc), up = b >= 0 ? (afeet + 60 - topY) * this.ease(cl(b / 0.45)) : 0;
        const y0 = b >= 0 ? topY : topY, y1 = b >= 0 ? afeet + 60 - up : front;
        const gr = ctx.createLinearGradient(h.x - wid, 0, h.x + wid, 0); gr.addColorStop(0, "rgba(255,230,140,0)"); gr.addColorStop(0.35, "rgba(255,240,170,0.75)"); gr.addColorStop(0.5, "rgba(255,255,250,0.95)"); gr.addColorStop(0.65, "rgba(255,240,170,0.75)"); gr.addColorStop(1, "rgba(255,230,140,0)");
        ctx.fillStyle = gr; ctx.fillRect(h.x - wid, y0, wid * 2, Math.max(0, y1 - y0));
        for (let i = 0; i < 34; i++) { const life = (t * (b >= 0 ? 2.4 : 0.9) + this.grandRand(i)) % 1, mx = h.x + (this.grandRand(i, 1) - 0.5) * wid * 1.6, my = afeet + 40 - life * 620;
          if (my < y0 || my > y1) continue; ctx.globalAlpha = fade * (1 - life); this.spark(ctx, mx, my, 5 + 5 * this.grandRand(i, 2), "#ffffff", t * 3 + i); }
        ctx.globalAlpha = fade;
      }
    } else if (st.type === "GUARD") {
      // magic circle behind the hero: rings + hexagram + runes drawn progressively, counter-rotating
      const draw = this.ease(cl((t - 0.12) / 0.8)), R = 125 * (1 + 0.05 * Math.sin(t * 4)) * (b > 0.9 ? 1 + 0.3 * cl((b - 0.9) / 0.4) : 1);
      // Cycle 52 (display only): the glow comes from a reduced-resolution blur (guardCircleGlow); strokes stay full-res.
      const ringA = fade * (b > 0.9 ? 1 - cl((b - 0.9) / 0.4) : 1);
      const glow = this.guardCircleGlow(ctx, h.x, h.y, R, draw, t, T.color, ringA);
      ctx.save(); ctx.globalAlpha = ringA; ctx.translate(h.x, h.y); ctx.strokeStyle = T.color; if (!glow) { ctx.shadowColor = T.color; ctx.shadowBlur = 16; }
      this.guardCirclePaths(ctx, R, draw, t); ctx.restore();
      // ground circle under the sage
      ctx.save(); ctx.globalAlpha = fade * 0.8 * cl(t / 0.4); ctx.strokeStyle = T.color; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(ax, afeet, 60, 14, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
    } else if (st.type === "ANGLE" && t > 0.3) {
      // rainbow ribbon along the jester's last 0.35 s of path
      const hues = ["#ff4d6d", "#ffb340", "#ffe066", "#5fd35f", "#4dc3ff", "#a46bff"];
      for (let k = 0; k < 18; k++) { const tk2 = t - k * 0.02; if (tk2 < 0.3) break;
        const p = this.grandActor({ ...st, t: tk2, after: null, short: false }, sx, sy, ground), px = sx(p.x) + Math.sin(p.rotate) * 60 * c.grandActorScale, py = ground + p.dy - Math.cos(p.rotate) * 60 * c.grandActorScale;
        ctx.globalAlpha = fade * (1 - k / 18) * (b < 0.4 ? 1 : 1 - cl((b - 0.4) / 0.4)); this.circle(ctx, px, py, 14 - k * 0.5, hues[k % 6]); }
      ctx.globalAlpha = fade;
    }
    if (st.type === "ANGLE" && !st.short && !st.skipped && st.after === null) {
      this.grandAngleConfetti(ctx, h, b, fade); this.grandAngleArrow(ctx, h, b, fade);
    }
    if (st.type === "STOPPER" && !st.short && !st.skipped && st.after === null) this.grandStopperCross(ctx, h, t, b, fade);
    if (st.type === "BRAKE" && t > 0.1 && b < 1.0) for (let i = 0; i < 32; i++) { // drifting shadow wisps around the hero
      const life = (t * 0.8 + this.grandRand(i, 13)) % 1, an = this.grandRand(i, 14) * Math.PI * 2, r = 60 + 150 * life;
      ctx.globalAlpha = fade * 0.55 * (1 - life) * (b < 0.6 ? 1 : 1 - (b - 0.6) / 0.4); this.circle(ctx, h.x + Math.cos(an) * r, h.y + Math.sin(an) * r * 0.6, 10 + 14 * life, i % 3 ? "#3a1760" : "#7d4bc0"); }
    ctx.globalAlpha = fade;
    // actor afterimages / shadow clones, then the actor
    const id = st.type;
    for (const gh of A.ghosts) {
      if (gh.clone) { ctx.save(); ctx.globalAlpha = fade * gh.alpha * 0.8; ctx.fillStyle = "#2a0b45"; ctx.beginPath(); ctx.ellipse(sx(gh.x), ground + gh.dy - 60, 50, 75, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
      this.comboCast(ctx, id, { x: gh.x, dy: gh.dy, pose: gh.pose || A.pose, scale: A.scale, face: gh.face || A.face, rotate: gh.rotate ?? A.rotate }, sx, ground, fade * gh.alpha);
      if (gh.clone && !rm) { ctx.save(); ctx.globalAlpha = fade * gh.alpha; this.line(ctx, [[sx(gh.x) - 160 * Math.sign(gh.rotate), ground + gh.dy - 70], [sx(gh.x), ground + gh.dy - 60]], "#d9b8ff", 3); ctx.restore(); }
    }
    // smear afterimages of the actor while it leaps / dashes / spins (same sprite, earlier placements)
    // Cycle 62 (display only): DASH keeps the closest smear (k=1); other SPECIALS keep k=1..3.
    // Cycle 65 (display only): ANGLE also keeps k=1 (cartwheel afterimages); BRAKE/STOPPER/GUARD stay k=1..3.
    if (!rm && st.after === null && A.alpha > 0.5) {
      const kMax = (st.type === "DASH" || st.type === "ANGLE") ? 1 : 3;
      for (let k = kMax; k >= 1; k--) {
        const p = this.grandActor({ ...st, t: st.t - 0.03 * k }, sx, sy, ground);
        const distance = Math.hypot(p.x - A.x, p.dy - A.dy);
        if (distance > 12 || Math.abs((p.rotate || 0) - (A.rotate || 0)) > 0.3) {
          // A nearby cartwheel smear can double the jester's face. Keep it subtle near the
          // main pose and ease back to the original opacity as the two poses separate.
          const u = Math.max(0, Math.min(1, (distance - 75) / 45));
          const clarity = st.type === "ANGLE" && !st.skipped ? 0.45 + 0.55 * u * u * (3 - 2 * u) : 1;
          this.comboCast(ctx, id, p, sx, ground, fade * [0, 0.34, 0.2, 0.1][k] * (p.alpha ?? 1) * clarity);
        }
      }
    }
    if (A.alpha > 0.01 && !A.front) this.grandActorDraw(ctx, st, A, sx, sy, ground, fade, reducedMotion, warriorGlowGate);
    ctx.restore();
  },
  grandActorDraw(ctx, st, A, sx, sy, ground, fade, reducedMotion = false, warriorGlowGate = null) {
    this.grandPoseFx(ctx, st, A, sx, sy, ground, fade, true, reducedMotion, warriorGlowGate); this.grandCastBlend(ctx, st.type, st, A, sx, sy, ground, fade * A.alpha, reducedMotion, warriorGlowGate); this.grandPoseFx(ctx, st, A, sx, sy, ground, fade, false, reducedMotion, warriorGlowGate);
  },
  // In front of the hero: shockwaves, slashes, confetti, barrier dome, label (returned as overlay items).
  grandFront(ctx, st, sx, sy, ground, reducedMotion = false, warriorGlowGate = null) {
    const c = Hop.CONFIG, T = this.GRAND[st.type], t = this.grandT(st), b = t - st.climax, h = this.grandHero(st, sx, sy), cl = u => Math.max(0, Math.min(1, u));
    const fade = st.after === null ? 1 : Math.max(0, 1 - st.after / st.afterTotal), overlay = [];
    ctx.save(); ctx.globalAlpha = fade;
    const A = this.grandActor(st, sx, sy, ground); // cycle 37: actor drawn over the hero (see grandActor a.front)
    if (A.front && A.alpha > 0.01) this.grandActorDraw(ctx, st, A, sx, sy, ground, fade, reducedMotion, warriorGlowGate);
    if (b >= 0) {
      // common climax burst: double shockwave + radial spikes
      for (let k = 0; k < 2; k++) { const u = cl((b - k * 0.08) / 0.55); if (u <= 0 || u >= 1) continue;
        ctx.save(); ctx.globalAlpha = fade * (1 - u); ctx.strokeStyle = k ? "#ffffff" : T.color; ctx.lineWidth = 14 * (1 - u) + 2;
        ctx.beginPath(); ctx.ellipse(h.x, h.y, 40 + 300 * this.ease(u), (40 + 300 * this.ease(u)) * (st.type === "DASH" ? 0.55 : 0.9), 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
      if (b < 0.35) {
        ctx.save(); ctx.globalAlpha = fade * (1 - b / 0.35);
        // Keep the impact readable through the foreground effects in these scenes.
        const clearHit = (st.type === "BRAKE" || st.type === "ANGLE" || st.type === "GUARD" || st.type === "STOPPER") && !st.short && !st.skipped && st.after === null;
        const colorU = clearHit ? cl(b / 0.18) : 0;
        if (!clearHit || colorU < 1) {
          if (clearHit) ctx.globalAlpha = fade * 0.5 * (1 - colorU * colorU * (3 - 2 * colorU));
          this.spark(ctx, h.x, h.y, 90 + 160 * this.ease(b / 0.35), T.glow, b * 2);
        }
        const whiteU = clearHit ? cl(b / 0.16) : 0;
        if (!clearHit || whiteU < 1) {
          if (clearHit) ctx.globalAlpha = fade * 0.55 * (1 - whiteU * whiteU * (3 - 2 * whiteU));
          this.spark(ctx, h.x, h.y, 50 + 90 * this.ease(b / 0.35), "#ffffff", 0.4 - b);
        }
        ctx.restore();
      }
    }
    if (st.type === "DASH" && b >= 0) {
      for (let i = 0; i < 12; i++) { // debris rocks with gravity
        const an = -Math.PI * (0.1 + 0.8 * this.grandRand(i, 4)), v = 380 + 300 * this.grandRand(i, 5), u = Math.min(b, 1.2);
        const px = h.x + this.grandBack1(st, sx) * Math.cos(an) * v * u, py = h.y + 30 + Math.sin(an) * v * u + 600 * u * u, s = 5 + 6 * this.grandRand(i, 6);
        ctx.globalAlpha = fade * (1 - cl((b - 0.7) / 0.5)); this.polygon(ctx, [[px - s, py], [px, py - s], [px + s, py + s * 0.4]], i % 2 ? "#7a4a2a" : "#b07040"); }
      ctx.globalAlpha = fade;
      if (b < 0.25) { ctx.save(); ctx.globalAlpha = fade * (1 - b / 0.25); const bk = this.grandBack1(st, sx); for (let i = 0; i < 8; i++) this.line(ctx, [[h.x + bk * 20, h.y - 70 + i * 20], [h.x + bk * (380 + i * 25), h.y - 70 + i * 20]], i % 2 ? "#ffffff" : "#ffcf70", 5); ctx.restore(); }
      if (b < 0.4) { const bk = this.grandBack1(st, sx), u = this.ease(cl(b / 0.1)), cx = h.x - bk * 70, a0 = bk > 0 ? -1.05 : Math.PI + 1.05; // cycle 36: blazing crescent of the thrust
        ctx.save(); ctx.globalCompositeOperation = "lighter"; ctx.lineCap = "round";
        for (let k = 0; k < 3; k++) { ctx.globalAlpha = fade * (1 - cl((b - 0.12) / 0.28)) * (0.5 + k * 0.25); ctx.strokeStyle = k === 2 ? "#ffffff" : k ? "#ffcf70" : "#ff5a36"; ctx.lineWidth = 26 - k * 8;
          ctx.beginPath(); ctx.arc(cx, h.y - 10, 175, a0, a0 + bk * 2.1 * u, bk < 0); ctx.stroke(); }
        ctx.restore(); }
    } else if (st.type === "STOPPER") {
      if (st.short || st.skipped || st.after !== null) this.grandStopperCross(ctx, h, t, b, fade);
      if (b >= 0) for (let i = 0; i < 12; i++) { // feathers drifting down
        const u = Math.min(b, 1.3), px = h.x + (this.grandRand(i, 7) - 0.5) * 380 + Math.sin(b * 3 + i) * 20, py = h.y - 200 + 160 * this.grandRand(i, 8) + 110 * u;
        ctx.save(); ctx.globalAlpha = fade * (1 - cl((b - 0.8) / 0.5)); ctx.translate(px, py); ctx.rotate(Math.sin(b * 4 + i) * 0.6); ctx.fillStyle = "#fffdf0"; ctx.beginPath(); ctx.ellipse(0, 0, 4, 11, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore(); }
    } else if (st.type === "BRAKE") {
      if (st.short || st.skipped || st.after !== null) this.grandBrakeSlashes(ctx, h, t, fade);
    } else if (st.type === "ANGLE") {
      if (t > 0.3 && t < 1.25) for (let i = 0; i < 6; i++) { const an = t * 6 + i * Math.PI / 3; ctx.globalAlpha = fade * 0.9; this.spark(ctx, h.x + Math.cos(an) * 170, h.y + Math.sin(an) * 110, 9, ["#ffe066", "#ff8fd0", "#7df9ff"][i % 3], an); }
      ctx.globalAlpha = fade;
      if (b >= 0) {
        if (st.short || st.skipped || st.after !== null) {
          this.grandAngleConfetti(ctx, h, b, fade); this.grandAngleArrow(ctx, h, b, fade);
        }
      }
    } else if (st.type === "GUARD" && b >= 0) {
      // barrier dome: hex lattice inside a growing sphere, then a shimmer pulse
      // Cycle 57 (display only): the lattice is one path / one stroke, and hexes wholly outside the dome are skipped.
      const R = 108 * this.ease(cl(b / 0.3)) * (1 + 0.03 * Math.sin(b * 12)), a = 0.85 - 0.45 * cl((b - 0.3) / 0.8);
      // Cycle 60 (display only): once grown (R >= GUARD_DOME_MIN) the fill + hex lattice come from a cached layer.
      if (R >= this.GUARD_DOME_MIN && this.guardDomeCached(ctx, h.x, h.y, R, fade * a)) { ctx.save(); ctx.globalAlpha = fade * a; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(h.x, h.y, R, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
      else if (R > 2) { ctx.save(); ctx.globalAlpha = fade * a; ctx.beginPath(); ctx.arc(h.x, h.y, R, 0, Math.PI * 2);
        const gr = ctx.createRadialGradient(h.x, h.y, R * 0.2, h.x, h.y, R); gr.addColorStop(0, "rgba(120,230,255,0.08)"); gr.addColorStop(1, "rgba(120,230,255,0.45)"); ctx.fillStyle = gr; ctx.fill();
        ctx.clip(); ctx.strokeStyle = "rgba(220,250,255,0.85)"; ctx.lineWidth = 2; ctx.beginPath();
        this.guardLatticePath(ctx, h.x, h.y, R);
        ctx.stroke(); ctx.restore(); ctx.save(); ctx.globalAlpha = fade * a; ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(h.x, h.y, R, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
      for (let i = 0; i < 14; i++) { const life = (b * 0.9 + this.grandRand(i, 11)) % 1, px = h.x + (this.grandRand(i, 12) - 0.5) * 220, py = h.y + 90 - life * 260;
        ctx.globalAlpha = fade * (1 - life) * (1 - cl((b - 1.0) / 0.4)); this.spark(ctx, px, py, 6, "#e8fdff", i + b * 2); }
      ctx.globalAlpha = fade;
    }
    ctx.restore();
    // skill name label (pops at the climax) + skip hint
    const name = c.specials[st.type].name, life = st.short ? { a: 1, s: 1 } : this.labelLife(t, st.climax, st.end + 0.6);
    if (st.short || b >= 0) overlay.push({ kind: "label", text: `${name}!!`, x: h.x, y: h.y - 120, dx: 0, dy: 0, size: 64, color: T.color, stroke: T.stroke, alpha: fade * life.a, scale: life.s });
    if (st.after === null && !st.short) overlay.push({ kind: "hint", text: "タップでスキップ ▶▶" });
    return overlay;
  },
  // Use earlier positions of the existing UPPER still rather than fixed-offset copies. The
  // display-only opacity tapers at both ends of the rise; no actor geometry or timing changes.
  comboFighterRiseGhosts(st, fighter, reducedMotion = false) {
    const F = Hop.CONFIG.comboFighterTimes;
    if (st.type !== "BOUNCE" || st.short || st.skipped || st.after !== null || reducedMotion || fighter?.beat !== "rise" || !(st.t > F.rise && st.t < F.upper)) return [];
    const u = (st.t - F.rise) / (F.upper - F.rise), envelope = Math.sin(Math.PI * u) ** 2, ghosts = [];
    for (let k = 3; k >= 1; k--) {
      const prior = this.comboActors({ ...st, t: st.t - k * 0.025 }).fighter;
      if (prior?.beat === "rise" && Math.abs(prior.dy - fighter.dy) > 1) ghosts.push({ actor: prior, alpha: 0.16 * (4 - k) * envelope });
    }
    return ghosts;
  },
  // Focus the existing giant uppercut aura around the raised fist. This is presentation only:
  // use the same transformed UPPER pose as the actor, and leave the old aura intact if the
  // optional image/hotspot is unavailable or motion is reduced. The return value attenuates
  // the old full-body aura gradually rather than replacing it in a single frame.
  comboFighterFistAura(ctx, st, fighter, sx, ground, alpha, reducedMotion = false, gate = null) {
    const F = Hop.CONFIG.comboFighterTimes;
    if (!gate?.allowed || st?.type !== "BOUNCE" || st.short || st.skipped || st.after !== null || reducedMotion ||
        !fighter || fighter.pose !== "UPPER" || !(st.t >= F.rise && st.t < F.upper + 0.45)) return null;
    try {
      const S = Hop.Sprites, layer = S?.comboLayer?.("BOUNCE", "UPPER");
      if (!layer || layer.name !== "UPPER" || layer.asset !== gate.asset || !layer.asset?.image?.complete || !layer.asset.image.naturalWidth) { gate.allowed = false; return null; }
      const actor = this.comboSakuga(st, "fighter", fighter);
      const p = S.castPoint("BOUNCE", sx(actor.x), ground + (actor.dy || 0), "UPPER", actor.scale || 1, { face: actor.face, rotate: actor.rotate });
      if (!Number.isFinite(p?.x) || !Number.isFinite(p?.y)) { gate.allowed = false; return null; }
      const smooth = value => { const u = Math.max(0, Math.min(1, value)); return u * u * (3 - 2 * u); };
      const rise = smooth((st.t - F.rise) / 0.12), decay = 1 - smooth((st.t - F.upper) / 0.38);
      const envelope = rise * decay * Math.min(1, Math.max(0, alpha) * 2), r = 30 + Math.min(14, (fighter.scale || 1) * 4);
      ctx.save();
      try {
        ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 0.78 * envelope;
        ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.strokeStyle = "#ffe584";
        ctx.beginPath(); ctx.arc(p.x, p.y, r, Math.PI * 0.12, Math.PI * 0.89); ctx.stroke();
        ctx.globalAlpha = 0.68 * envelope; ctx.lineWidth = 3.5; ctx.strokeStyle = "#fff9e6";
        for (const dx of [-0.75, -0.25, 0.25, 0.75]) {
          ctx.beginPath(); ctx.moveTo(p.x + dx * r, p.y + r * 0.8);
          ctx.lineTo(p.x + dx * r, p.y + r * (Math.abs(dx) === 0.25 ? 2.5 : 1.8)); ctx.stroke();
        }
      } finally { ctx.restore(); }
      return 1 - 2 * rise / 3;
    } catch (_) { gate.allowed = false; return null; }
  },
  // BOOST impact accents stay behind the actors and the existing explosion. The live-scene
  // envelope reaches zero before afterglow takes over, including at different frame rates.
  comboWitchBlastBack(ctx, st, sx, sy, reducedMotion = false) {
    const blast = Hop.CONFIG.comboWitchTimes.blast;
    if (st?.type !== "BOOST" || st.short || st.skipped || st.after !== null || reducedMotion) return false;
    const age = st.t - blast, duration = Math.min(0.35, st.end - blast);
    if (!(duration > 0 && age > 0 && age < duration)) return false;
    const hero = this.comboActors(st).hero, x = sx(st.heroWX) + hero.dx, y = sy(st.heroY) + hero.dy;
    const u = age / duration, envelope = Math.sin(Math.PI * u) ** 2;
    const radius = 40 + 200 * this.ease(age / 0.45), ring = radius + 28 + 20 * this.ease(u);
    ctx.save(); ctx.globalAlpha *= envelope * 0.68;
    ctx.strokeStyle = "#ffc148"; ctx.lineWidth = 9; ctx.beginPath(); ctx.arc(x, y, ring, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha *= 0.78; ctx.strokeStyle = "#fff1ba"; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(x, y, ring + 12, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6 + 0.12, inner = ring + 15, outer = inner + (i % 2 ? 42 : 66) * envelope, w = 0.045;
      ctx.fillStyle = i % 2 ? "#ffb14a" : "#ffe477"; ctx.beginPath();
      ctx.moveTo(x + Math.cos(a - w) * inner, y + Math.sin(a - w) * inner);
      ctx.lineTo(x + Math.cos(a) * outer, y + Math.sin(a) * outer);
      ctx.lineTo(x + Math.cos(a + w) * inner, y + Math.sin(a + w) * inner);
      ctx.closePath(); ctx.fill();
    }
    ctx.restore(); return true;
  },
  // Two distinct lines of action. The witch's horizontal rush converges into
  // a single explosion. The uppercut starts below the road and splits the sky.
  comboFinale(ctx, st, x, y) {
    const c = Hop.CONFIG, W = c.comboWitchTimes, F = c.comboFighterTimes;
    const witch = st.type === "BOOST", t = st.t + (st.after || 0);
    const at = witch ? W.blast : F.upper, b = t - at;
    const enter = witch ? this.smoother((t - W.dash) / 0.4) : this.smoother((t - F.gone) / (F.rise - F.gone));
    const strength = enter * (1 - this.smoother((b - 0.1) / 0.45));
    if (!(strength > 0)) return;
    ctx.save(); ctx.globalAlpha *= strength;
    ctx.fillStyle = witch ? "rgba(68,16,52,0.43)" : "rgba(6,44,71,0.51)";
    ctx.fillRect(-40, -40, c.width + 80, c.height + 80);
    ctx.translate(x, y);
    if (witch) {
      for (let i = -4; i <= 4; i++) {
        const yy = i * 34, side = i % 2 ? -1 : 1;
        const end = side * (55 + 36 * Math.sin(i * 4 + t * 6));
        this.polygon(ctx, [[side * 570, yy - 18], [end, yy * 0.72], [side * 570, yy + 17]], i % 2 ? "#ff864a" : "#ffca51");
      }
    } else {
      const up = this.ease((t - F.rise) / (F.upper - F.rise));
      for (let i = -5; i <= 5; i++) {
        const xx = i * 52, apex = 48 - up * (260 + (i + 5) * 57 % 154);
        this.polygon(ctx, [[xx - 26, 370], [xx * 0.88, apex], [xx + 26, 370]], i % 2 ? "#38dbae" : "#ccfa59");
        this.polygon(ctx, [[xx - 7, 310], [xx * 0.88, apex + 20], [xx + 10, 310]], "#fffbe7");
      }
    }
    if (b > -0.055 && b < 0.4) {
      ctx.globalAlpha *= this.smoother((b + 0.055) / 0.08) * (1 - this.smoother((b - 0.13) / 0.27));
      this.comicBurst(ctx, 0, 0, 95 + this.ease(b / 0.35) * 105, witch ? "#ff762b" : "#31c985", "#fff2a9");
    }
    ctx.restore();
  },
  // Behind the hero: magic circle, actors, afterimages, aura / rings.
  comboBack(ctx, st, sx, sy, ground, reducedMotion = false, fighterAuraGate = null) {
    const c = Hop.CONFIG, A = this.comboActors(st), t = st.t, fade = st.after === null ? 1 : Math.max(0, 1 - st.after / st.afterTotal);
    ctx.save(); ctx.globalAlpha = fade;
    if (!st.short && !st.skipped && !reducedMotion) this.comboFinale(ctx, st, sx(st.heroWX) + A.hero.dx, sy(st.heroY) + A.hero.dy - 25);
    if (st.type === "BOOST") {
      this.comboWitchBlastBack(ctx, st, sx, sy, reducedMotion);
      const W = c.comboWitchTimes, wx = sx(A.witch.x);
      if (st.short ? t >= 0 : t >= 0.15 && t < W.blast + 0.1) { // magic circle at the witch's feet
        const r = st.short ? 80 : 30 + 60 * this.ease((t - 0.15) / 0.5), rot = st.short ? 0 : t * 2.2;
        ctx.save(); ctx.translate(wx, ground - 2); ctx.scale(1, 0.32);
        ctx.strokeStyle = "rgba(255,170,60,0.9)"; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
        ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2); ctx.stroke();
        ctx.strokeStyle = "rgba(255,230,140,0.95)"; ctx.beginPath();
        for (let i = 0; i <= 6; i++) { const a = rot + i * Math.PI * 4 / 6; ctx[i ? "lineTo" : "moveTo"](Math.cos(a) * r * 0.72, Math.sin(a) * r * 0.72); }
        ctx.stroke();
        ctx.fillStyle = "rgba(255,190,90,0.18)"; ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
        if (!st.short) { // light motes gathering to the staff
          const tip = this.comboWitchTip(st, A.witch, sx, ground, { x: wx + (A.witch.face === "left" ? -28 : 28), y: ground - 120 }, reducedMotion);
          for (let i = 0; i < 18; i++) {
            const ph = (t * 1.3 + i / 18) % 1, a = i * 2.39, d = (1 - ph) * 150;
            ctx.globalAlpha = fade * Math.min(1, ph * 3) * 0.9;
            this.circle(ctx, tip.x + Math.cos(a) * d, tip.y + Math.sin(a) * d * 0.7, 3 + ph * 3, i % 3 ? "#ffe9a0" : "#ffb347");
          }
          ctx.globalAlpha = fade;
        }
      }
      this.comboCastBlend(ctx, "BOOST", "witch", st, A.witch, sx, ground, 1, reducedMotion);
      const f = A.fighter;
      if (f.dash !== undefined && !st.short) for (let i = 3; i >= 1; i--) this.comboCast(ctx, "BOUNCE", { ...f, x: f.x + i * 55 }, sx, ground, 0.18 * (4 - i) * fade);
      if (f.ghost) this.comboCast(ctx, "BOUNCE", { ...f, x: st.heroWX + f.ghost * 75, face: f.ghost > 0 ? "left" : "right" }, sx, ground, 0.35 * (1 - f.ghostU) * fade);
      this.comboCast(ctx, "BOUNCE", this.comboSakuga(st, "fighter", f), sx, ground);
    } else {
      const F = c.comboFighterTimes, f = A.fighter, fx = sx(f.x), feet = ground + (f.dy || 0), mid = feet - 70 * f.scale, heroX = sx(st.heroWX);
      const windGate = st.fighterWindGate;
      if (windGate?.allowed && !Number.isFinite(windGate.startAt) && f.pose === "UPPER" && t >= F.rise &&
          !st.short && !st.skipped && st.after === null && !reducedMotion) windGate.startAt = t;
      const fWind = windGate?.allowed && Number.isFinite(windGate.startAt) && !st.short && !st.skipped && st.after === null && !reducedMotion;
      const fWindTime = fWind ? Math.max(0, t - windGate.startAt) : null;
      const visible = st.short || f.beat === "arrive" || f.beat === "buff" || f.beat === "crouch" || f.beat === "drop";
      if (!st.short && visible && t >= F.arrive) { // buff aura (pulsing), brighter while crouching
        const pulse = 1 + 0.06 * Math.sin(t * 22), k = f.beat === "crouch" || f.beat === "drop" ? 0.7 : Math.min(0.55, (t - F.arrive) * 1.5);
        ctx.save(); ctx.globalAlpha = fade * k; ctx.fillStyle = f.beat === "buff" ? "#ffd0f0" : "#ffef7a";
        ctx.beginPath(); ctx.ellipse(fx, mid, 55 * pulse, 80 * pulse, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
      }
      if (!st.short && t >= F.arrive && t < F.crouch) { // rings of the buff spell
        for (let i = 0; i < 3; i++) {
          const ph = ((t - F.arrive) * 1.8 + i / 3) % 1;
          ctx.save(); ctx.globalAlpha = fade * (1 - ph); ctx.strokeStyle = "#ff8ad8"; ctx.lineWidth = 5;
          ctx.beginPath(); ctx.ellipse(fx, mid, 30 + ph * 70, 12 + ph * 26, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        }
      }
      // Ground cracks from where she dived to under the hero, glowing brighter until the eruption.
      const crackAge = st.short ? -1 : t - F.crouch;
      if (crackAge >= 0) {
        const dive = sx(st.heroWX - 150), glow = t < F.upper ? Math.min(1, crackAge / (F.rise - F.crouch)) : Math.max(0, 1 - (t - F.upper) / 0.5);
        const reach = Math.min(1, crackAge / (F.rise - F.crouch));
        ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
        const crack = (x0, x1, seed, w) => { ctx.beginPath(); ctx.moveTo(x0, ground + 2);
          for (let k = 1; k <= 8; k++) { const x = x0 + (x1 - x0) * k / 8 * reach; ctx.lineTo(x, ground + 3 + ((k * seed * 7) % 11) + (k % 2 ? 4 : -1)); } ctx.lineWidth = w; ctx.stroke(); };
        ctx.globalAlpha = fade * 0.9; ctx.strokeStyle = "#3b2a1a"; crack(dive, heroX + 40, 3, 6); crack(dive, dive - 90, 5, 4); crack(heroX - 24, heroX + 110, 2, 5);
        if (glow > 0) { ctx.globalAlpha = fade * glow; ctx.strokeStyle = "#ffe36b"; crack(dive, heroX + 40, 3, 2.5); crack(heroX - 24, heroX + 110, 2, 2); }
        ctx.restore();
        // Light leaking up from below the hero while hidden.
        if (t >= F.gone && t < F.upper + 0.3) {
          const a = t < F.upper ? 0.25 + 0.35 * (t - F.gone) / (F.upper - F.gone) : 0.6 * (1 - (t - F.upper) / 0.3);
          const lx = sx(st.heroWX), grad = ctx.createRadialGradient?.(lx, ground + 10, 4, lx, ground + 10, 130);
          ctx.save(); ctx.globalAlpha = fade * a;
          if (grad) { grad.addColorStop(0, "rgba(255,236,140,0.95)"); grad.addColorStop(1, "rgba(255,230,120,0)"); ctx.fillStyle = grad; } else ctx.fillStyle = "rgba(255,230,120,0.5)";
          ctx.beginPath(); ctx.ellipse(lx, ground + 10, 130, 70, 0, 0, Math.PI * 2); ctx.fill(); ctx.restore();
        }
      }
      if (!st.short && t > 0 && t < F.arrive) for (let i = 3; i >= 1; i--) { // witch dash afterimages (same sprite)
        const p = this.comboActors({ ...st, t: Math.max(0, t - 0.03 * i) }).witch; if (Math.abs(p.x - A.witch.x) > 6) this.comboCast(ctx, "BOOST", p, sx, ground, 0.12 * (4 - i) * fade); }
      this.comboCastBlend(ctx, "BOOST", "witch", st, A.witch, sx, ground, 1, reducedMotion);
      if (!st.short && t >= F.arrive && t < F.crouch) { // sparkles from the staff to the fighter
        const tip = this.comboWitchTip(st, A.witch, sx, ground, { x: sx(A.witch.x) + 40, y: ground - 110 }, reducedMotion), wx = tip.x, wy = tip.y;
        for (let i = 0; i < 10; i++) { const ph = (t * 2 + i / 10) % 1; this.spark(ctx, wx + (fx - wx) * ph, wy + (mid - wy) * ph - Math.sin(ph * Math.PI) * 50, 7, "#fff1a8", t * 5 + i); }
      }
      if (f.beat === "rise") { // upward speed lines in the fighter's column + afterimages of the same sprite
        ctx.save(); ctx.globalAlpha = fade * 0.75; ctx.strokeStyle = "#ffffff"; ctx.lineCap = "round";
        for (let i = 0; i < 16; i++) { const lx = fx + ((i * 53) % 340) - 170, len = 120 + (i * 37) % 160, y0 = ground + 140 - ((t * 2400 + i * 97) % 760);
          ctx.lineWidth = 2 + (i % 3) * 2; ctx.beginPath(); ctx.moveTo(lx, y0); ctx.lineTo(lx, y0 + len); ctx.stroke(); }
        ctx.restore();
        for (const ghost of this.comboFighterRiseGhosts(st, f, reducedMotion)) this.comboCast(ctx, "BOUNCE", ghost.actor, sx, ground, ghost.alpha * fade, fWindTime, 1, st.fighterWindGate);
      }
      if (f.beat === "rise" || (f.beat === "upper" && t < F.upper + 0.45)) { // fist-shaped energy aura: same sprite, slightly larger (uniform)
        const a = f.beat === "rise" ? 0.45 : 0.55 * (1 - (t - F.upper) / 0.45);
        const factor = this.comboFighterFistAura(ctx, st, f, sx, ground, a * fade, reducedMotion, fighterAuraGate);
        ctx.save(); ctx.globalCompositeOperation = "lighter";
        const drawn = this.comboCast(ctx, "BOUNCE", { ...f, scale: f.scale * 1.07 }, sx, ground, a * fade * (factor ?? 1), fWindTime, 1, st.fighterWindGate); ctx.restore();
        if (drawn === false && fighterAuraGate) fighterAuraGate.allowed = false;
      }
      if (st.short || f.beat !== "hidden") this.comboCastBlend(ctx, "BOUNCE", "fighter", st, f, sx, ground, 1, reducedMotion, fighterAuraGate);
      // Dust puffs where she dived in and where she bursts out.
      for (const [at, x, big] of [[F.crouch, sx(st.heroWX - 150), 1], [F.rise, sx(f.x), 2]]) {
        const age = t - at; if (st.short || age < 0 || age > 0.7) continue;
        ctx.save(); ctx.globalAlpha = fade * 0.85 * (1 - age / 0.7); ctx.fillStyle = "#e9dcb8";
        for (let i = 0; i < 9; i++) { const side = i % 2 ? 1 : -1, d = (20 + i * 12) * big * this.ease(age / 0.5);
          this.circle(ctx, x + side * d, ground - 8 - (i % 3) * 10 * big * this.ease(age / 0.4), (14 + (i % 4) * 6) * big * (0.6 + age), "#e9dcb8"); }
        if (big > 1) for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i - 4.5) * 0.22, d = 60 + 520 * age; // rocks thrown up
          ctx.fillStyle = i % 2 ? "#6b5136" : "#8a6a48"; ctx.fillRect(x + Math.cos(a) * d - 6, ground + Math.sin(a) * d + 300 * age * age - 6, 12 + (i % 3) * 4, 10 + (i % 2) * 5); }
        ctx.restore();
      }
    }
    ctx.restore();
  },
  // A brief fireball tail, tangent to its existing arc. The envelope starts and ends at zero;
  // it depends only on scene time, so a paused frame has exactly the same two lights.
  comboWitchTrail(ctx, st, u, x, y, x0, y0, targetX, targetY, radius) {
    const W = Hop.CONFIG.comboWitchTimes;
    if (st.type !== "BOOST" || st.short || st.skipped || st.after !== null || !(st.t >= W.liftEnd && st.t < W.blast) || !(u > 0 && u < 1)) return false;
    const envelope = Math.sin(Math.PI * u) ** 2, length = 40 * envelope;
    const dx = targetX - x0, dy = targetY - y0 - Math.PI * 60 * Math.cos(Math.PI * u), n = Math.hypot(dx, dy);
    const vx = n > 1e-6 ? dx / n : 1, vy = n > 1e-6 ? dy / n : 0;
    const start = radius * 0.75, end = radius * 0.9 + length;
    ctx.save(); ctx.globalAlpha *= envelope * 0.55; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(x - vx * start, y - vy * start); ctx.lineTo(x - vx * end, y - vy * end);
    ctx.strokeStyle = "#ff9b38"; ctx.lineWidth = 8; ctx.stroke();
    ctx.strokeStyle = "#fff3c3"; ctx.lineWidth = 2.5; ctx.stroke();
    for (let i = 0; i < 2; i++) {
      const along = radius * 0.9 + length * (0.3 + i * 0.35), angle = st.t * 12 + i * Math.PI;
      const across = Math.sin(angle) * 4 * envelope;
      this.circle(ctx, x - vx * along - vy * across, y - vy * along + vx * across, 1.8 + envelope, i ? "#ffd27a" : "#fff9df");
    }
    ctx.restore(); return true;
  },
  // In front of the hero: hit sparks, HIT counter, chant gauge, fireball / explosion, shockwave, labels.
  // Effects are drawn in world space (under the combo camera); texts / gauge / skip hint are returned as an
  // overlay list (world anchor + screen offset) and drawn by comboOverlay at a readable size.
  comboFront(ctx, st, sx, sy, ground, reducedMotion = false) {
    const c = Hop.CONFIG, A = this.comboActors(st), t = st.t, fade = st.after === null ? 1 : Math.max(0, 1 - st.after / st.afterTotal);
    // Effects stay where the scene happened (world x / held height), even after the hero flies off.
    const heroX = sx(st.heroWX) + A.hero.dx, heroY = sy(st.heroY) + A.hero.dy;
    const overlay = [];
    let life = null; // [t0, t1] of the next label: pop in with overshoot, fade out (2026-10-15 smooth)
    const label = (text, x, y, size, color, stroke = "#3b2357", dx = 0, dy = 0) => {
      const k = life && !st.short ? this.labelLife(life[2] ?? t, life[0], life[1]) : { a: 1, s: 1 }; life = null;
      overlay.push({ kind: "label", text, x, y, dx, dy, size, color, stroke, alpha: fade * k.a, scale: k.s });
    };
    const within = (t0, t1, at) => { life = [t0, t1, at]; };
    ctx.save(); ctx.globalAlpha = fade;
    if (st.type === "BOOST") {
      const W = c.comboWitchTimes, wx = sx(A.witch.x);
      if (A.hits && st.after === null) {
        if (!st.short && A.hitU !== undefined && A.hitU < 0.6) this.spark(ctx, heroX + (A.fighter.face === "left" ? 22 : -22), heroY - 10 + ((A.hits * 37) % 30) - 15, 30 * (1 - A.hitU * 0.8), A.hits % 2 ? "#fff6b0" : "#ffd27a", A.hits);
        if (!st.short) life = [0.3, W.blast, t]; const hitPop = st.short ? 1 : 1 + 0.22 * (1 - Math.min(1, (A.finish ? (t - W.rushEnd) / 0.2 : A.hitU ?? 1) * 1.6)) ** 2;
        if (st.short || t < W.blast) {
          const side = wx > heroX ? -1 : 1;
          label(`${A.hits} HIT${A.hits >= c.comboWitchHits ? "!!" : ""}`, heroX + 72 * side, heroY - 98, 40 * hitPop, "#ffe55c", undefined, 86 * side, -30);
        }
      }
      if (!st.short && t >= 0.15 && t < W.blast && st.after === null) { // chant gauge
        const g = Math.max(0, Math.min(1, (t - 0.15) / (W.rushEnd - 0.15)));
        overlay.push({ kind: "gauge", x: wx, y: ground - 125, dy: -30, value: g, alpha: fade });
        within(0.15, W.blast); label(g >= 1 ? "詠唱完了！" : "詠唱中…", wx, ground - 125, 24, "#fff4d6", undefined, 0, -44);
      }
      if (st.short && t >= 0) { this.circle(ctx, heroX, heroY, 70, "rgba(255,190,90,0.35)"); label("爆裂斜光", heroX, heroY - 60, 40, "#ffe55c", undefined, 0, -50); }
      if (!st.short && t >= W.liftEnd && t < W.blast) { // fireball from the staff
        const tip = this.comboWitchTip(st, A.witch, sx, ground, { x: wx + (A.witch.face === "left" ? -30 : 30), y: ground - 120 }, reducedMotion);
        const u = this.ease((t - W.liftEnd) / (W.blast - W.liftEnd)), x0 = tip.x, y0 = tip.y;
        const x = x0 + (heroX - x0) * u, y = y0 + (heroY - y0) * u - Math.sin(u * Math.PI) * 60, r = 18 + 18 * u;
        if (!reducedMotion) this.comboWitchTrail(ctx, st, u, x, y, x0, y0, heroX, heroY, r);
        const grad = ctx.createRadialGradient?.(x, y, 2, x, y, r * 1.6);
        if (grad) { grad.addColorStop(0, "#fffbe0"); grad.addColorStop(0.4, "#ffb13b"); grad.addColorStop(1, "rgba(255,80,20,0)"); ctx.fillStyle = grad; }
        else ctx.fillStyle = "#ff9a3c";
        ctx.beginPath(); ctx.arc(x, y, r * 1.6, 0, Math.PI * 2); ctx.fill();
      }
      const b = t + (st.after || 0) - W.blast;
      if (!st.short && b >= 0 && b < 1.0) { // big explosion at the lifted hero
        const R = 40 + 200 * this.ease(b / 0.45), a = Math.max(0, 1 - b / 0.9);
        // Let the hero's silhouette reappear before the blast has dispersed.
        ctx.save(); ctx.globalAlpha = a * (1 - 0.62 * this.smoother(b / 0.19));
        const grad = ctx.createRadialGradient?.(heroX, heroY, 4, heroX, heroY, R);
        if (grad) { grad.addColorStop(0, "#ffffff"); grad.addColorStop(0.35, "#ffe27a"); grad.addColorStop(0.7, "#ff7a22"); grad.addColorStop(1, "rgba(200,40,10,0)"); ctx.fillStyle = grad; }
        else ctx.fillStyle = "#ffb13b";
        ctx.beginPath(); ctx.arc(heroX, heroY, R, 0, Math.PI * 2); ctx.fill();
        this.spark(ctx, heroX, heroY, R * 1.25, "rgba(255,240,180,0.55)", b * 2);
        ctx.restore();
        within(0, 0.6, b); if (b < 0.6) label(`${c.specials.BOOST.name}!!`, heroX, heroY - R * 0.55, 54, "#fff3b0", "#7a2a08", 0, -20);
      }
    } else {
      const F = c.comboFighterTimes, f = A.fighter, fx = sx(f.x);
      if (!st.short && !st.skipped && !reducedMotion && st.after === null && t > F.buffEnd && t < F.gone + 0.12) {
        // The hero notices the missing fighter just before the road rumbles.
        within(F.buffEnd, F.gone + 0.12);
        label("えっ！？", heroX, heroY - 82, 37, "#fffdf1", "#351730", 84, -32);
      }
      within(F.arrive, F.buffEnd + 0.15); if (!st.short && t >= F.arrive && t < F.buffEnd + 0.15 && st.after === null) label("強化魔法！", sx(A.witch.x), ground - 125, 30, "#ffd6f2", undefined, 0, -30);
      within(F.buffEnd, F.gone); if (!st.short && t >= F.buffEnd && t < F.gone && st.after === null) label("溜め…！", fx, ground - 130, 30, "#fff4c0", undefined, 0, -24);
      // In the full moving scene, clear the rumble as the fighter rises into view.
      // Keep the same fade if reduced motion changes mid-scene; skipped scenes stay unchanged.
      const clearFighterFace = !st.skipped, rumbleEnd = clearFighterFace ? F.rise : F.upper;
      if (!st.short && t >= F.gone && t < rumbleEnd && st.after === null) { // ゴゴゴ… rumble texts
        const n = Math.min(3, 1 + Math.floor((t - F.gone) / 0.15));
        for (let i = 0; i < n; i++) { within(F.gone + 0.15 * i, clearFighterFace ? F.rise : F.upper + 0.06); label("ゴゴゴ…", sx(st.heroWX) + [-150, 140, -10][i], ground - 20, 40 + 4 * i, "#ffe9b0", "#4a2f12", Math.sin(t * 40 + i) * 3, -30 - 60 * i); }
      }
      const u = t + (st.after || 0) - F.upper;
      if (st.short ? t >= 0 : u >= 0 && u < 1.0) {
        const R = st.short ? 90 : 30 + 600 * this.ease(u / 0.6), a = st.short ? 0.6 : Math.max(0, 1 - u / 0.8);
        ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = "#fffbe6"; ctx.lineWidth = st.short ? 6 : 16 * (1 - Math.min(1, u)); ctx.beginPath(); ctx.arc(heroX, heroY, R, 0, Math.PI * 2); ctx.stroke();
        if (!st.short) { ctx.lineWidth = 8 * (1 - Math.min(1, u)); ctx.beginPath(); ctx.arc(heroX, heroY, R * 0.62, 0, Math.PI * 2); ctx.stroke();
          for (let i = 0; i < 16; i++) { const ang = i * Math.PI / 8 + 0.2; this.line(ctx, [[heroX + Math.cos(ang) * R * 0.5, heroY + Math.sin(ang) * R * 0.5], [heroX + Math.cos(ang) * R * 0.95, heroY + Math.sin(ang) * R * 0.95]], "#ffe680", 5); } }
        this.spark(ctx, heroX, heroY, st.short ? 50 : 90 * Math.max(0.3, 1 - u), "#fff3a0", 0.3);
        ctx.restore();
        if (!st.short && u > F.hitstop && u < 0.6) { // upward speed lines behind the launched hero
          ctx.save(); ctx.globalAlpha = 0.7 * (1 - u / 0.6); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4;
          for (let i = 0; i < 10; i++) { const lx = heroX + ((i * 41) % 160) - 80, y0 = heroY + 30 + (i * 23) % 60; ctx.beginPath(); ctx.moveTo(lx, y0); ctx.lineTo(lx, y0 + 140 + (i % 3) * 40); ctx.stroke(); }
          ctx.restore();
        }
        within(0, 0.75, u); if (st.short || u < 0.75) label(`${c.specials.BOUNCE.name}！！`, heroX, heroY - 70, st.short ? 54 : 72, "#e9ffd8", "#1f4d1c", 0, -90);
      }
    }
    if (st.after === null && !st.short) overlay.push({ kind: "hint", text: "タップでスキップ ▶▶" });
    ctx.restore();
    return overlay;
  },
  // Screen-space texts for the combo scenes: anchors follow the combo camera, sizes grow only a little
  // with the zoom (readable, never huge) and stay inside the canvas.
  // Label envelope (pure): pop in with a damped overshoot over ~0.16 s, ease out over the last 0.12 s. Uniform scale.
  labelLife(t, t0, t1) {
    const a = t - t0, cl = u => Math.max(0, Math.min(1, u)), sm = u => { u = cl(u); return u * u * (3 - 2 * u); };
    if (!(a >= 0)) return { a: 0, s: 1 };
    const inA = sm(a / 0.1), out = 1 - sm((t - (t1 - 0.12)) / 0.12);
    return { a: inA * out, s: 1 + 0.45 * Math.exp(-a * 22) * Math.cos(a * 26) * (a < 0.35 ? 1 : 0) };
  },
  comboOverlay(ctx, items, cam) {
    const c = Hop.CONFIG, z = cam?.w > 0 ? cam.z : 1, k = 1 + 0.18 * (z - 1);
    const map = (x, y) => cam?.w > 0 ? [cam.ax + z * (x - cam.fx), cam.ay + z * (y - cam.fy)] : [x, y];
    for (const it of items) {
      ctx.save();
      if (it.kind === "hint") {
        // The existing flight HUD carries this instruction at readable CSS size.
        ctx.restore(); continue;
      }
      ctx.globalAlpha *= it.alpha ?? 1;
      let [x, y] = map(it.x, it.y); y += (it.dy || 0) * k; x += (it.dx || 0) * k;
      if (it.kind === "gauge") {
        const w = 168 * k, h = 18 * k; x = Math.max(w / 2 + 8, Math.min(c.width - w / 2 - 8, x)); y = Math.max(40 * k, Math.min(c.height - 20, y));
        ctx.fillStyle = "#311533"; ctx.fillRect(x - w / 2, y - h / 2, w, h);
        ctx.fillStyle = it.value >= 1 ? "#fff789" : "#ffab30"; ctx.fillRect(x - w / 2 + 3, y - h / 2 + 3, (w - 6) * it.value, h - 6);
        ctx.strokeStyle = "#fff4d6"; ctx.lineWidth = 2;
        ctx.strokeRect?.(x - w / 2, y - h / 2, w, h);
        ctx.restore(); continue;
      }
      let size = Math.round(it.size * k * (it.scale ?? 1));
      ctx.font = `italic 900 ${size}px system-ui`; ctx.textAlign = "center";
      const maxW = c.width * c.comboLabelMaxW, measured = ctx.measureText?.(it.text)?.width || 0;
      if (measured > maxW) { size = Math.floor(size * maxW / measured); ctx.font = `italic 900 ${size}px system-ui`; }
      ctx.lineWidth = Math.max(4, size / 7); ctx.strokeStyle = it.stroke; ctx.lineJoin = "round";
      const half = measured > 0 ? Math.min(measured, maxW) / 2 + ctx.lineWidth / 2 : size * it.text.length * 0.36;
      x = Math.max(half + 36, Math.min(c.width - half - 36, x)); y = Math.max(size + 8, Math.min(c.height - 16, y));
      const count = it.text.includes(" HIT");
      if (count || it.text.endsWith("!!") || it.text.endsWith("！！")) {
        const l = x - half, r = x + half;
        this.polygon(ctx, [[l - 28, y + 9], [l - 10, y - size * 0.72], [r + 33, y - size * 0.86], [r + 13, y + 7]], count ? "#3b2357" : "rgba(22,17,38,0.79)");
        this.polygon(ctx, [[l - 19, y + 13], [r + 19, y + 8], [r + 10, y + 15], [l, y + 18]], it.color);
      }
      ctx.strokeText(it.text, x, y); ctx.fillStyle = it.color; ctx.fillText(it.text, x, y);
      ctx.restore();
    }
  },
  // Landing / launch dust (display only): six deterministic puffs, no allocation.
  // Landing impact 0..1 from ground impact speed (cycle 15, display only).
  landK(vy) { const c = Hop.CONFIG; return Math.max(0, Math.min(1, ((vy || 0) - 100) / ((c.landImpactFull || 1100) - 100))); },
  // Hard-landing ground ring (cycle 15): a flat ellipse expanding at the hero's feet, hero area only.
  landRing(ctx, x, ground, age) {
    const p = age / 0.35; if (p >= 1) return;
    ctx.save(); ctx.globalAlpha = 0.7 * (1 - p); ctx.strokeStyle = "#fff6dc"; ctx.lineWidth = 4 * (1 - p) + 1;
    ctx.beginPath(); ctx.ellipse(x, ground - 2, 18 + 52 * p, 5 + 9 * p, 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
  },
  // JUST afterglow strength 1..0 (cycle 16, display only): FLYING only, real-time age since the JUST! pop.
  justGlow(visual, g) {
    const at = visual?.justGlowAt, T = Hop.CONFIG.justAfterglowTime || 0;
    if (at == null || !(T > 0) || g.state !== "FLYING") return 0;
    const a = (g.realTime || 0) - at; return a < 0 || a >= T ? 0 : 1 - a / T;
  },
  // AERIAL DOWN dive streaks (cycle 17, display only): four white streaks trailing the hero along its velocity,
  // fading over the effect (p 0..1). Hero area only, no allocation.
  // AERIAL UP kick-off burst (cycle 18, display only): an air ring expanding under the hero + five short rays
  // pushed downward, fading over the effect (p 0..1). Hero area only, no allocation.
  riseBurst(ctx, x, y, p) {
    if (!(p >= 0 && p < 0.6)) return;
    const q = p / 0.6, cy = y + 26 + q * 18;
    ctx.save(); ctx.lineCap = "round";
    ctx.globalAlpha = 0.45 * (1 - q); ctx.strokeStyle = "#1e5f80"; ctx.lineWidth = 7 * (1 - q) + 3;
    ctx.beginPath(); ctx.ellipse(x, cy, 16 + 40 * q, 5 + 10 * q, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.globalAlpha = 0.9 * (1 - q); ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 4 * (1 - q) + 1.5; ctx.stroke();
    for (let i = 0; i < 5; i++) {
      const a = Math.PI / 2 + (i - 2) * 0.38, r0 = 20 + q * 22, r1 = r0 + 18 * (1 - q) + 6;
      ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * r0, cy - 6 + Math.sin(a) * r0 * 0.6); ctx.lineTo(x + Math.cos(a) * r1, cy - 6 + Math.sin(a) * r1 * 0.6); ctx.stroke();
    }
    ctx.restore();
  },
  downReadyCue(ctx, x, y, age) {
    const T = 0.5;
    if (!(age >= 0 && age < T)) return;
    const q = age / T, r = 58 - 30 * q, fade = q < 0.2 ? q / 0.2 : 1 - (q - 0.2) / 0.8;
    ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
    const pass = (color, w, a) => {
      ctx.globalAlpha = a * fade; ctx.strokeStyle = color; ctx.lineWidth = w;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.stroke();
      const cy = y + r + 10 - 6 * q;
      ctx.beginPath(); ctx.moveTo(x - 12, cy - 7); ctx.lineTo(x, cy + 5); ctx.lineTo(x + 12, cy - 7); ctx.stroke();
    };
    pass("#1e5f80", 7, 0.5); pass("#ffffff", 3.5, 0.95); // dark rim so it reads on sky
    ctx.restore();
  },
  diveStreaks(ctx, x, y, vx, vy, p) {
    if (!(p >= 0 && p < 1)) return;
    const sp = Math.hypot(vx, vy) || 1, ux = vx / sp, uy = -vy / sp, nx = -uy, ny = ux, len = 70 * (1 - 0.4 * p);
    ctx.save(); ctx.strokeStyle = "#ffffff"; ctx.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      const o = (i - 1.5) * 11, back = 24 + (i % 2) * 14;
      ctx.globalAlpha = 0.85 * (1 - p); ctx.lineWidth = i % 2 ? 3 : 4;
      ctx.beginPath(); ctx.moveTo(x - ux * back + nx * o, y - uy * back + ny * o); ctx.lineTo(x - ux * (back + len) + nx * o, y - uy * (back + len) + ny * o);
      ctx.strokeStyle = "#1e5f80"; ctx.lineWidth += 3; ctx.globalAlpha *= 0.45; ctx.stroke(); // dark rim so it reads on sky
      ctx.strokeStyle = "#ffffff"; ctx.lineWidth -= 3; ctx.globalAlpha = 0.9 * (1 - p); ctx.stroke();
    }
    ctx.restore();
  },
  // Hero guard ring (display only). Accessibility (2026-10-17 cycle 21): the two guard states were told apart mainly by
  // colour (purple GUARD vs gold 聖護結界). Now also by shape and text: GUARD = one solid ring + "GUARD" tag;
  // 聖護結界 = solid ring + inner dashed ring + "聖護結界" tag. Static (no added motion). Returns the tag text (tests).
  guardCue(ctx, x, y, special) {
    const r = special ? 48 : 39, label = special ? "聖護結界" : "GUARD";
    ctx.save(); ctx.strokeStyle = special ? "#e8b936" : "#9970cc"; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(x, y - 12, r, 0, Math.PI * 2); ctx.stroke();
    if (special) { ctx.lineWidth = 3; ctx.setLineDash([7, 6]); ctx.beginPath(); ctx.arc(x, y - 12, r - 9, 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]); }
    ctx.font = "bold 15px system-ui"; ctx.textAlign = "center"; const w = special ? 76 : 62, ty = y - 12 - r - 14;
    ctx.globalAlpha = 0.85; ctx.fillStyle = special ? "#6b4e0e" : "#4b2d73"; ctx.fillRect(x - w / 2, ty - 12, w, 22);
    ctx.globalAlpha = 1; ctx.fillStyle = "#fffdf2"; ctx.fillText(label, x, ty + 4);
    ctx.restore(); return label;
  },
  guardEndCue(ctx, x, y, age) {
    const T = 0.45;
    if (!(age >= 0 && age < T)) return;
    const q = age / T, r = 48 + 26 * q;
    ctx.save(); ctx.globalAlpha = 0.9 * (1 - q); ctx.lineWidth = 4;
    ctx.strokeStyle = "#6b4e0e"; ctx.lineWidth = 7; ctx.beginPath(); ctx.arc(x, y - 12, r, 0, Math.PI * 2); ctx.stroke(); // dark rim
    ctx.strokeStyle = "#e8b936"; ctx.lineWidth = 3.5; ctx.setLineDash([7, 6]); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
  },
  dustPuffs(ctx, anim, x, ground, age, strength) {
    const p = anim.puff;
    ctx.save(); ctx.fillStyle = "#e9dcb8";
    for (let i = 0; i < 6; i++) {
      Hop.Anim.dust(p, i, 6, age, strength);
      if (p.alpha <= 0) continue;
      ctx.globalAlpha = p.alpha; ctx.beginPath(); ctx.arc(x + p.x, ground + p.y, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  },
  // Final-slide skid dust (2026-10-16 cycle 14, display only): three puffs trailing behind the rolling hero, fading
  // with speed (skid = vx / 600, 0..1; drawn with sqrt so a slow roll still shows). Deterministic in display time, no allocation; hero area only.
  skidDust(ctx, x, ground, t, skid) {
    const k = Math.sqrt(skid); // visible even at low rolling speed, fades to 0 as the hero stops
    ctx.save(); ctx.fillStyle = "#c2a06a"; // earthy tan: reads on both sky and ground
    for (let i = 0; i < 3; i++) {
      const p = (t * 3 + i / 3) % 1;
      ctx.globalAlpha = Math.min(0.85, 0.35 + 0.6 * k) * (1 - p);
      ctx.beginPath(); ctx.arc(x - 16 - p * 56, ground - 6 - p * 16, (7 + p * 14) * (0.7 + 0.3 * k), 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  },
  objectColor(type) { return Hop.CAST[type]?.color || "#304c60"; },
  // Truck exhaust puffs + wheel spin (display only, deterministic in truckAge; called inside the truck transform).
  truckMotion(ctx, tx, ground, truckAge, time, drawWheelLines = true) {
    const k = 1.12, spin = (truckAge < 0 ? 40 : 18 * Math.exp(-4 * truckAge)) * (truckAge + 1) + time * 2;
    ctx.save(); ctx.strokeStyle = "#e8e5d7"; ctx.lineWidth = 3;
    for (const wx of drawWheelLines ? this.WHEELS : []) {
      const cx = tx + wx * k, cy = ground - 12 * k;
      ctx.beginPath(); ctx.moveTo(cx - Math.cos(spin) * 13, cy - Math.sin(spin) * 13); ctx.lineTo(cx + Math.cos(spin) * 13, cy + Math.sin(spin) * 13);
      ctx.moveTo(cx + Math.sin(spin) * 13, cy - Math.cos(spin) * 13); ctx.lineTo(cx - Math.sin(spin) * 13, cy + Math.cos(spin) * 13); ctx.stroke();
    }
    ctx.fillStyle = "#9aa2a8";
    for (let i = 0; i < 3; i++) {
      const a = ((truckAge + 0.4 + i * 0.13) % 0.4) / 0.4; // 0..1 per puff, staggered
      ctx.globalAlpha = 0.45 * (1 - a); ctx.beginPath(); ctx.arc(tx - 126 - a * 34, ground - 22 - a * 16, 5 + a * 9, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  },
  WHEELS: [-80, 12],
  // Speed-line strip behind the hero at high speed (display only; fixed lanes, no allocation).
  // ---- Tempo feedback (display only; reads game + visual, never writes the game) ---------------------------------
  // Screen shake offset: a gentle speed rumble (shakeSpeedFrom..To px/s -> 0..shakeMaxPx/2) plus a decaying kick
  // after a character hit (scaled by the impact), total capped at shakeMaxPx. Deterministic in realTime.
  tempoShake(g, visual) {
    const c = Hop.CONFIG;
    if (!g.tempoEnabled || visual?.reducedMotion || g.state !== "FLYING") return { x: 0, y: 0 };
    const t = g.realTime || 0, v = Math.hypot(g.body.vx, g.body.vy);
    const sp = Math.max(0, Math.min(1, (v - c.shakeSpeedFrom) / (c.shakeSpeedTo - c.shakeSpeedFrom))) * c.shakeMaxPx * 0.5;
    const kick = visual?.kick, ka = kick ? t - kick.at : Infinity;
    const kp = ka < 0.22 ? c.hitShakePx * (0.35 + 0.65 * kick.k) * (1 - ka / 0.22) : 0;
    const a = Math.min(c.shakeMaxPx, sp + kp);
    return a <= 0 ? { x: 0, y: 0 } : { x: a * Math.sin(t * 71.3) * Math.cos(t * 23.1), y: a * Math.sin(t * 57.7 + 1.3) * 0.8 };
  },
  // Full-screen wind streaks that thicken with speed (from 900 px/s; densest at the 2000 px/s cap).
  windLines(ctx, vx, vy, time, alpha = 1) {
    const c = Hop.CONFIG, v = Math.hypot(vx, vy), k = Math.max(0, Math.min(1, (v - 900) / 1100)) * alpha;
    if (k <= 0) return;
    const n = Math.round(6 + 18 * k), ux = vx / v, uy = -vy / v;
    ctx.save(); ctx.strokeStyle = "#ffffff"; ctx.lineCap = "round";
    for (let i = 0; i < n; i++) {
      const r1 = this.lcRand(i * 3 + 1), r2 = this.lcRand(i * 3 + 2), sp = 1.6 + 1.4 * r2;
      const ph = (time * sp + r1) % 1, len = 60 + 180 * k * (0.5 + r2);
      const px = c.width * (1.15 - ph * 1.3), py = 40 + (c.height - 140) * this.lcRand(i * 3 + 3);
      ctx.globalAlpha = (0.12 + 0.28 * k) * Math.sin(Math.PI * ph); ctx.lineWidth = 1.5 + 2 * r1 * k;
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px - ux * len, py - uy * len); ctx.stroke();
    }
    ctx.restore();
  },
  // Pop scale for a text that lands at age a (s): overshoot 1.6 -> 1 in 0.18 s (reduced motion: 1).
  popScale(a, rm) { if (rm) return 1; if (a < 0) return 0; const u = Math.min(1, a / 0.18); return 1 + 0.6 * (1 - u) * (1 - u) - 0.08 * Math.sin(Math.PI * u); },
  tempoText(ctx, text, x, y, size, fill, scale = 1, alpha = 1, rot = 0) {
    if (alpha <= 0 || scale <= 0) return;
    ctx.save(); ctx.globalAlpha = Math.min(1, alpha); ctx.translate(x, y); if (rot) ctx.rotate(rot); ctx.scale(scale, scale);
    ctx.font = `900 ${size}px system-ui, sans-serif`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.lineJoin = "round"; ctx.lineWidth = Math.max(4, size * 0.16); ctx.strokeStyle = "#1a0f08"; ctx.strokeText(text, 0, 0);
    ctx.fillStyle = fill; ctx.fillText(text, 0, 0); ctx.restore();
  },
  tempoOverlay(ctx, g, visual, heroX, heroY) {
    const c = Hop.CONFIG, rm = !!visual?.reducedMotion, now = g.realTime || 0;
    // A long DOWN meter occupies most of the left half on phones. Use the free
    // corner, or the strip below the HUD when the merchant / skip badge is up.
    const compact = visual?.compact, corner = compact && !g.merchant && !(g.timeScale > 1.05);
    const mileX = c.width * (corner ? 0.74 : 0.5), mileY = compact ? (corner ? 63 : 244) : 110;
    for (const f of visual?.fx || []) {
      const a = now - f.at, life = f.kind === "CHAIN" || f.kind === "MILESTONE" || f.kind === "JUST" ? 0.9 : 1.5;
      if (a < 0 || a > life) continue;
      const fade = Math.min(1, (life - a) / 0.3), sc = this.popScale(a, rm);
      if (f.kind === "CHAIN") {
        const n = Math.min(f.n, 12), hue = ["#ffe066", "#ffb340", "#ff7a3d", "#ff4d6d", "#d06bff"][Math.min(4, n - 2)];
        const x = Math.max(120, Math.min(c.width - 120, heroX + 40)), y = Math.max(90, heroY - 120) - (rm ? 0 : a * 30);
        this.tempoText(ctx, `${f.n}HIT!`, x, y, 44 + 5 * n, hue, sc, fade, rm ? 0 : -0.08);
      } else if (f.kind === "MILESTONE") {
        if (visual.fx.some(other => other.kind === "MILESTONE_BIG" && now - other.at < 1.5)) continue;
        this.tempoText(ctx, `${f.meters} m`, mileX, (compact ? mileY : 92) - (rm ? 0 : a * 12), compact ? 48 : 40, "#ffffff", sc * 0.95, fade);
      } else if (f.kind === "MILESTONE_BIG") {
        if (!rm && a < 0.5) { ctx.save(); ctx.globalAlpha = 0.6 * (1 - a / 0.5); ctx.strokeStyle = "#ffe066"; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(mileX, mileY, 40 + a * 360, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
        this.tempoText(ctx, `${f.meters} m!!`, mileX, mileY, compact ? 60 : 74, "#ffe066", compact ? Math.min(1.18, sc) : sc, fade, rm ? 0 : -0.04);
      } else if (f.kind === "JUST") { // near the hero (effect area), same pop as CHAIN
        const x = Math.max(120, Math.min(c.width - 120, heroX)), y = Math.max(90, heroY - 90) - (rm ? 0 : a * 30);
        this.tempoText(ctx, "JUST!", x, y, 60, "#7df9ff", sc, fade, rm ? 0 : -0.08);
      } else if (f.kind === "NEW_RECORD") {
        const y = 200;
        ctx.save(); ctx.globalAlpha = 0.85 * fade; ctx.fillStyle = "#c2410c";
        const w = rm ? c.width : c.width * Math.min(1, a / 0.2); ctx.fillRect((c.width - w) / 2, y - 38, w, 76); ctx.restore();
        this.tempoText(ctx, "NEW RECORD!", c.width / 2, y, 64, "#fff3a0", sc, fade);
      }
    }
    // Fast-forward badge (the hint line says the same in DOM text).
    if (g.state === "FLYING" && g.timeScale > 1.05) {
      ctx.save(); ctx.globalAlpha = Math.min(1, (g.timeScale - 1) * 2); ctx.fillStyle = "#1a0f08cc";
      // "タップで結果へ" only when a tap really finishes the run; the box fits its text (×N was clipped in the air) (cycle 28).
      const tap = g.tapFinishesRun ? g.tapFinishesRun() : g.body.grounded, label = `スキップ ▶▶ ×${Math.round(g.timeScale)}`;
      ctx.font = "900 30px system-ui, sans-serif";
      const tw = ctx.measureText?.(label)?.width, w = Math.max(tap ? 300 : 210, Number.isFinite(tw) ? Math.ceil(tw) + 32 : 0);
      ctx.fillRect(c.width - w - 24, 24, w, tap ? 78 : 48);
      ctx.textAlign = "left"; ctx.textBaseline = "middle"; ctx.fillStyle = "#ffffff";
      ctx.fillText(label, c.width - w - 8, 49);
      if (tap) { ctx.font = "bold 22px system-ui, sans-serif"; ctx.fillStyle = "#ffe066"; ctx.fillText("タップで結果へ", c.width - w - 8, 84); }
      ctx.restore();
    }
  },
  speedLines(ctx, x, y, vx, vy, time) {
    const v = Math.hypot(vx, vy), k = Math.min(1, (v - 1050) / 650);
    if (k <= 0) return;
    const ux = vx / v, uy = -vy / v; // screen direction of travel
    ctx.save(); ctx.strokeStyle = "#ffffff"; ctx.lineCap = "round";
    for (let i = 0; i < 7; i++) {
      const lane = (i - 3) * 11, ph = ((time * 3.1 + i * 0.37) % 1), len = 50 + 70 * k * (1 - ph);
      const bx = x - ux * (40 + ph * 120) - uy * lane, by = y - 12 - uy * (40 + ph * 120) + ux * lane;
      ctx.globalAlpha = 0.5 * k * (1 - ph); ctx.lineWidth = 2 + (i % 2);
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx - ux * len, by - uy * len); ctx.stroke();
    }
    ctx.restore();
  }
};
// ---- Character motion (display only; never reads or writes physics) ----------------------------------------
// Pure pose functions: (out, ..., time inputs, reducedMotion) -> { sx, sy, rot, dx, dy } written into `out`
// (no per-frame allocation). Squash / stretch is whole-sprite and clamped to +-8% (Anim.SCALE_MIN / MAX), so
// the 5-head proportions never change. reducedMotion keeps only a faint breath (amplitude x0.3), no shake /
// spin / wobble / dust / afterimages.
Hop.Anim = {
  SCALE_MIN: 0.92, SCALE_MAX: 1.08, RM: 0.3,
  enabled: true, // false = every pose is the identity (static-geometry tests; a kill switch)
  CAST_ORDER: ["BOOST", "BOUNCE", "BRAKE", "ANGLE", "DASH", "GUARD", "STOPPER", "SPECIAL_ONLY"],
  // Per-character idle flavour: breath period (s), bob px, sway rad, hop (1 = little hops), float (1 = hover).
  CAST_STYLE: {
    BOOST: { period: 2.2, bob: 3, sway: 0.03, hop: 0, float: 1 },        // witch: floaty hover
    BOUNCE: { period: 0.9, bob: 2, sway: 0, hop: 1, float: 0 },          // fighter: light footwork hops
    BRAKE: { period: 1.6, bob: 1, sway: 0.05, hop: 0, float: 0 },        // thief: sly sway
    ANGLE: { period: 1.2, bob: 2, sway: 0.08, hop: 0, float: 0 },        // jester: rocking
    DASH: { period: 2.0, bob: 1, sway: 0.015, hop: 0, float: 0 },        // warrior: heavy, steady breath
    GUARD: { period: 2.6, bob: 2.5, sway: 0.02, hop: 0, float: 1 },      // sage: calm hover
    STOPPER: { period: 2.4, bob: 1.5, sway: 0.025, hop: 0, float: 0 },   // priest: gentle prayer sway
    SPECIAL_ONLY: { period: 1.4, bob: 2, sway: 0.04, hop: 0, float: 0 }  // merchant: cheerful swing
  },
  clampScale(v) { return v < this.SCALE_MIN ? this.SCALE_MIN : v > this.SCALE_MAX ? this.SCALE_MAX : v; },
  reset(out) { out.sx = 1; out.sy = 1; out.rot = 0; out.dx = 0; out.dy = 0; return out; },
  finish(out) { out.sx = this.clampScale(out.sx); out.sy = this.clampScale(out.sy); return out; },
  easeOutCubic(p) { p = p < 0 ? 0 : p > 1 ? 1 : p; return 1 - (1 - p) * (1 - p) * (1 - p); },
  // Landing settle: 1 at impact (squash), a damped overshoot past 0 (stretch), continuous 0 at 0.5 s.
  settle(a) { return a >= 0.5 ? 0 : Math.exp(-7 * a) * Math.cos(19 * a) * (1 - a / 0.5); },
  // Hero. ev: { launchAge, hitAge, hitDir, landAge, specialAge } (seconds since the event, Infinity = none).
  // wobble (0..1) scales the flight flutter (Sprites.tiltWeight: 0 while GROUND_BOUNCE plays upright).
  hero(out, state, t, ev, rm, wobble = 1) {
    this.reset(out); if (!this.enabled) return out;
    const amp = rm ? this.RM : 1, TAU = Math.PI * 2;
    if (state === "READY" || state === "AIM_ANGLE") {
      const b = Math.sin(TAU * t / 1.8) * amp;
      out.sy = 1 + 0.025 * b; out.sx = 1 - 0.015 * b;
      const blink = (t % 3.2) / 0.14; // quick blink-style nod every 3.2 s
      if (!rm && blink < 1) out.dy = 2.5 * Math.sin(Math.PI * blink);
    } else if (state === "AIM_POWER") {
      // Anticipation: crouch (ease in) and a nervous tremble.
      const k = this.easeOutCubic(t / 0.25) * amp;
      out.sy = 1 - 0.05 * k; out.sx = 1 + 0.04 * k;
      if (!rm) out.dx = 1.2 * Math.sin(t * 55);
    } else if (state === "FLYING") {
      if (!rm) { out.rot = 0.07 * wobble * Math.sin(t * 9); out.sy = 1 + 0.02 * Math.sin(t * 14); out.sx = 1 - 0.012 * Math.sin(t * 14); } // cape-flutter wobble
      const la = ev.launchAge;
      if (la < 0.07) { const k = Math.sin(Math.PI * 0.5 * (1 - la / 0.07)) * amp; out.sy -= 0.06 * k; out.sx += 0.05 * k; } // anticipation squash
      else if (la < 0.37) { const k = Math.sin(Math.PI * Math.min(1, (la - 0.07) / 0.06) * 0.5) * (1 - (la - 0.07) / 0.3) * amp; out.sy += 0.08 * k; out.sx -= 0.06 * k; } // launch stretch
      if (ev.hitAge < 0.55) {
        const a = ev.hitAge;
        if (a < 0.07) { // hit-stop: squash + shake
          out.sy = 1 - 0.07 * amp; out.sx = 1 + 0.07 * amp;
          if (!rm) out.dx = 3.5 * Math.sin(a * 320);
        } else { // comic spin and follow-through stretch
          const p = (a - 0.07) / 0.48, f = this.HIT_FLAVOR[ev.hitType] || this.HIT_FLAVOR.DEFAULT;
          if (!rm) { out.rot += TAU * f.turns * this.easeOutCubic(p) * (ev.hitDir < 0 ? -1 : 1); out.dx += f.dx * Math.sin(Math.PI * p); out.dy += f.dy * Math.sin(Math.PI * p); }
          out.sy = 1 + f.st * (1 - p) * amp; out.sx = 1 - f.st * 0.8 * (1 - p) * amp;
        }
      }
      if (ev.effAge < 0.5) this.heroEffect(out, ev.effKind, ev.effAge / 0.5, amp, rm); // AERIAL UP / DOWN, BOOST, DASH, BOUNCE poses
      if (ev.skid > 0 && !rm) { out.rot += -0.16 * ev.skid + 0.05 * ev.skid * Math.sin(t * 40); out.dy += 1.5 * ev.skid * Math.abs(Math.sin(t * 31)); } // ground skid / tumble
      if (ev.landAge < 0.5) { const q = this.settle(ev.landAge) * amp * (0.6 + 0.8 * (ev.landK ?? 0.5)); out.sy = 1 - 0.08 * q; out.sx = 1 + 0.07 * q; } // squash scales with impact (cycle 15) // squash, overshoot, settle
      if (ev.specialAge < 0.6) { const s = 1 + 0.08 * Math.sin(Math.PI * ev.specialAge / 0.6) * amp; out.sx *= s; out.sy *= s; }
    } else if (state === "RESULT") {
      const b = Math.sin(TAU * t / 2.4) * amp;
      out.sy = 1 + 0.015 * b; out.sx = 1 - 0.01 * b;
      if (!rm) {
        if (ev.tier === 2) { out.dy = -7 * Math.abs(Math.sin(Math.PI * t / 0.6)); out.rot = 0.06 * Math.sin(TAU * t / 1.2); } // far: victory hops
        else if (ev.tier === 1) { out.dy = -3 * (1 + Math.sin(TAU * t / 0.9)); out.rot = -0.04; }                            // mid: proud chest-out bob
        else { out.dy = -1.5 * (1 + Math.sin(TAU * t / 1.2)); out.rot = 0.05 * Math.sin(TAU * t / 3.6); }                      // short: relaxed bob, sheepish sway
      }
      if (ev.landAge < 0.5) { const q = this.settle(ev.landAge) * amp; out.sy -= 0.07 * q; out.sx += 0.06 * q; }
    }
    return this.finish(out);
  },
  // Hit flavour by character: spin turns, stretch, and a sideways / vertical nudge (px) during the follow-through.
  HIT_FLAVOR: {
    BOOST: { turns: 1, st: 0.07, dx: 10, dy: -6 }, BOUNCE: { turns: 1, st: 0.08, dx: 0, dy: -12 }, BRAKE: { turns: -0.5, st: 0.03, dx: -10, dy: 4 },
    ANGLE: { turns: 2, st: 0.05, dx: 0, dy: -4 }, DASH: { turns: 1.5, st: 0.08, dx: 14, dy: 0 }, GUARD: { turns: 0.5, st: 0.04, dx: 0, dy: -8 },
    STOPPER: { turns: -1, st: 0.04, dx: -6, dy: 0 }, SPECIAL_ONLY: { turns: 1, st: 0.06, dx: 4, dy: -10 }, DEFAULT: { turns: 1, st: 0.06, dx: 0, dy: 0 }
  },
  // Hero flight-effect pose, p 0..1 over 0.5 s.
  heroEffect(out, kind, p, amp, rm) {
    const s = Math.sin(Math.PI * p);
    if (kind === "UP") { out.sy *= 1 + 0.06 * s * amp; out.sx *= 1 - 0.04 * s * amp; if (!rm) { out.dy -= 6 * s; out.rot -= 0.15 * s; } }        // AERIAL UP: reach up
    else if (kind === "DOWN") { out.sy *= 1 - 0.05 * s * amp; out.sx *= 1 + 0.04 * s * amp; if (!rm) { out.rot += 0.4 * s; out.dy += 4 * s; } } // AERIAL DOWN: dive tuck
    else if (kind === "BOOST") { out.sx *= 1 + 0.06 * s * amp; out.sy *= 1 - 0.04 * s * amp; if (!rm) out.rot += 0.22 * s; }                    // BOOST: streamline forward
    else if (kind === "DASH") { if (!rm) { out.dx += 8 * Math.sin(Math.PI * 2 * p) * (1 - p); out.rot += 0.3 * s; } }                           // DASH: lunge
    else if (kind === "BOUNCE") { const q = p < 0.3 ? p / 0.3 : 1 - (p - 0.3) / 0.7; out.sy *= 1 - 0.06 * q * amp + 0.05 * s * amp; out.sx *= 1 + 0.05 * q * amp; } // BOUNCE: squash, pop
    return out;
  },
  // Roadside character. ready = a READY target (anticipation pose), recoilAge = s since it was used.
  // near (display only, -1..1): hero proximity from Smooth.near; > 0 approaching (lean away + flinch), < 0 just passed (look after it).
  // sp = s since the last SPECIAL near it (Infinity = none), over (-1..1) = hero overhead (sign = side), seed = display seed.
  cast(out, type, t, ready, recoilAge, rm, near = 0, sp = Infinity, over = 0, seed = 0) {
    this.reset(out); if (!this.enabled) return out;
    const st = this.CAST_STYLE[type] || this.CAST_STYLE.DASH, amp = rm ? this.RM : 1, TAU = Math.PI * 2;
    const idx = this.CAST_ORDER.indexOf(type), ph = (idx < 0 ? 0 : idx) * 0.7;
    const b = Math.sin(TAU * t / st.period + ph);
    out.sy = 1 + 0.02 * b * amp; out.sx = 1 - 0.012 * b * amp;
    if (!rm) {
      out.rot = st.sway * Math.sin(TAU * t / (st.period * 1.7) + ph);
      if (st.float) out.dy = -st.bob * (1 + Math.sin(TAU * t / st.period + ph));
      else if (st.hop) out.dy = -st.bob * 2 * Math.abs(Math.sin(Math.PI * t / st.period + ph));
      else out.dy = -st.bob * 0.5 * (1 + b);
    }
    if (ready) { // ready pose: crouch, lean toward the incoming hero (left) and bounce on the toes
      out.sy = 1 - 0.04 * amp; out.sx = 1 + 0.03 * amp;
      if (!rm) { out.rot = -0.06 + 0.02 * Math.sin(t * 8); out.dy = -3 * Math.abs(Math.sin(t * 7)); }
    }
    if (!ready && recoilAge >= this.HIT_T && sp >= this.SP_T && !rm) this.fidget(out, type, t, seed); // occasional idle fidget
    if (over && !rm && recoilAge >= this.HIT_T) { const w = over < 0 ? -over : over; out.rot = out.rot * (1 - w) - 0.12 * over; out.dy -= 2 * w; out.sy += 0.015 * w; } // look up and track the hero overhead
    if (recoilAge < this.HIT_T) this.castHit(out, type, recoilAge / this.HIT_T, amp, rm); // per-character hit reaction
    else if (sp < this.SP_T) this.castSpecial(out, type, sp / this.SP_T, amp, rm); // per-character reaction to a nearby SPECIAL
    if (near && !rm) { out.rot += near > 0 ? 0.11 * near : 0.06 * near; out.dy -= 3 * Math.abs(near); out.dx += near > 0 ? 3 * near : 0; }
    return this.finish(out);
  },
  // Hero overhead weight (-1..1): high above and within ~350 px; sign = which side the hero is on.
  overhead(dx, heroY) { if (heroY < 220 || dx < -350 || dx > 350) return 0; const h = Math.min(1, (heroY - 220) / 200); return (dx / 350) * h; },
  HIT_T: 0.6, SP_T: 0.8, FIDGET_EVERY: 3.5, FIDGET_T: 0.6,
  // Display-only hash RNG in [0,1) (never the game RNG): per-object seed x slot index.
  drand(seed, i) { let h = Math.imul((seed | 0) ^ 0x9e3779b9, 0x85ebca6b) ^ Math.imul(i | 0, 0xc2b2ae35); h ^= h >>> 15; h = Math.imul(h, 0x27d4eb2d); h ^= h >>> 13; return (h >>> 0) / 4294967296; },
  seedOf(object) { return object ? Math.round(object.x * 7) ^ 0x5bd1e995 : 0; },
  // Every FIDGET_EVERY s slot, ~60% of slots play a short per-character fidget at a random offset (deterministic).
  fidget(out, type, t, seed) {
    const slot = Math.floor(t / this.FIDGET_EVERY), r = this.drand(seed, slot);
    if (r > 0.6) return out;
    const start = slot * this.FIDGET_EVERY + this.drand(seed, slot + 7919) * (this.FIDGET_EVERY - this.FIDGET_T), p = (t - start) / this.FIDGET_T;
    if (p < 0 || p >= 1) return out;
    const s = Math.sin(Math.PI * p), TAU = Math.PI * 2;
    switch (type) {
      case "BOOST": out.rot += 0.08 * Math.sin(TAU * p); out.dy -= 4 * s; break;                   // witch: little broom-float lift
      case "BOUNCE": out.dx += 4 * Math.sin(TAU * 2 * p); out.dy -= 3 * Math.abs(Math.sin(TAU * p)); break; // fighter: shadow-box shuffle
      case "BRAKE": out.dx -= 5 * s; out.rot -= 0.07 * s; break;                                  // thief: glance back over the shoulder
      case "ANGLE": out.rot += 0.18 * Math.sin(TAU * p); break;                                    // jester: head-tilt wiggle
      case "DASH": out.sy *= 1 + 0.03 * s; out.sx *= 1 + 0.03 * s; break;                         // warrior: chest-out flex (uniform)
      case "GUARD": out.dy -= 5 * s; break;                                                       // sage: slow levitate
      case "STOPPER": out.rot -= 0.06 * s; out.dy += 1.5 * s; break;                              // priest: small bow
      default: out.dy -= 6 * Math.abs(Math.sin(TAU * p)); break;                                  // merchant: double hop
    }
    return out;
  },
  // Per-character hit reaction, p 0..1 over HIT_T. Reduced motion: squash only (faint).
  castHit(out, type, p, amp, rm) {
    const k = 1 - p, d = k * k, TAU = Math.PI * 2, s = Math.sin(Math.PI * p);
    out.sx = 1 + 0.05 * d * amp; out.sy = 1 - 0.06 * d * amp; out.rot = 0; out.dx = 0; out.dy = 0;
    if (rm) return out;
    switch (type) {
      case "BOOST": out.rot = TAU * this.easeOutCubic(p) * 0.5 * Math.sin(Math.PI * p); out.dy = -10 * s; out.dx = 6 * d; break;   // witch: staff twirl lift
      case "BOUNCE": out.dy = -14 * s; out.rot = -0.2 * s; out.sx = 1 - 0.03 * s * amp; out.sy = 1 + 0.06 * s * amp; break;         // fighter: fist-pump jump
      case "BRAKE": out.dx = 22 * s; out.dy = 6 * s; out.rot = 0.3 * s; out.sy = 1 - 0.07 * s * amp; break;                         // thief: duck and dodge sideways
      case "ANGLE": out.rot = TAU * this.easeOutCubic(p); out.dy = -18 * s; out.dx = 10 * s; break;                                  // jester: cartwheel spin
      case "DASH": out.dx = 3 * Math.sin(p * 60) * d; out.sx = 1 + 0.07 * d * amp; out.sy = 1 - 0.07 * d * amp; break;               // warrior: plants and braces (shudder)
      case "GUARD": out.dx = 8 * d; out.dy = -12 * this.easeOutCubic(p) * k; out.rot = 0.05 * s; out.sy = 1; out.sx = 1; break;      // sage: calm float-up
      case "STOPPER": out.rot = -0.22 * s; out.dy = 4 * Math.abs(Math.sin(TAU * p)); out.dx = 6 * d; break;                          // priest: deep bow / prayer bob
      default: out.dy = -8 * Math.abs(Math.sin(TAU * 1.5 * p)) * k; out.rot = 0.1 * Math.sin(TAU * 3 * p) * k; out.dx = 8 * d; break; // merchant: coin-counting bounce
    }
    return out;
  },
  // Per-character reaction to a SPECIAL near it (hero within ~700 px), p 0..1 over SP_T.
  castSpecial(out, type, p, amp, rm) {
    const s = Math.sin(Math.PI * p), TAU = Math.PI * 2;
    if (rm) { const u = 1 + 0.02 * s * amp; out.sx *= u; out.sy *= u; return out; }
    switch (type) {
      case "BOOST": out.rot += 0.25 * Math.sin(TAU * 2 * p) * s; out.dy -= 6 * s; break;          // witch: staff twirl
      case "BOUNCE": out.dy -= 10 * Math.abs(Math.sin(TAU * p)); out.rot -= 0.12 * s; break;      // fighter: fist pump x2
      case "BRAKE": out.dx -= 14 * s; out.dy += 4 * s; out.sy *= 1 - 0.05 * s; break;             // thief: ducks back
      case "ANGLE": out.rot += TAU * this.easeOutCubic(p); out.dy -= 12 * s; break;               // jester: celebratory spin
      case "DASH": out.sx *= 1 + 0.04 * s; out.sy *= 1 + 0.04 * s; out.dx += 1.5 * Math.sin(p * 50) * s; break; // warrior: plants, braces
      case "GUARD": out.dy -= 14 * s; out.rot += 0.03 * Math.sin(TAU * p); break;                 // sage: calm float-up
      case "STOPPER": out.rot -= 0.12 * Math.abs(Math.sin(TAU * p)); out.dy += 3 * Math.abs(Math.sin(TAU * p)); break; // priest: prayer bobs
      default: out.dy -= 7 * Math.abs(Math.sin(TAU * 2 * p)); out.rot += 0.08 * Math.sin(TAU * 4 * p); break; // merchant: coin-count bounce
    }
    return out;
  },
  // Truck: engine idle shimmy, revving on AIM_POWER, launch recoil + damped suspension bounce. No scaling.
  truck(out, state, t, launchAge, rm) {
    this.reset(out); if (!this.enabled) return out;
    if (rm) return out;
    if (state === "READY" || state === "AIM_ANGLE") out.dy = 0.8 * Math.sin(t * 34);
    else if (state === "AIM_POWER") { out.dy = 1.6 * Math.sin(t * 52); out.dx = -1.5 + Math.sin(t * 23); }
    if (launchAge >= 0 && launchAge < 0.5) {
      const e = Math.exp(-7 * launchAge);
      out.dx = -14 * e; out.dy = -6 * e * Math.cos(launchAge * 24); out.rot = -0.035 * e * Math.sin(launchAge * 24);
      if (launchAge > 0.12) { const u = (launchAge - 0.12) / 0.38, h = Math.sin(Math.PI * Math.min(1, u * 1.6)); // after-impact hop + skid
        out.dy -= 5 * h * (1 - u); out.rot += 0.03 * h * (1 - u); out.dx += 1.5 * Math.sin(launchAge * 70) * (1 - u); }
    }
    return out;
  },
  // Dust puff i (0..count-1) at age a: writes { x, y, r, alpha } relative to the impact point. Deterministic.
  dust(out, i, count, a, strength) {
    const p = a / 0.45, side = i % 2 ? 1 : -1, lane = (i >> 1) + 1;
    const ease = this.easeOutCubic(p);
    out.x = side * (8 + lane * 13 * strength) * (0.3 + ease);
    out.y = -3 - lane * 4 * ease * strength;
    out.r = (5 + lane * 2) * (0.6 + ease) * strength;
    out.alpha = p >= 1 ? 0 : 0.55 * (1 - p);
    return out;
  },
  // Per-frame event tracker (display cache only). Returns the ev object (reused).
  // The cache lives in a WeakMap keyed by visual, so draw never mutates game or visual.
  cache: new WeakMap(),
  track(g, visual) {
    let a = this.cache.get(visual);
    if (!a) this.cache.set(visual, a = { ev: { launchAge: Infinity, hitAge: Infinity, hitDir: 1, landAge: Infinity, specialAge: Infinity, effAge: Infinity, effKind: null, hitType: null, skid: 0, tier: 0 },
      bounces: 0, landAt: -Infinity, landX: 0, landV: 0, contact: null, hitAt: -Infinity, hitDir: 1, specials: 0, specialAt: -Infinity, state: null, used: new WeakMap(), pose: {}, puff: {},
      effect: null, effAt: -Infinity, effKind: null, hitType: null, specialX: 0 });
    const t = g.phaseTime, b = g.body;
    // A new body owns a new run, even if QA switches directly between flights.
    if (a.body !== b || t < a.time) {
      a.body = b; a.state = null; a.contact = a.effect = a.effKind = a.hitType = null;
      a.hitAt = a.landAt = a.effAt = a.specialAt = -Infinity;
    }
    a.time = t;
    if (a.state !== g.state) {
      if (a.state === "FLYING" && g.state === "RESULT") { a.landAt = t; a.landX = b.x; a.landV = 0.6; }
      else if (g.state !== "FLYING") { a.landAt = -Infinity; a.hitAt = -Infinity; a.specialAt = -Infinity; }
      a.state = g.state; a.bounces = b.bounces; a.specials = g.specialSuccesses;
    }
    if (b.bounces > a.bounces) { const k = Hop.Graphics.landK(g.lastImpactVy ?? Math.abs(b.vy) / (Hop.CONFIG.restitution || 0.5)); a.landAt = t; a.landX = b.x; a.landV = 0.45 + 1.05 * k; a.landK = k; a.landHard = (g.lastImpactVy || 0) >= Hop.CONFIG.landImpactHard; }
    if (b.bounces > a.bounces || b.grounded || (g.contact && g.contact !== a.contact)) {
      a.effAt = -Infinity; a.effKind = null;
    }
    a.bounces = b.bounces;
    if (g.contact && g.contact !== a.contact) { a.hitAt = t; a.hitDir = b.vy > 0 ? -1 : 1; }
    if (g.specialSuccesses > a.specials) { a.specialAt = t; a.specialX = b.x; }
    if (g.contact && g.contact !== a.contact) a.hitType = String(g.contact.label).split(" ")[0];
    const fx = g.effect, fk = fx && fx !== a.effect ? (fx.label === "AERIAL UP" ? "UP" : fx.label === "AERIAL DOWN" ? "DOWN" : fx.label === "BOUND BOOST" ? "BOUNCE" : null) : null;
    if (fk) { a.effAt = t; a.effKind = fk; }
    else if (g.contact && g.contact !== a.contact && (a.hitType === "BOOST" || a.hitType === "DASH" || a.hitType === "BOUNCE")) { a.effAt = t; a.effKind = a.hitType; }
    a.effect = fx;
    a.specials = g.specialSuccesses;
    const ev = a.ev;
    ev.launchAge = Math.max(0, t - visual.launchAt); ev.hitAge = Math.max(0, t - a.hitAt); ev.hitDir = a.hitDir;
    a.contact = g.contact;
    ev.landAge = Math.max(0, t - a.landAt); ev.landK = a.landK ?? 0.5; ev.specialAge = Math.max(0, t - a.specialAt);
    ev.effAge = Math.max(0, t - a.effAt); ev.effKind = a.effKind; ev.hitType = a.hitType;
    ev.skid = g.state === "FLYING" && b.grounded && !b.stopped && b.vx > 0 ? Math.min(1, b.vx / 600) : 0;
    const m = g.finalDistance ?? 0; ev.tier = m >= 400 ? 2 : m >= 150 ? 1 : 0;
    if (!Number.isFinite(ev.launchAge)) ev.launchAge = Infinity;
    return a;
  },
  // Seconds since a SPECIAL fired within 700 px of this object (display only).
  specialNear(a, object, t) { return a.ev.specialAge < this.SP_T && Math.abs(object.x - a.specialX) < 700 ? a.ev.specialAge : Infinity; },
  usedAge(a, object, t) {
    if (!object.used) { a.used.delete(object); return Infinity; }
    let at = a.used.get(object);
    if (at === undefined || at > t) { at = t; a.used.set(object, at); }
    return t - at;
  }
};

// Smooth display helpers (pure easing / spring math + a per-visual display cache). Display only: reads game state,
// never writes it, so physics steps, RNG, distances and results are identical with or without smoothing.
Hop.Smooth = {
  BLEND: 0.12,  // s, pose cross-fade on a state change
  FADE: 0.11,   // s, sprite clip cross-fade
  CAM_W: 10, CAM_WY: 14, CAM_Y_LAG: 90, LOOK_K: 0.06, LOOK_MAX: 100, ROT_RATE: 12,
  lerp(a, b, u) { return a + (b - a) * u; },
  clamp01(u) { return u < 0 ? 0 : u > 1 ? 1 : u; },
  smoothstep(u) { u = this.clamp01(u); return u * u * (3 - 2 * u); },
  easeInOutCubic(u) { u = this.clamp01(u); return u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2; },
  easeOutCubic(u) { u = this.clamp01(u); return 1 - (1 - u) ** 3; },
  wrapAngle(a) { return Math.atan2(Math.sin(a), Math.cos(a)); },
  // Critically damped spring, exact for any dt (stable for tab-return spikes; no overshoot from rest).
  spring(st, key, target, w, dt) {
    const y = st[key] - target, v = st[key + "V"], e = Math.exp(-w * dt), j = (v + w * y) * dt;
    st[key] = target + (y + j) * e; st[key + "V"] = (v - w * j) * e;
  },
  // Interpolated body position (fixed step + alpha): between the previous and the current physics step.
  interp(g, out) {
    const a = g.state === "FLYING" && Number.isFinite(g.renderAlpha) ? g.renderAlpha : 1;
    const px = Number.isFinite(g.renderPrevX) ? g.renderPrevX : g.body.x, py = Number.isFinite(g.renderPrevY) ? g.renderPrevY : g.body.y;
    out.bx = px + (g.body.x - px) * a; out.by = py + (g.body.y - py) * a; return out;
  },
  // Roadside reaction weight from the hero's offset (dx = hero - character, world px) and height.
  near(dx, heroY) {
    if (heroY > 260 || dx < -420 || dx > 420) return 0;
    const h = 1 - Math.max(0, heroY) / 260, q = dx / 160; // continuous: 0 when overhead, + approaching, - just passed
    return -Math.tanh(dx / 55) * Math.exp(-q * q) * h;
  },
  cache: new WeakMap(),
  frame(g, visual) {
    let d = this.cache.get(visual);
    const c = Hop.CONFIG, rm = !!visual.reducedMotion || !Hop.Anim.enabled;
    if (!d) this.cache.set(visual, d = { camX: g.cameraX, camXV: 0, camY: g.cameraY, camYV: 0, look: 0, lookV: 0, rot: 0, bx: 0, by: 0, time: 0, lastTime: -1,
      state: null, blendAt: -Infinity, from: { sx: 1, sy: 1, rot: 0, dx: 0, dy: 0 }, last: { sx: 1, sy: 1, rot: 0, dx: 0, dy: 0 },
      layer: { asset: null, time: 0, scale: 1 }, prevLayer: { asset: null, time: 0, scale: 1 }, fadeAt: -Infinity, fade: { asset: null, time: 0, scale: 1, alpha: 0 }, rm });
    const time = Number.isFinite(g.displayTime) ? g.displayTime : g.phaseTime;
    const dt = d.lastTime < 0 ? 0 : Math.max(0, Math.min(0.1, time - d.lastTime));
    d.lastTime = time; d.time = time; d.rm = rm;
    this.interp(g, d); const px = d.bx, py = d.by;
    const prelaunch = g.state === "READY" || g.state === "AIM_ANGLE" || g.state === "AIM_POWER";
    const look = rm || g.state !== "FLYING" ? 0 : Math.min(this.LOOK_MAX, Math.max(0, g.body.vx * this.LOOK_K));
    const tx = Math.max(0, c.launchX + px - c.cameraAnchorX), ty = Math.max(0, py - (c.groundY - 160));
    if (prelaunch || dt === 0 && d.state === null) { d.camX = g.cameraX; d.camXV = 0; d.camY = g.cameraY; d.camYV = 0; d.look = 0; d.lookV = 0; }
    else {
      this.spring(d, "look", look, 4, dt);
      this.spring(d, "camX", Math.max(0, tx + d.look), this.CAM_W, dt);
      this.spring(d, "camY", ty, this.CAM_WY, dt);
      if (d.camY < ty - this.CAM_Y_LAG) { d.camY = ty - this.CAM_Y_LAG; d.camYV = Math.max(0, d.camYV); } // keep a high shot on screen
      if (d.camY < 0) { d.camY = 0; d.camYV = 0; }
    }
    // Tilt from velocity, eased toward its target (impulses / bounces no longer snap the sprite).
    const tilt = Hop.Sprites?.tiltWeight ? Hop.Sprites.tiltWeight(visual, g.phaseTime) : 1;
    const target = g.state === "FLYING" && !rm && tilt > 0 ? Math.max(-0.7, Math.min(0.7, -g.body.vy / 1200)) * tilt : 0;
    d.rot = prelaunch || dt === 0 && d.state === null ? target : d.rot + (target - d.rot) * (1 - Math.exp(-this.ROT_RATE * dt));
    if (g.state !== d.state) { if (d.state !== null) { Object.assign(d.from, d.last); d.blendAt = time; } d.state = g.state; }
    Hop.Graphics.lastDisplay = d.out || (d.out = {});
    const o = d.out; o.heroX = c.launchX + px - d.camX; o.heroY = c.groundY + d.camY - c.playerRadius - py; o.camX = d.camX; o.camY = d.camY; o.rot = d.rot;
    return d;
  },
  // Cross-fade the hero pose from the last drawn pose for BLEND s after a state change (writes into pose).
  blendPose(d, pose, state) {
    const u = this.easeInOutCubic((d.time - d.blendAt) / this.BLEND);
    if (u < 1) {
      const f = d.from;
      pose.sx = this.lerp(f.sx, pose.sx, u); pose.sy = this.lerp(f.sy, pose.sy, u); pose.dx = this.lerp(f.dx, pose.dx, u); pose.dy = this.lerp(f.dy, pose.dy, u);
      pose.rot = this.lerp(this.wrapAngle(f.rot), this.wrapAngle(pose.rot), u);
    }
    const l = d.last; l.sx = pose.sx; l.sy = pose.sy; l.rot = this.wrapAngle(pose.rot); l.dx = pose.dx; l.dy = pose.dy;
    return pose;
  },
  // Sprite clip bookkeeping: remember the first layer drawn this frame; a different asset starts a fade.
  noteLayer(d, layer) {
    if (d.layerNoted === d.time) return; d.layerNoted = d.time;
    const cur = d.layer;
    if (cur.asset && cur.asset !== layer.asset) { Object.assign(d.prevLayer, cur); d.fadeAt = d.time; }
    cur.asset = layer.asset; cur.time = layer.time; cur.scale = layer.scale;
  },
  layerFade(d) {
    if (d.rm || !d.prevLayer.asset || d.state === "READY" || d.state === "AIM_ANGLE" || d.state === "AIM_POWER") return null;
    const u = (d.time - d.fadeAt) / this.FADE;
    if (u >= 1 || u < 0) return null;
    const f = d.fade; f.asset = d.prevLayer.asset; f.time = d.prevLayer.time; f.scale = d.prevLayer.scale; f.alpha = 1 - this.smoothstep(u);
    return f;
  }
};

// Articulated reactions. The approved HD cells have a single held drawing per
// action. Cut only the free ends at a fold, cuff or seam in that drawing.
// [channel, jointX, jointY, overlap ink, radius, contour in source pixels].
// The pivot and screen scale still come from the original layer.
Hop.Comedy = {
  cache: new WeakMap(),
  cuts: {
    BOOST: [
      ["hand",195,127,"#aa5d22",6,[186,122,194,33,237,34,216,128,192,264,179,260,199,135,186,144]],
      ["arm",107,118,"#ce4a0b",7,[57,93,99,92,116,108,107,129,62,131]],
      ["head",146,85,"#ac3430",6,[73,2,206,3,198,54,170,69,163,86,136,85,125,73,85,84]]
    ],
    BOUNCE: [
      ["arm",119,104,"#ffbd8b",6,[85,83,109,83,119,85,125,105,111,135,91,135]],
      ["hand",171,108,"#f5bc95",6,[150,98,165,88,184,109,186,141,161,126]],
      ["head",141,86,"#61374b",5,[89,25,215,25,208,95,167,86,146,91,122,83,103,82,95,100]]
    ],
    BRAKE: [
      ["hand",183,131,"#e4af72",5,[173,125,186,123,222,151,230,254,186,247,193,166,183,153]],
      ["arm",111,120,"#e3b482",5,[42,178,95,128,108,109,122,116,104,164,55,205]]
    ],
    DASH: [
      ["arm",117,131,"#a43928",5,[28,224,87,146,114,123,121,132,111,169,57,238,34,239]],
      ["hand",176,122,"#b47a44",6,[162,115,189,106,221,126,208,179,180,171,164,152]]
    ],
    GUARD: [
      ["hand",184,135,"#c8b687",6,[170,125,198,130,219,143,197,155,185,159,171,147]],
      ["arm",98,128,"#f2dfc3",6,[52,38,108,35,96,112,113,122,102,145,90,139,112,268,100,264,76,123]]
    ],
    STOPPER: [
      ["hand",189,129,"#cd7027",6,[182,112,194,118,194,30,231,34,199,269,188,263,199,133,184,136]],
      ["head",147,87,"#102454",6,[108,6,191,10,179,80,152,95,119,85]]
    ],
    SPECIAL_ONLY: [
      ["arm",111,118,"#e8ad6a",6,[70,56,118,55,124,87,116,107,121,115,111,137,72,114]],
      ["head",147,85,"#a42952",5,[104,29,193,26,172,65,156,90,129,84]]
    ],
    HIT: [
      ["tail",126,161,"#a31852",13,[54,119,115,129,136,154,128,175,122,200,118,210,92,194,54,196]],
      ["arm",139,144,"#e3c591",6,[115,108,166,97,163,128,149,139,142,152,131,153,120,144]],
      ["hand",211,159,"#f7e5be",7,[209,151,219,104,250,102,244,179,208,172,201,166]],
      ["leg",119,227,"#e5c994",11,[48,196,86,194,109,207,118,215,125,226,119,248,58,253]],
      ["boot",183,235,"#693715",12,[124,270,137,234,148,215,181,222,192,231,187,248,168,256,151,272]],
      ["head",184,139,"#62273b",5,[161,132,167,94,214,98,201,132,194,145,178,140]]
    ],
    FLIGHT_LOOP: [
      ["tail",168,172,"#921245",18,[68,139,116,149,143,152,163,151,182,157,179,181,160,211,145,224,71,229]],
      ["arm",178,144,"#eacc90",10,[71,30,141,46,158,115,177,131,187,145,175,155,161,151,148,151,125,136]],
      ["hand",265,131,"#e9cb94",8,[256,128,265,105,270,71,343,72,345,173,307,156,285,137,267,145]],
      ["leg",195,243,"#f2cc91",14,[148,225,166,222,184,223,198,228,200,248,191,270,147,274]],
      ["boot",301,178,"#eac189",13,[288,158,303,152,337,159,366,148,379,212,348,229,294,203,289,185]],
      ["head",221,132,"#aa5b33",7,[157,105,185,55,265,60,249,115,231,134,209,127,193,124,162,131]]
    ],
    AERIAL_UP: [
      ["tail",212,139,"#a11c52",10,[144,115,172,119,211,119,219,145,197,183,193,205,137,202]],
      ["arm",213,106,"#dfbf86",9,[115,5,179,14,203,89,216,98,212,119,185,134,162,114]],
      ["hand",284,85,"#f3ce93",8,[275,69,284,44,349,36,359,146,318,127,296,107,276,93]],
      ["leg",217,203,"#e7be7f",11,[159,207,203,196,225,201,233,209,208,277,157,268]],
      ["boot",312,142,"#ddb271",10,[307,125,328,125,373,171,347,213,328,207,301,154]],
      ["head",243,72,"#783726",7,[202,62,204,10,287,14,277,58,250,76,217,71]]
    ],
    AERIAL_DOWN: [
      ["tail",101,150,"#981644",11,[36,76,120,66,126,118,110,144,113,167,80,158,52,143]],
      ["arm",123,160,"#f5d798",9,[109,126,131,116,202,62,208,91,145,136,133,165,110,163]],
      ["hand",178,207,"#d6aa73",8,[167,209,180,190,239,177,243,269,161,275]],
      ["leg",57,170,"#eac386",10,[2,112,39,118,69,156,62,184,45,181,0,156]],
      ["boot",60,229,"#d79c5b",10,[1,197,48,193,73,219,61,246,10,255]],
      ["head",162,188,"#7b371d",7,[135,133,201,118,215,172,180,191,153,191,138,180]]
    ],
    GROUND_BOUNCE: [
      ["tail",124,144,"#bb2458",8,[48,116,115,113,116,155,101,186,85,212,45,202]],
      ["arm",171,108,"#ebcf8d",9,[122,108,157,89,171,94,184,105,176,130,151,170,122,190,114,166]],
      ["hand",269,116,"#efc790",9,[251,114,264,98,290,111,380,59,382,99,312,156,285,156,266,149,275,138,254,128]],
      ["head",219,94,"#a54825",8,[160,47,194,19,280,15,272,88,238,105,209,95,191,77]]
    ],
    IDLE: [
      ["arm",111,135,"#c39354",6,[20,222,81,150,96,144,103,124,118,132,108,163,98,172,39,248,20,246]],
      ["hand",180,119,"#e8ce96",7,[172,110,184,101,218,110,230,152,215,174,201,191,188,172,181,151,179,137]],
      ["head",144,88,"#854227",5,[102,80,102,22,193,21,186,68,163,82,148,88,134,84,127,88]]
    ],
    STOP_RESULT: [
      ["arm",148,148,"#e5c494",12,[86,4,161,4,136,115,150,134,150,163,118,163,91,141]],
      ["hand",239,167,"#ba8e64",10,[220,163,252,154,302,148,298,217,256,261,227,238]],
      ["head",197,135,"#ac693f",8,[142,113,159,63,257,60,241,129,206,135,179,131,150,132]]
    ],
    SPECIAL_REACTION: [
      ["tail",124,151,"#9a1746",10,[48,128,126,124,126,160,116,219,50,229]],
      ["arm",157,120,"#bd8d50",7,[115,109,162,106,172,129,147,167,126,173]],
      ["hand",236,104,"#e6c185",9,[226,99,265,77,349,20,351,51,288,104,232,119]],
      ["leg",161,208,"#e2ba7e",10,[114,268,146,212,160,199,178,213,148,273]],
      ["boot",226,191,"#dcb272",8,[189,211,214,189,240,181,248,203,213,237,184,238]],
      ["head",192,100,"#a36238",6,[147,86,166,50,231,47,221,91,204,106,172,102]]
    ]
  },

  // Each part is a tight crop. Cache by loaded sheet, never by frame/time.
  parts(asset, name) {
    if (!asset?.ready || !asset.data?.pivot || !asset.image?.naturalWidth ||
        typeof Path2D !== "function" || typeof document === "undefined") return null;
    if (this.cache.has(asset)) return this.cache.get(asset);
    const { frameWidth: w, frameHeight: h } = asset.data;
    if (!this.cuts[name] || w !== (name === "IDLE" || name === "HIT" || name in this.business ? 288 : 384) ||
        h !== (name === "STOP_RESULT" ? 384 : 288)) return null;
    const canvas = (width, height) => {
      const c = document.createElement("canvas");
      c.width = width; c.height = height;
      return c.getContext("2d");
    };
    try {
      const body = canvas(w, h), parts = [];
      body.drawImage(asset.image, 0, 0, w, h, 0, 0, w, h);
      for (const [key, x, y, ink, r, points] of this.cuts[name]) {
        const mask = new Path2D();
        let l = w, top = h, right = 0, bottom = 0;
        for (let i = 0; i < points.length; i += 2) {
          const a = points[i], b = points[i+1];
          if (i) mask.lineTo(a,b); else mask.moveTo(a,b);
          l = Math.min(l,a); top = Math.min(top,b);
          right = Math.max(right,a); bottom = Math.max(bottom,b);
        }
        mask.closePath();
        const piece = canvas(right-l, bottom-top);
        piece.translate(-l,-top); piece.clip(mask); piece.drawImage(body.canvas,0,0);
        body.globalCompositeOperation = "destination-out"; body.fill(mask);
        body.globalCompositeOperation = "destination-over"; body.fillStyle = ink;
        body.beginPath(); body.arc(x,y,r,0,2*Math.PI); body.fill();
        parts.push({ key,x,y,dx:l-x,dy:top-y,image:piece.canvas });
      }
      // Cloth hidden behind the original shield / bent knee is absent
      // from a flat cell. Extend the lining *behind* the hinge so a
      // swinging arm never cuts a sky-coloured wedge through the cape.
      const lining = {
        IDLE: [[195,161,15,28],[96,188,6,11]],
        HIT: [[127,165,14,20]],
        FLIGHT_LOOP: [[176,178,20,28]],
        AERIAL_UP: [[215,146,13,23]],
        GROUND_BOUNCE: [[126,146,25,38],[149,134,20,22]],
        SPECIAL_REACTION: [[128,168,18,36],[149,149,18,26]]
      }[name];
      if (lining) {
        body.globalCompositeOperation = "destination-over";
        body.fillStyle = "#941447";
        for (const [cx,cy,rx,ry] of lining) {
          body.beginPath(); body.ellipse(cx,cy,rx,ry,0,0,2*Math.PI); body.fill();
        }
      }
      const rig = { image: body.canvas, parts };
      this.cache.set(asset, rig);
      return rig;
    } catch {
      // A canvas allocation failure must fall through to the unmodified sheet.
      this.cache.set(asset, null);
      return null;
    }
  },

  // Angular tracks in radians. Each contact opens the pose, holds the
  // extremities briefly, then pulls the limbs in on different counts.
  pose(name, t, speed, count, context) {
    const sin = Math.sin, fast = Math.max(0,Math.min(1,(speed-750)/780));
    const p = t * 16 + 0.67*fast*sin(t*8), kick = sin(p), lag = sin(p-1.42);
    const hit = Math.sin(Math.min(Math.PI,t*11)), wave = sin(20*t)*Math.exp(-3*t);
    const parity = count % 2 ? 1 : -1;
    switch (name) {
      case "HIT": {
        const panic = sin(25*t), spread = 0.26 + 0.25*hit;
        return { arm: -spread+0.46*panic, hand: spread+0.39*sin(25*t+0.9),
          leg: 0.18+0.6*panic, boot: -0.20+0.45*sin(25*t+2.4),
          tail: 0.25*sin(18*t-1.9), head: -0.16*hit+0.09*sin(19*t-0.7), arch: -0.22*hit };
      }
      case "FLIGHT_LOOP":
        return { arm: (0.36+fast*0.17)*kick+0.11*fast, hand: -0.27*lag-0.14,
          leg: 0.14+0.52*sin(p+0.75), boot: -0.19+0.49*sin(p+3.35),
          head: -0.13+0.11*sin(p-0.6), tail: 0.18*lag+0.21*fast,
          arch: -0.09+0.11*sin(p-0.4) };
      case "AERIAL_UP":
        return { arm: -0.28+0.62*hit+0.41*wave, hand: -0.41*hit-0.15*lag,
          leg: 0.55*wave-0.15, boot: 0.58*hit+0.28*lag, tail: -0.36*hit+0.18*lag,
          head: -0.32*hit, arch: -0.17*hit };
      case "AERIAL_DOWN":
        return { arm: -0.45*hit+0.32*kick, hand: 0.25*lag, leg: 0.5*hit+0.41*kick,
          boot: 0.23-0.52*lag, tail: 0.25*hit+0.21*lag, head: 0.21*wave, arch: 0.14*hit };
      case "GROUND_BOUNCE": {
        const crush = Math.exp(-((t-0.064)**2)/0.0026), lift = Math.exp(-((t-0.19)**2)/0.005);
        return { arm: -0.47*crush+0.33*lift, hand: 0.4*crush-0.68*lift,
          head: 0.31*crush-0.25*lift+parity*0.12*wave, tail: 0.29*lag*Math.exp(-3*t),
          squash: 0.15*crush-0.10*lift, arch: parity*0.085*wave };
      }
      case "STOP_RESULT": {
        const flop = Math.min(1,t*3.8)**2;
        return { arm: -1.27*flop+0.16*wave, hand: 0.13*flop, head: 0.33*flop-0.16*wave,
          squash: 0.115*flop+0.05*wave };
      }
      case "IDLE": {
        const scare = context === "AIM_POWER" ? 1 : 0.4;
        return { arm: (0.45+0.27*sin(29*t))*scare, hand: -0.22*scare*(1+sin(29*t)),
          head: scare*(-0.24+0.11*sin(17*t)), squash: 0.037*sin(29*t)*scare };
      }
      case "SPECIAL_REACTION":
        return { arm: 0.18*lag, hand: -0.39*hit+0.24*kick, leg: 0.34*lag,
          boot: -0.42*kick, tail: 0.22*lag, head: -0.24*hit, arch: -0.12*hit };
    }
  },

  draw(ctx, rig, data, x, feet, scale, pose) {
    const s = scale/data.unit, pivot = data.pivot;
    ctx.save();
    try {
      ctx.translate(x, feet);
      ctx.scale(s,s);
      if (pose.squash) ctx.scale(1+pose.squash*0.6,1-pose.squash);
      if (pose.arch) { ctx.translate(0,-112); ctx.rotate(pose.arch); ctx.translate(0,112); }
      ctx.translate(-pivot.x,-pivot.y);
      ctx.imageSmoothingEnabled = true;
      ctx.drawImage(rig.image,0,0);
      for (const part of rig.parts) {
        ctx.save();
        try {
          ctx.translate(part.x,part.y); ctx.rotate(pose[part.key] || 0);
          ctx.drawImage(part.image,part.dx,part.dy);
        } finally { ctx.restore(); }
      }
      return true;
    } finally { ctx.restore(); }
  },

  hero(ctx, layer, g, ev, scene, ghost) {
    if (!ctx.canvas?.ownerDocument || g.state === "READY" || scene?.short || scene?.skipped) return false;
    let { name, time, asset, scale } = layer;
    const s = Hop.Sprites, b = g.body;
    if (name === "IDLE") time = g.phaseTime;
    if (name === "FLIGHT_LOOP") {
      if (g.state !== "FLYING" || b.grounded) return false;
      if (g.contact && ev.hitAge < 0.32 && !scene && s.heroHit?.ready) {
        name = "HIT"; time = ev.hitAge; asset = s.heroHit; scale = s.definitions.HERO.HIT.scale;
      }
    }
    if (name === "GROUND_BOUNCE") time = Math.min(time,ev.landAge);
    const rig = this.parts(asset,name);
    if (!rig) return false;
    const t = Math.max(0,(scene?.t ?? time) - 0.029*ghost);
    const motion = this.pose(name,t,Math.hypot(b.vx,b.vy),b.bounces,g.state);
    if (name === "HIT" && ev.hitAge < 0.32) motion.arch *= -ev.hitDir;
    return this.draw(ctx,rig,asset.data,0,Hop.CONFIG.playerRadius,scale,motion);
  },

  launch(ctx,x,feet,mul,age) {
    if (Hop.HeroAct?.paint(ctx,age < 0.18 ? "hit" : "fly",age,x,feet,mul,false)) return true;
    const s = Hop.Sprites, a = s?.heroHit;
    const rig = ctx.canvas?.ownerDocument && this.parts(a,"HIT");
    if (!rig) return false;
    return this.draw(ctx,rig,a.data,x,feet,s.definitions.HERO.HIT.scale*mul,this.pose("HIT",age,0,0));
  },

  // Separate anticipation beats, anchored at the original feet. Keep the
  // jester's authored acrobatics and add the flying pin in roadside().
  business: {
    BOOST: (p, q, v) => ({ arm: 0.23*p+0.45*v, hand: -0.08*q-0.13*v, head: -0.10*p-0.15*v }),
    BOUNCE: (p, q, v) => ({ arm: -0.34*q-1.08*v, hand: 0.28*p+0.48*v, head: 0.09*q-0.19*v }),
    DASH: (p, q, v) => ({ arm: 0.11*p+0.76*v, hand: -0.11*q-0.36*v }),
    BRAKE: (p, q, v) => ({ arm: 0.24*p+0.31*v, hand: -0.25*q-0.57*v }),
    GUARD: (p, q, v) => ({ arm: -0.038*p, hand: 0.19*q-0.66*v }),
    STOPPER: (p, q, v) => ({ hand: 0.052*p-0.16*v, head: 0.055*q+0.08*v }),
    SPECIAL_ONLY: (p, q, v) => ({ arm: 0.38*p+0.6*v, head: 0.12*q })
  },

  actor(ctx, s, id, layer, back, feet, t, approach) {
    if (!ctx.canvas?.ownerDocument || !this.business[id]) return false;
    const rig = this.parts(layer.asset,id);
    if (!rig) return false;
    const phase = t*(id === "BOUNCE" ? 10 : 4.6) + id.length;
    const pose = this.business[id](Math.sin(phase), Math.sin(phase+1.3), approach);
    if (back) s.draw(ctx,back,t,0,feet,layer.scale);
    return this.draw(ctx,rig,layer.asset.data,0,feet,layer.scale,pose);
  },

  roadside(ctx, id, x, y, t, v) {
    if (!ctx.canvas?.ownerDocument) return;
    const G = Hop.Graphics;
    ctx.save(); ctx.translate(x,y);
    if (id === "ANGLE") {
      const u = t*5.8;
      ctx.translate(Math.cos(u)*41,-69-39*Math.abs(Math.sin(u)));
      ctx.rotate(2*u);
      G.line(ctx,[[0,7],[0,-8]],"#35133c",9);
      G.line(ctx,[[0,7],[0,-8]],"#ffc533",5);
      G.circle(ctx,0,-6,4,"#f03a65");
    }
    if (v > 0.05) {
      ctx.globalAlpha *= v;
      if (id === "BOOST") {
        G.spark(ctx,31,-83,9+5*v,"#fff568",t*4);
        G.spark(ctx,-39,-75,7,"#fff",t*4);
      } else if (id === "BOUNCE" || id === "DASH") {
        // A low sweeping kick / forward lunge before contact.
        ctx.beginPath(); ctx.arc(-11,-36,34+10*v,1.4+v,2.35+v*1.35);
        ctx.lineCap = "round"; ctx.lineWidth = 6; ctx.strokeStyle = id === "DASH" ? "#ffbd28" : "#167499"; ctx.stroke();
        ctx.lineWidth = 3; ctx.strokeStyle = "#fff"; ctx.stroke();
      } else if (id === "GUARD" || id === "STOPPER") {
        const r = 34+v*16;
        ctx.strokeStyle = id === "GUARD" ? "#9e5ce1" : "#eb5638"; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0,-48,r,0,Math.PI*2); ctx.stroke();
        ctx.strokeStyle = "#fff7b2"; ctx.lineWidth = 2; ctx.stroke();
        G.spark(ctx,-r,-48,11,"white",t);
      } else if (id === "BRAKE") {
        G.line(ctx,[[-37,-48],[-43-17*v,-39],[-40,-32]],"#302232",4);
        G.line(ctx,[[-37,-48],[-43-17*v,-39],[-40,-32]],"#ffe9d4",2);
      }
    }
    ctx.restore();
  },

  // Ink sits in world space, outside the tumbling body. Each beat owns one
  // callout, with the actual game clocks (including pauses) as its only input.
  accent(ctx, g, ev, x, y, landingX, ground) {
    if (!ctx.canvas?.ownerDocument || g.special || g.specialCutin || g.launchCutin || g.combo) return;
    const G = Hop.Graphics, b = g.body;
    let label, age, color = "#fff8cd", duration = 0.35, shock = false;
    let px = x-110, py = y-95;
    const aim = g.state === "AIM_ANGLE" || g.state === "AIM_POWER";
    if (aim) {
      age = g.phaseTime % 1.65;
      label = g.state === "AIM_POWER" ? "やばっ" : "ん？";
      if (age < 0.46) {
        const r = Math.min(1,age*8);
        // Off-screen horn from the left of the street. No truck before launch.
        G.tempoText(ctx,"ププッ",55+14*r,y-34,29,"#ffcb52",0.85+0.15*r,1-age/0.46,0.1);
      }
      duration = 0.68; px = x-85; py = y-115;
    } else if (g.state === "RESULT") {
      if (!b.grounded) return;
      age = ev.landAge; label = "へなっ"; duration = 0.66;
    } else if (g.state !== "FLYING") return;
    else if (b.bounces > 0 && ev.landAge < 0.34 && (!g.contact || ev.landAge + 0.05 < ev.hitAge) && (!g.effect || ev.landAge < ev.effAge) && !b.grounded) {
      age = ev.landAge;
      label = age < 0.105 ? (ev.landK > 0.5 ? "どたっ" : "むぎゅ") : (b.bounces % 2 ? "ぽよん" : "ぽてっ");
      px = landingX - 74; py = ground-81; color = "#ffdf50";
    } else if (!b.grounded && g.effect && ev.effAge < 0.32 && ev.effAge < ev.landAge && (!g.contact || ev.effAge <= ev.hitAge) && g.effect.label === "AERIAL " + ev.effKind) {
      age = ev.effAge; shock = true;
      label = ev.effKind === "UP" ? "びよっ" : "ひぃっ"; color = "#99f8ff";
    } else if (g.contact && ev.hitAge < 0.34 && ev.hitAge <= ev.landAge && !g.specialMessage) {
      age = ev.hitAge; shock = true;
      label = ({BOOST:"あちっ", BOUNCE:"うひゃ", DASH:"速っ", BRAKE:"わっ", ANGLE:"えっ", GUARD:"ほっ", STOPPER:"ピタッ"})[ev.hitType];
    } else if (b.vx > 1150 && !b.grounded) {
      age = g.phaseTime % 1.32; duration = 0.55;
    } else return;
    if (!(age < duration) || !Number.isFinite(px+py)) return;
    const u = age/duration;
    if (shock && age < 0.17) {
      ctx.save(); ctx.globalAlpha *= 1-age/0.17;
      ctx.translate(x,y-35);
      ctx.rotate(Math.atan2(-b.vy,b.vx));
      for (let i=0;i<12;i++) {
        ctx.rotate(Math.PI/6);
        const r = 94 + 29*u, length = i === 5 ? 107 : 38+12*(i%2);
        G.polygon(ctx,[[r,0],[r+length,-5],[r+length+8,4]],i%2 ? "#fffef5" : "#2e2045");
      }
      ctx.restore();
    }
    if (label && px > -15) {
      const k = 1+0.18*Math.sin(Math.min(1,u*3)*Math.PI);
      G.tempoText(ctx,label,Math.max(72,px),Math.max(85,py-31*u),aim ? 33 : 39,color,k,Math.min(1,(1-u)*4),-0.15);
    }
    if (aim || shock || !label) this.sweat(ctx,x-48-36*u,y-69-34*Math.sin(u*3),u);
  },

  sweat(ctx,x,y,u) {
    ctx.save(); ctx.translate(x,y); ctx.rotate(0.95);
    ctx.globalAlpha *= Math.min(1,(1-u)*4);
    ctx.beginPath(); ctx.moveTo(0,-17); ctx.bezierCurveTo(3,-10,17,5,0,10); ctx.bezierCurveTo(-17,5,-3,-10,0,-17);
    ctx.strokeStyle = "#203053"; ctx.lineWidth = 5; ctx.stroke();
    ctx.fillStyle = "#71eeff"; ctx.fill(); Hop.Graphics.circle(ctx,-3,2,3,"white");
    ctx.restore();
  },

  // A reverse shot in a narrow, diagonal strip. Holds the hero's face in
  // negative space while the partner winds up, then tears away on impact.
  reverse(ctx, scene) {
    if (!ctx.canvas?.ownerDocument || !scene || scene.short || scene.skipped || scene.after !== null) return;
    const c = Hop.CONFIG, witch = scene.type === "BOOST", fighter = scene.type === "BOUNCE";
    const climax = scene.grand ? scene.climax : witch ? c.comboWitchTimes.blast : c.comboFighterTimes.upper;
    const a = scene.t-climax, face = Hop.Sprites?.heroHit;
    if (!face?.ready || !(a >= -0.66 && a < -0.015)) return;
    const open = Math.min(1,(a+0.66)/0.115,(-a-0.015)/0.068);
    const G = Hop.Graphics, ink = "#21162c";
    const sound = {BOOST:"まだっ!?", BOUNCE:"でかっ!!", DASH:"待っ…", BRAKE:"消えた!?", ANGLE:"どっち!?", GUARD:"おおっ", STOPPER:"合掌!?"};
    const color = witch ? "#cb2857" : fighter ? "#1566bc" : G.objectColor(scene.type);
    ctx.save(); ctx.translate(-414*(1-open),34);
    const path = [[-9,17],[394,-8],[337,130],[-9,155]];
    G.polygon(ctx,path,ink); ctx.clip();
    G.polygon(ctx,[[0,25],[382,1],[329,122],[0,146]],"#fff5d1");
    G.polygon(ctx,[[0,30],[374,7],[325,115],[0,141]],color); ctx.clip();
    for (let i=0;i<9;i++) {
      const y = i*18;
      G.polygon(ctx,[[0,y],[76+28*(i%3),y+4],[0,y+8]],"#fff7d9");
    }
    const zoom = 3.6+0.7*Math.min(1,Math.max(0,(a+0.29)*8));
    ctx.imageSmoothingEnabled = true;
    if (!Hop.HeroAct?.closeup(ctx,108,68,zoom*0.48)) ctx.drawImage(face.image,157,98,56,55,122-30*zoom,73-30*zoom,56*zoom,55*zoom);
    this.sweat(ctx,53,67+9*Math.cos(22*a),0);
    G.tempoText(ctx,sound[scene.type],258,65,37,"#fff9de",1,1,-0.15);
    ctx.restore();
  },

  // The bag flips open on the free strip BELOW the portrait. Bottle tips,
  // charm swings, carpet takes off, boot compresses and rebounds.
  purchase(ctx, type, t) {
    if (!ctx.canvas?.ownerDocument || !(t > 0.08 && t < 0.94)) return;
    const u = (t-0.08)/0.86, G = Hop.Graphics;
    const pop = Math.min(1,u*3.2), fly = Math.sin(Math.PI*pop/2);
    const lift = type === "D" ? 48*Math.abs(Math.sin(3*Math.PI*u)) : type === "C" ? 47*u : 0;
    ctx.save(); ctx.globalAlpha *= Math.min(1,u*9,(1-u)*7);
    ctx.translate(281+91*fly+(type === "C" ? 127*u*u : 0),638-31*fly-lift);
    ctx.rotate(type === "B" ? Math.sin(15*u)*0.43 : type === "A" ? -1.36*fly : -0.18);
    const s = 0.66*fly;
    ctx.scale(s,s*(type === "D" ? 0.78+0.38*Math.abs(Math.sin(3*Math.PI*u)) : 1));
    ctx.translate(478,0); G.merchantItem(ctx,type,false); ctx.restore();
    ctx.save(); ctx.translate(263,620); ctx.globalAlpha *= Math.min(1,u*9,(1-u)*7);
    ctx.rotate(-0.12+0.3*Math.sin(pop*Math.PI));
    G.polygon(ctx,[[-46,-25],[46,-25],[39,38],[-37,38]],"#271736");
    G.polygon(ctx,[[-39,-18],[39,-18],[33,31],[-32,31]],"#e47732");
    G.polygon(ctx,[[-42,-24],[-54,-25-37*fly],[38,-25-31*fly],[43,-24]],"#81412c");
    G.polygon(ctx,[[0,-12],[16,4],[0,20],[-16,4]],"#ffda48");
    G.spark(ctx,40,-34,12,"#ffea72",u*4);
    G.tempoText(ctx,({A:"ごくっ",B:"ちりん",C:"すいっ",D:"ばねっ"})[type],-115,5,36,"#fff3c2",1,ctx.globalAlpha,-0.06);
    ctx.restore();
  }
};

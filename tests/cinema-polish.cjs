// Display-only. Use a sprite-free sandbox to exercise the Canvas fallbacks and
// a single cached face band across all four wares from the same merchant.
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const assert = require('node:assert/strict');
const scope = {};
scope.window = scope;
vm.createContext(scope);
for (const file of ['config', 'graphics']) {
  vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', file + '.js'), 'utf8'), scope);
}
const { CONFIG: c, Graphics: G } = scope.Hop;
const gradient = () => ({ addColorStop() {} });
function context() {
  const stack = [];
  const data = {
    globalAlpha: 1, log: [], createLinearGradient: gradient, createRadialGradient: gradient,
    getTransform() { return { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 }; },
    save() { stack.push(this.globalAlpha); },
    restore() { assert(stack.length); this.globalAlpha = stack.pop(); },
    measureText(text) { return { width: text.length * 30 }; },
    check() { assert.equal(stack.length, 0); assert.equal(this.globalAlpha, 1); }
  };
  return new Proxy(data, {
    get(target, name) {
      if (name in target) return target[name];
      if (name === 'globalCompositeOperation' || name === 'filter') return undefined;
      return (...args) => {
        assert(!args.some(n => typeof n === 'number' && !Number.isFinite(n)), name);
        target.log.push([name, ...args]);
      };
    }
  });
}
const layer = context(), labels = new Set(), items = new Set();
scope.document = { createElement: () => ({ getContext: () => layer }) };
for (const merchantType of 'ABCD') {
  const name = c.merchantNames[merchantType];
  const cut = { merchantType, name, castId: 'SPECIAL_ONLY', type: 'MERCHANT', total: 1, remaining: 0.5 };
  const game = { state: 'FLYING', specialCutin: cut, realTime: 8 };
  const before = JSON.stringify(game), ctx = context(), visual = {};
  layer.log.length = 0;
  G.specialCutin(ctx, game, visual);
  G.merchantFlourish(ctx, game, visual);
  assert.equal(ctx.log.filter(([key, s]) => key === 'fillText' && s === name).length, 1, 'one title on first draw');
  const action = ctx.log.find(([key, s]) => key === 'fillText' && s === G.merchantCaption[merchantType]);
  assert(action && action[1]); labels.add(action[1]);
  assert(layer.log.some(([key]) => key === 'fill'), 'new item rebuilds band');
  items.add(JSON.stringify(layer.log));
  layer.log.length = 0;
  G.specialCutin(ctx, game, visual);
  assert.equal(layer.log.length, 0, 'same item reuses cached layer');
  assert.equal(JSON.stringify(game), before);
  layer.check(); ctx.check();
}
assert.equal(labels.size, 4); assert.equal(items.size, 4);

const ground = c.groundY, sx = x => x, sy = y => ground - c.playerRadius - y;
const scenes = new Set();
for (const type of Object.keys(c.specials)) {
  const grand = type in c.grandClimax;
  const climax = grand ? c.grandClimax[type] : type === 'BOOST' ? c.comboWitchTimes.blast : c.comboFighterTimes.upper;
  const st = { type, climax, grand, end: 2.43, t: climax + 0.15, heroWX: 640, heroY: 50, after: null, source: { x: 480 } };
  const effect = grand ? 'grandEmblem' : 'comboFinale', render = grand ? 'grandBack' : 'comboBack';
  const engine = Object.create(G), ctx = context();
  let calls = 0;
  engine[effect] = function (surface, ...args) {
    calls++;
    const pos = surface.log.length;
    G[effect].call(this, surface, ...args);
    const ops = surface.log.slice(pos);
    assert(ops.some(([key]) => key === 'fill' || key === 'fillRect'), type);
    scenes.add(JSON.stringify(ops));
  };
  for (const [flags, rm] of [[{}, false], [{ short: true }, false], [{ skipped: true }, false], [{}, true]]) {
    const scene = { ...st, ...flags }, before = JSON.stringify(scene);
    engine[render](ctx, scene, sx, sy, ground, rm);
    assert.equal(before, JSON.stringify(scene)); ctx.check();
  }
  assert.equal(calls, 1, 'effect only for the moving full scene');
}
assert.equal(scenes.size, 7);

// Each side of the rapid exchange should put the hit flash on the side
// where the partner actually stands. The pair can switch sides mid-rush.
const sides = new Set(), W = c.comboWitchTimes;
for (const hit of [0, 2]) {
  const t = W.dash + (hit + 0.1) * (W.rushEnd - W.dash) / c.comboWitchHits;
  const st = { type: 'BOOST', t, heroWX: 600, heroY: 40, after: null };
  const a = G.comboActors(st), actorSide = Math.sign(a.fighter.x - st.heroWX);
  const engine = Object.create(G), ctx = context();
  engine.spark = (_, x) => {
    const side = Math.sign(x - st.heroWX - a.hero.dx);
    assert.equal(side, actorSide); sides.add(side);
  };
  engine.comboFront(ctx, st, sx, sy, ground); ctx.check();
}
assert.equal(sides.size, 2);

// One em per full-width glyph plus the ink outline and camera shake. Even
// on the first MAX impact the main sound effect must fit horizontally.
for (const mode of ['full', 'repeat']) {
  const total = mode === 'full' ? c.launchCutinDuration : c.launchCutinRepeatDuration;
  const engine = Object.create(G), ctx = context();
  for (const power of [0.3, 0.65, 1]) {
    let titles = 0;
    const launchCutin = { mode, total, intensity: power, power, just: power === 1, tier: power === 1 ? 'MAX' : 'NORMAL' };
    for (const progress of [0.30, 0.40, 0.53, 0.64, 0.78, 0.92]) {
      launchCutin.elapsed = total * progress;
      const frame = engine.launchCutinStyle(launchCutin, false);
      engine.lcText = (_, text, x, y, size, tilt, fill, stroke, scale = 1) => {
        if (text !== 'ドカァァァン！！') return;
        const half = (text.length + 0.26 + Math.abs(Math.sin(tilt))) * size * scale / 2;
        assert(x + frame.shakeX >= half && x + frame.shakeX + half <= c.width, mode + ' ' + progress);
        titles++;
      };
      engine.launchCutin(ctx, { launchCutin }, {});
      ctx.check();
    }
    assert(titles >= 5);
  }
}
console.log('Cinema polish PASS: four cached merchant items, single titles, seven distinct backdrops, motion gates, two-sided rush, launch title bounds and fallback purity.');

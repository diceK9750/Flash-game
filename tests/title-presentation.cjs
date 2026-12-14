'use strict';
// The illustrated poster is opt-in: the previous markup and isolated sprite previews
// must still be able to start. Verify transforms, dropped assets and input separation.
const assert = require('node:assert/strict');
const { scope, element } = require('./phase2.cjs');
const H = scope.Hop;
const overlay = element('overlay'), original = overlay.closest;
const page = { dataset: {}, querySelector: selector => selector === '#title-art' };
const stack = [], calls = [];
const context = new Proxy({
  save() { stack.push(1); }, restore() { assert(stack.pop(), 'unbalanced restore'); }
}, { get: (obj, name) => name in obj ? obj[name] : (...args) => calls.push([name, ...args]) });
const canvas = { width: 1280, height: 720, clientWidth: 370, getContext: () => context };
const g = new H.Game(() => 0.6);
g.setDebugKind('aerial');
try {
  overlay.closest = () => page;
  const ui = new H.UI(g, canvas);
  const paint = phase => {
    ui.update();
    assert.equal(page.dataset.phase, phase);
    const state = JSON.stringify(g);
    calls.length = 0;
    ui.draw();
    assert.equal(stack.length, 0);
    assert.equal(JSON.stringify(g), state);
    return JSON.stringify(calls);
  };
  assert.equal(ui.visual.poster, true);
  assert.equal(ui.visual.roadScale, 1.13);
  ui.visual.reducedMotion = true;
  const still = paint('READY');
  assert(calls.some(([name]) => name === 'fillRect'), 'fallback truck without a loaded sprite');
  assert(!calls.some(([name]) => name === 'fillText'), 'no gameplay labels under the logo');
  g.update(0.08);
  assert.equal(paint('READY'), still, 'reduced-motion poster remains still');
  ui.visual.reducedMotion = false;
  assert.notEqual(paint('READY'), still);
  const milestones = [
    {kind:'MILESTONE_BIG', meters: 3500, at: 0},
    {kind:'MILESTONE', meters: 3600, at: 0.2}
  ];
  const checkPops = (merchant, time, text, x, y) => {
    calls.length = 0;
    H.Graphics.tempoOverlay(context, { realTime: time, merchant }, { ...ui.visual, fx: milestones, reducedMotion: true }, 0, 0);
    assert.deepEqual(calls.filter(c => c[0] === 'fillText').map(c => c[1]), [text]);
    assert.deepEqual(calls.find(c => c[0] === 'translate'), ['translate', x, y]);
  };
  checkPops(null, 0.3, '3500 m!!', H.CONFIG.width * 0.74, 63);
  checkPops({type: 'C'}, 0.3, '3500 m!!', H.CONFIG.width / 2, 244);
  checkPops(null, 0.1, '3500 m!!', H.CONFIG.width * 0.74, 63);
  milestones.shift();
  checkPops(null, 0.5, '3600 m', H.CONFIG.width * 0.74, 63);
  canvas.clientWidth = 970; ui.resizeBacking();
  assert.equal(ui.visual.roadScale, 1.07);
  for (const phase of ['AIM_ANGLE', 'AIM_POWER', 'FLYING']) { g.act(); paint(phase); }
  assert.equal(g.upRemaining, 3);
  assert.equal(g.downCharge, 1);
  for (let i = 0; i < 18000 && g.state === 'FLYING'; i++) g.update(H.CONFIG.physicsStep);
  paint('RESULT');
  assert.equal(element('result-extra').hidden, false);
  g.act(); paint('AIM_ANGLE');
  assert.equal(element('result-extra').hidden, true);
  overlay.closest = () => ({ querySelector: () => null });
  assert.equal(new H.UI(g, canvas).visual.poster, false);
} finally {
  if (original) overlay.closest = original; else delete overlay.closest;
}
console.log('Poster PASS: phase changes, layout scales, missing images, motion reduction, pure draw, RESULT and RETRY.');

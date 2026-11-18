// RESULT newspaper: facts from this run only, plus the normal run's stored best.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const elements = new Map();
function element(id) {
  if (!elements.has(id)) elements.set(id, {
    textContent: '', hidden: false, style: {}, dataset: {},
    classList: { toggle() {} }, setAttribute() {}, getContext() { return {}; }
  });
  return elements.get(id);
}
const document = { getElementById: element };
const scope = { document, localStorage: { getItem() { return null; }, setItem() {} } };
scope.window = scope;
vm.createContext(scope);
for (const name of ['config', 'physics', 'game', 'sprites', 'graphics', 'ui']) {
  vm.runInContext(fs.readFileSync(path.join(root, 'js', name + '.js'), 'utf8'), scope, { filename: name });
}
const { Game, UI, CONFIG } = scope.Hop;
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
assert.match(html, /<[^>]+id="result-extra"[^>]*\bhidden\b[^>]*>/);
assert(html.includes('異世界号外'));
assert.equal((html.match(/id="result-headline"/g) || []).length, 1);

const game = new Game(() => 0.6);
const ui = new UI(game, element('canvas'));
const paper = element('result-extra'), title = element('result-headline');
function expectNoPaper() {
  ui.update();
  assert.equal(paper.hidden, true);
  assert.equal(title.textContent, '');
}
expectNoPaper();
for (const state of ['AIM_ANGLE', 'AIM_POWER', 'FLYING']) {
  game.act();
  assert.equal(game.state, state);
  expectNoPaper();
}

// A real contact stops the airborne hero exactly 3 m before the stored distance.
game.best.distance = 845;
const x = 842 * CONFIG.pixelsPerMeter;
Object.assign(game.body, { x, y: 20, vx: 400, vy: -75 });
game.objects = [{ x, type: 'STOPPER', used: false }];
game.contactObjects({ x: x - 30, y: 25 });
game.update(CONFIG.physicsStep);
assert.equal(game.state, 'RESULT');
assert.equal(game.finalDistance, 842);
assert.equal(game.endCause.kind, 'stopper');
assert.equal(game.body.bounces, 0);
ui.update();
assert.equal(paper.hidden, false);
const first = title.textContent;
assert.equal(first, '僧侶、自己ベストまであと3mの勇者を制止');
assert(!first.includes('\n'));
for (let i = 0; i < 8; i++) {
  game.update(1 / 60);
  ui.update();
  assert.equal(title.textContent, first, 'stable across RESULT frames');
}

// Vary the completed play's facts, keeping the headline selector read-only.
function headline(fields = {}) {
  const result = { ...game, endCause: game.endCause, ...fields };
  result.random = () => assert.fail('a headline consumed gameplay RNG');
  const before = JSON.stringify(result);
  const text = UI.resultHeadline(result);
  assert.equal(JSON.stringify(result), before, 'headline mutated the result');
  assert.equal(typeof text, 'string');
  assert(text.trim() && !text.includes('\n'));
  return text;
}
assert.equal(headline(), first);
const distantBest = { distance: 1000 };
const noLanding = '勇者、地面に一度も触れず842m';
for (const best of [0, 842, 842.01, 852.1]) {
  assert.equal(headline({ best: { distance: best } }), noLanding);
}
assert.equal(headline({ debugUsed: true }), noLanding);
assert.match(headline({ best: { distance: 852 } }), /あと10m/);
assert.match(headline({ best: { distance: 842.1 } }), /あと0\.1m/);
assert.equal(headline({ best: distantBest, finalDistance: 842.23 }),
  '勇者、地面に一度も触れず842.2m');
const groundBody = { ...game.body, y: 0, grounded: true, bounces: 2 };
const slide = { best: distantBest, body: groundBody, endCause: { kind: 'slide' } };
assert.match(headline({ ...slide, merchantStats: { revives: 1, successes: 1 } }), /復活/);
assert.match(headline({ best: distantBest, body: groundBody }), /僧侶.*待った/);
assert.match(headline({ ...slide, history: [] }), /仲間に触れず/);
assert.match(headline({ ...slide, history: [{ type: 'STOPPER', label: 'STOPPER (GUARDED)' }] }), /滑って/);
const pair = { type: 'BOOST', label: 'BOOST SPECIAL' };
Object.defineProperty(pair, 'partner', { value: 'BOUNCE' }); // Same as Game.resolveSpecial(true).
const reports = { ...slide, history: [pair], specialSuccesses: 1 };
const pairedStory = headline(reports);
for (const word of [CONFIG.specials.BOOST.name, '魔法使い', '武闘家']) {
  assert(pairedStory.includes(word), pairedStory);
}
const soloStory = headline({ ...reports, history: [pair, { type: 'DASH', label: 'DASH SPECIAL' }] });
assert(soloStory.includes(CONFIG.specials.DASH.name));
assert.doesNotMatch(soloStory, /武闘家|魔法使い/);
assert.doesNotMatch(headline({ ...slide, history: [{ type: 'BOOST', label: 'BOOST' }], specialCount: 1 }), /SPECIAL|爆裂斜光|武闘家/);

game.act();
assert.equal(game.state, 'AIM_ANGLE');
expectNoPaper();
game.act();
game.act();
game.objects = [];
game.nextObjectX = game.nextBoundaryX = Infinity;
for (let i = 0; i < 18000 && game.state === 'FLYING'; i++) game.update(CONFIG.physicsStep);
assert.equal(game.state, 'RESULT');
assert.equal(game.endCause.kind, 'slide');
assert(game.body.bounces > 0);
ui.update();
assert.equal(paper.hidden, false);
assert.notEqual(title.textContent, first);
assert.doesNotMatch(title.textContent, /僧侶|地面に一度も|商人/);

// Updated JS must still render RESULT and accept RETRY with a cached older index.
const lookup = document.getElementById;
try {
  document.getElementById = id => ['result-headline', 'result-extra'].includes(id) ? null : lookup(id);
  const oldPage = new UI(game, element('canvas'));
  oldPage.update();
  assert.equal(element('result-stats').hidden, false);
  game.act();
  oldPage.update();
  assert.equal(game.state, 'AIM_ANGLE');
} finally {
  document.getElementById = lookup;
}
console.log('RESULT newspaper PASS: near-record stop, no landing, revivals, actual SPECIAL partners, ordinary finish, RETRY and cached markup.');

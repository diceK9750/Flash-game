// Scene composition contract. Browser captures separately check the actual colours and silhouettes.
const assert = require('node:assert/strict');
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const scope = {};
scope.window = scope;
vm.createContext(scope);
for (const name of ['config', 'graphics']) vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', name + '.js'), 'utf8'), scope);
const art = scope.Hop.Landscape, c = scope.Hop.CONFIG;
let allocations = 0, operations = 0;
const brush = new Proxy({}, { get(obj, key) {
  if (key in obj) return obj[key];
  if (key === 'createLinearGradient' || key === 'createRadialGradient') return () => ({ addColorStop() {} });
  return () => operations++;
} });
const doc = { createElement(tag) { assert.equal(tag, 'canvas'); allocations++; return { getContext: () => brush }; } };
function capture(x, y, time, reduced, ownerDocument = doc, failDraw = false) {
  const images = [], rectangles = [];
  let depth = 0;
  const main = {
    canvas: { ownerDocument }, save() { depth++; }, restore() { depth--; },
    drawImage(canvas, left, top) { if (failDraw) throw new Error('lost surface'); images.push({ canvas, left, top }); },
    fillRect(...args) { rectangles.push(args); }, arc() {}, beginPath() {}, moveTo() {}, lineTo() {}, closePath() {}, fill() {}
  };
  art.draw(main, x, y, time, reduced);
  assert.equal(depth, 0, 'preserve the world transform');
  return { images, rectangles };
}
const initial = capture(0, 0, 0, false), built = operations;
assert.ok(art.layers?.length >= 5 && built > 0, 'cached artwork used');
const bytes = art.layers.reduce((n, { canvas }) => n + canvas.width * canvas.height * 4, 0);
assert.ok(bytes < 16 * 1024 * 1024, 'bounded RGBA storage at logical resolution');
const road = art.layers.at(-1);
const distant = ({ images }) => images.filter(i => i.canvas !== road.canvas);
assert.notDeepEqual(distant(capture(0, 0, 2, false)), distant(initial), 'clouds drift');
assert.deepEqual(distant(capture(4567, 0, 32, true)), distant(initial), 'no ambient or horizontal parallax when reduced');
for (const x of [0, 0.5, 31.9, 32, 959.7, 960, 34567.875, 999999]) {
  const { images } = capture(x, 47, 0, false);
  for (const layer of art.layers) {
    const tiles = images.filter(i => i.canvas === layer.canvas);
    assert.ok(tiles[0].left <= -32 && tiles.at(-1).left + layer.width >= c.width + 32, 'includes shake margin');
    for (let i = 1; i < tiles.length; i++) assert.ok(Math.abs(tiles[i].left - tiles[i - 1].left - layer.width) < 1e-6, 'continuous strip');
    if (layer === road) {
      assert.equal(tiles[0].top, road.top + 47, 'ground follows camera exactly');
      assert.ok(tiles.some(t => Math.abs(t.left + x % road.width) < 1e-6), 'road remains fixed relative to distance markers');
    }
  }
}
assert.ok(capture(700, 100000, 60, false).images.length < initial.images.length, 'cull offscreen terrain');
assert.equal(allocations, art.layers.length); assert.equal(operations, built, 'no per-frame scenery rebuilds');
assert.ok(capture(0, 0, 0, false, doc, true).rectangles.some(r => r[1] === c.groundY), 'lost source falls back to road');
delete art.layers;
let attempts = 0;
const denied = { createElement() { attempts++; throw new Error('allocation refused'); } };
for (let i = 0; i < 2; i++) assert.ok(capture(50, 45, i, false, denied).rectangles.some(r => r[1] === c.groundY + 45));
assert.equal(attempts, 1, 'avoid retrying failed allocations each frame');
console.log(JSON.stringify({ horizonArt: 'PASS', layers: allocations, rgbaBytes: bytes }));

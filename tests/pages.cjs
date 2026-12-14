'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const vm = require('node:vm');
const { execFileSync } = require('node:child_process');
const { buildPages } = require('../scripts/build-pages.cjs');

// Keep the release entry point synchronous, including all async sprite loads.
if (!process.argv.includes('--check-site')) {
  execFileSync(process.execPath, [__filename, '--check-site'], { stdio: 'inherit', timeout: 30000 });
} else {
  checkSite().catch(error => { console.error(error); process.exitCode = 1; });
}

async function checkSite() {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'truck-pages-'));
  const site = path.join(temp, 'Flash-game');
  const base = 'https://example.test/Flash-game/';
  const expected = new Set(['index.html', '.nojekyll']);
  function read(file, from = '') {
    const url = new URL(file, base + from);
    assert(!/^(?:[a-z]+:|[\\/])/i.test(file) && url.href.startsWith(base), file);
    const name = url.pathname.slice('/Flash-game/'.length);
    expected.add(name);
    return fs.readFileSync(path.join(site, name));
  }
  try {
    const count = buildPages(site);
    assert.throws(() => buildPages(site), { code: 'EEXIST' }, 'never publish into an old directory');
    const html = read('index.html').toString();
    for (const [, file] of html.matchAll(/(?:src|href|poster)\s*=\s*["']([^"']+)["']/gi)) read(file);
    const css = read('css/style.css').toString();
    for (const [, file] of css.matchAll(/(?:url\(\s*|@import\s+)["']?([^"')\s]+)/gi)) read(file, 'css/');

    // Exercise the actual loader and its frame/pivot checks against the shipped
    // metadata. Read dimensions from the PNG header, without a browser decoder.
    const scope = {
      Hop: {},
      fetch: async file => ({ ok: true, json: async () => JSON.parse(read(file)) }),
      Image: class {
        set src(file) {
          const data = read(file);
          this.naturalWidth = data.readUInt32BE(16);
          this.naturalHeight = data.readUInt32BE(20);
          this.onload();
        }
      }
    };
    vm.createContext(scope);
    vm.runInContext(read('js/sprites.js').toString(), scope);
    const sprites = scope.Hop.Sprites;
    const definitions = [];
    function collect(value) {
      if (value?.src) {
        if (value.enabled !== false) definitions.push(value);
      } else if (value && typeof value === 'object') Object.values(value).forEach(collect);
    }
    collect(sprites.definitions);
    assert.equal(definitions.length, 51);
    for (const definition of definitions) {
      assert.match(definition.src, /^assets\/sprites\/(cast|hero|truck)\/[a-z0-9_]+\/[a-z0-9_]+\.png$/);
      assert.equal(definition.metadata, definition.src.replace(/(?:_sheet_\d+x\d+)?\.png$/, '.json'));
      assert.doesNotMatch(read(definition.metadata).toString(), /sourceImage|notes|picture\//i);
      assert((await sprites.load(definition)).ready, definition.src);
    }

    vm.runInContext(read('js/voice.js').toString(), scope);
    const voice = scope.Hop.Voice;
    const registry = JSON.parse(read(voice.registrySource));
    assert.deepEqual(Object.keys(registry.assets).sort(), ['hero_launch', 'hero_stop']);
    assert.doesNotMatch(JSON.stringify(registry), /\.wav|reviewer|originalFile|loudness|manifest/i);
    for (const [id, entry] of Object.entries(registry.assets)) {
      assert(voice.entryApproved(registry, entry));
      assert.equal(entry.connectionStatus, 'connected');
      assert.equal(entry.gameEvent, id === 'hero_launch' ? 'AIM_POWER_TO_FLYING' : 'FLYING_TO_RESULT');
      assert.equal(entry.file, 'assets/audio/voices/dist/' + id + '.mp3');
      assert(read(entry.file).length > 0);
    }

    const actual = [];
    for (const item of fs.readdirSync(site, { recursive: true, withFileTypes: true })) {
      if (item.isDirectory()) continue;
      assert(item.isFile(), item.name);
      const file = path.relative(site, path.join(item.parentPath, item.name)).split(path.sep).join('/');
      assert.doesNotMatch(file, /(?:^|\/)(?:picture|tests|scripts|work|docs|original)\/|manifest|\.wav$/i);
      actual.push(file);
    }
    assert.deepEqual(actual.sort(), [...expected].sort(), 'publish only runtime files');
    assert.equal(count, actual.length);
    console.log('Pages PASS:', count, 'files under /Flash-game/, 51 sprite pairs, 2 reviewed voices, no extras.');
  } finally {
    fs.rmSync(temp, { recursive: true, force: true });
  }
}

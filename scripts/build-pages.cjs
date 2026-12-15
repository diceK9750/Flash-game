'use strict';
// Usage: node scripts/build-pages.cjs <new directory>
// Copy named runtime files only. Never mirror the checkout or reuse old output.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const assert = require('node:assert/strict');

const root = fs.realpathSync(path.resolve(__dirname, '..'));
const scripts = ['config', 'physics', 'game', 'sprites', 'graphics', 'hero', 'ui', 'audio', 'voice', 'input', 'main'];
// Explicit PNG stems, paired with their JSON metadata. tests/pages.cjs compares
// this list with the enabled definitions so neither missing nor obsolete art ships.
const sprites = [
  'hero/hero_idle_comic_v1/hero_idle_sheet_288x288',
  'hero/hero_flight_comic_v1/hero_flight_loop_sheet_384x288',
  'hero/hero_aerial_up_comic_v1/hero_aerial_up_sheet_384x288',
  'hero/hero_aerial_down_comic_v1/hero_aerial_down_sheet_384x288',
  'hero/hero_ground_bounce_comic_v1/hero_ground_bounce_sheet_384x288',
  'hero/hero_hit_hd_v1/hero_hit_sheet_288x288',
  'hero/hero_special_reaction_comic_v1/hero_special_reaction_sheet_384x288',
  'hero/hero_stop_result_comic_v1/hero_stop_result_sheet_384x384',
  'cast/boost_witch_comic_v1/boost_witch_idle_sheet_288x288',
  'cast/boost_witch_comic_v1/boost_witch_used_sheet_384x288',
  'cast/boost_witch_combo_v1/boost_witch_cast_sheet_288x288',
  'cast/boost_witch_cutin_face_v2/boost_witch_cutin_face_sheet_640x320',
  'cast/bounce_fighter_comic_v1/bounce_fighter_idle_sheet_288x288',
  'cast/bounce_fighter_comic_v1/bounce_fighter_kick_sheet_384x288',
  'cast/bounce_fighter_combo_v1/bounce_fighter_punch_sheet_384x288',
  'cast/bounce_fighter_combo_v1/bounce_fighter_upper_sheet_288x288',
  'cast/bounce_fighter_cutin_face_v2/bounce_fighter_cutin_face_sheet_640x320',
  'cast/brake_thief_comic_v1/brake_thief_idle_sheet_288x288',
  'cast/brake_thief_comic_v1/brake_thief_used_sheet_384x288',
  'cast/brake_thief_special_v1/brake_thief_shadow_sheet_288x288',
  'cast/brake_thief_special_v1/brake_thief_slash_sheet_288x288',
  'cast/brake_thief_cutin_face_v2/brake_thief_cutin_face_sheet_640x320',
  'cast/angle_jester_comic_v1/angle_jester_idle_sheet_288x288',
  'cast/angle_jester_comic_v1/angle_jester_used_sheet_384x288',
  'cast/angle_jester_special_v1/angle_jester_handstand_sheet_288x288',
  'cast/angle_jester_special_v1/angle_jester_tada_sheet_288x288',
  'cast/angle_jester_cutin_face_v2/angle_jester_cutin_face_sheet_640x320',
  'cast/dash_warrior_comic_v1/dash_warrior_idle_sheet_288x288',
  'cast/dash_warrior_special_v1/dash_warrior_windup_sheet_384x288',
  'cast/dash_warrior_special_v1/dash_warrior_thrust_sheet_384x288',
  'cast/dash_warrior_special_v1/dash_warrior_finish_sheet_384x384',
  'cast/dash_warrior_cutin_face_v2/dash_warrior_cutin_face_sheet_640x320',
  'cast/guard_sage_comic_v1/guard_sage_idle_sheet_288x288',
  'cast/guard_sage_special_v1/guard_sage_chant_sheet_288x288',
  'cast/guard_sage_special_v1/guard_sage_barrier_sheet_288x288',
  'cast/guard_sage_cutin_face_v2/guard_sage_cutin_face_sheet_640x320',
  'cast/stopper_cleric_comic_v1/stopper_cleric_idle_sheet_288x288',
  'cast/stopper_cleric_special_v1/stopper_cleric_pray_sheet_288x288',
  'cast/stopper_cleric_special_v1/stopper_cleric_release_sheet_288x288',
  'cast/stopper_cleric_cutin_face_v2/stopper_cleric_cutin_face_sheet_640x320',
  'cast/merchant_comic_v1/merchant_idle_sheet_288x288',
  'cast/merchant_cutin_face_v2/merchant_cutin_face_sheet_640x320',
  'cast/boost_witch_comic_v1/boost_witch_cape_back_v1',
  'cast/bounce_fighter_comic_v1/bounce_fighter_scarf_back_v1',
  'cast/brake_thief_comic_v1/brake_thief_hair_back_v1',
  'cast/dash_warrior_comic_v1/dash_warrior_cape_back_v1',
  'cast/guard_sage_comic_v1/guard_sage_cape_back_v1',
  'cast/stopper_cleric_comic_v1/stopper_cleric_hair_back_v1',
  'cast/merchant_comic_v1/merchant_hair_back_v1',
  'cast/angle_jester_comic_v1/angle_jester_idle_loop_v1',
  'truck/truck_comic_v1/truck_idle_sheet_576x288',
];
const voices = {
  hero_launch: 'fd66344396ef42a45c893f66da4c54689e87141c6cde9a08c12354b1fbe149d5',
  hero_stop: '6bd641876bbace52b523e8d0c2422cb965a5e13d0911208d2693d368499d14a6'
};

function read(file) {
  const source = path.join(root, file);
  const stat = fs.lstatSync(source);
  assert(stat.isFile() && stat.nlink === 1 && fs.realpathSync(source) === source, 'Unsafe Pages source: ' + file);
  return fs.readFileSync(source);
}

function runtimeSprite(bytes) {
  const { id, animation, cellW, cellH, frameWidth, frameHeight, frames, fps, loop, pivot, smoothing, sequence } = JSON.parse(bytes);
  return { id, animation, cellW, cellH, frameWidth, frameHeight, frames, fps, loop, pivot, smoothing, sequence };
}

function runtimeVoices(registry, files) {
  assert.equal(registry.authenticityStatus, 'per-entry');
  const assets = {};
  for (const [id, hash] of Object.entries(voices)) {
    const entry = registry.assets[id];
    const file = 'assets/audio/voices/dist/' + id + '.mp3';
    assert.equal(entry.file, file);
    assert.equal(entry.connectionStatus, 'connected');
    assert.equal(entry.authenticityStatus, 'reviewed');
    assert.equal(entry.humanReviewed, true);
    assert(typeof entry.sourceProvenance === 'string' && entry.sourceProvenance.trim());
    assert.equal(entry.source.tool, 'Google AI Studio (TTS)');
    assert.equal(entry.source.mp3Sha256, hash);
    const bytes = read(file);
    assert.equal(createHash('sha256').update(bytes).digest('hex'), hash, 'Unreviewed audio: ' + file);
    files.set(file, bytes);
    const { gameEvent, priority, connectionStatus, authenticityStatus, humanReviewed } = entry;
    assets[id] = { file, gameEvent, priority, connectionStatus, authenticityStatus, humanReviewed,
      sourceProvenance: 'Human-reviewed Google AI Studio (TTS) recording' };
  }
  return { schemaVersion: 1, authenticityStatus: 'per-entry', assets };
}

function buildPages(destination) {
  const files = new Map();
  for (const file of ['index.html', '.nojekyll', 'favicon.svg', 'css/style.css', ...scripts.map(name => 'js/' + name + '.js')]) {
    files.set(file, read(file));
  }
  // Only the transparent in-game cels. Never package the design sheets.
  const hero = 'assets/sprites/hero/hero_flight_comic_v1/hero_repertoire.png';
  const cels = read(hero);
  assert.equal(createHash('sha256').update(cels).digest('hex'), '86d88621c4142bdf1bfad08ef2442b8e03768bcb9935588851a349bdffeffba8');
  files.set(hero, cels);
  for (const stem of sprites) {
    const image = 'assets/sprites/' + stem + '.png';
    const metadata = image.replace(/(?:_sheet_\d+x\d+)?\.png$/, '.json');
    files.set(image, read(image));
    files.set(metadata, JSON.stringify(runtimeSprite(read(metadata))));
  }
  const registry = 'assets/audio/voices/voice-registry.json';
  files.set(registry, JSON.stringify(runtimeVoices(JSON.parse(read(registry)), files)));

  fs.mkdirSync(destination); // Fails on an existing path, including a symlink.
  for (const [file, bytes] of files) {
    const target = path.join(destination, file);
    fs.mkdirSync(path.dirname(target), { recursive: true });
    fs.writeFileSync(target, bytes, { flag: 'wx' });
  }
  return files.size;
}

if (require.main === module) {
  assert.equal(process.argv.length, 3, 'Usage: node scripts/build-pages.cjs <new directory>');
  console.log('Pages site built:', buildPages(path.resolve(process.argv[2])), 'files');
}
module.exports = { buildPages };

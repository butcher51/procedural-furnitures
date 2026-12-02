import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createKit } from '../../src/core/kit.js';
import { createRng } from '../../src/core/rng.js';
import { cycledGroup, generateItem, groupApplies } from '../../src/core/item.js';
import { disposeObject, groupParts, mergeByMaterial } from '../../src/core/merge.js';
import { oklch } from '../../src/core/palette.js';
import { keyColor, keyKind } from '../../src/core/roles.js';
import { WARDROBE_CHECKS } from '../invariants/wardrobe-checks.js';
import wardrobe from '../../src/furniture/wardrobe/index.js';
import { buildGarments, GARMENT_KINDS, garmentTris, layoutRail, maxLength, MOOD_KINDS, recordTris } from '../../src/furniture/wardrobe/garments.js';
import { clothesLayout, rails, slidingLayout, surfaces, wardrobeLayout } from '../../src/furniture/wardrobe/layout.js';
import { LOOKS, STYLE_WEIGHTS } from '../../src/furniture/wardrobe/params.js';
import { TEMPLATE_WEIGHTS, WARDROBE_TEMPLATES } from '../../src/furniture/wardrobe/templates.js';
import { checkInvariants, meshesOf } from '../helpers/invariants.js';
import { geometryStats } from '../helpers/geometry-stats.js';
import { formatFailures, sweep } from '../helpers/sweep.js';

const SEEDS = Array.from({ length: 2000 }, (_, i) => i + 1);
const gen = (n, rerolls = {}) => generateItem(wardrobe, 'wardrobe-test', n, rerolls);
const all = SEEDS.map((n) => gen(n));
const STYLES = Object.keys(STYLE_WEIGHTS);

const HEIGHT = {
  modern: [1.85, 2.25], midcentury: [1.7, 2.0], shaker: [1.85, 2.25], flush: [1.95, 2.25], shoji: [1.95, 2.25], barn: [1.95, 2.25],
  classic: [1.8, 2.1], provincial: [1.8, 2.1], cottage: [1.8, 2.1], tube: [1.5, 1.8], aframe: [1.5, 1.8], pipe: [1.55, 1.85], turned: [1.45, 1.7],
};
const WIDTH = { hinged: [0.82, 2.2], sliding: [1.2, 2.2], armoire: [0.9, 1.55], rack: [0.8, 1.6] };
const DEPTH = { hinged: [0.55, 0.62], sliding: [0.6, 0.68], armoire: [0.52, 0.62], tube: [0.4, 0.55], aframe: [0.4, 0.55], pipe: [0.4, 0.55], turned: [0.42, 0.5] };

const inRange = (p, key, lo, hi) => assert.ok(p[key] >= lo - 1e-9 && p[key] <= hi + 1e-9, `${p.seed} ${p.style}/${p.look}: ${key} ${p[key]} not in [${lo}, ${hi}]`);
const sum = (weights) => Object.values(weights).reduce((a, b) => a + b, 0);
const lightness = (key) => oklch(keyColor(key)).L;

test('wardrobe: definition contract', () => {
  assert.equal(wardrobe.id, 'wardrobe');
  assert.equal(wardrobe.plural, 'wardrobes');
  assert.deepEqual(wardrobe.cell, { spacing: 2.6, spacingZ: 2.2, gridSize: 7 });
  assert.equal(wardrobe.mixWeight, 0.5);
  assert.equal(wardrobe.kinds, undefined);
  assert.deepEqual(wardrobe.cycled, { id: 'look', byStyle: LOOKS });
  assert.ok(Math.abs(sum(STYLE_WEIGHTS) - 1) < 1e-9);
  assert.ok(wardrobe.groups.find((g) => g.id === 'look'));
  assert.deepEqual(Object.keys(wardrobe.styles), STYLES);
});

test('wardrobe: cycledGroup reads the per-style look tables', () => {
  const group = cycledGroup(wardrobe);
  assert.equal(group.id, 'look');
  assert.equal(group.byStyle, LOOKS);
  assert.equal(group.tables.length, STYLES.length);
  for (const style of STYLES) {
    assert.deepEqual(group.weightsFor({ style }), LOOKS[style]);
    assert.ok(Math.abs(sum(LOOKS[style]) - 1) < 1e-9, style);
  }
  assert.throws(() => group.weightsFor({ style: 'nope' }));
});

test('wardrobe: every param is owned by exactly one group', () => {
  const owner = new Map();
  for (const group of wardrobe.groups) for (const field of group.fields) {
    assert.ok(!owner.has(field), `${field} owned twice`);
    owner.set(field, group.id);
  }
  for (const p of all.slice(0, 300)) {
    for (const key of Object.keys(p)) if (key !== 'seed' && key !== 'type') assert.ok(owner.has(key), `${p.seed}: unowned param ${key}`);
    for (const field of owner.keys()) assert.ok(field in p, `${p.seed}: missing ${field}`);
  }
});

test('wardrobe: same seed and rerolls give deep-equal params, and params are JSON', () => {
  for (const n of SEEDS.slice(0, 200)) {
    assert.deepEqual(gen(n), gen(n));
    assert.deepEqual(gen(n, { shape: 2, finish: 1, look: 3, clothes: 2 }), gen(n, { shape: 2, finish: 1, look: 3, clothes: 2 }));
    assert.deepEqual(JSON.parse(JSON.stringify(gen(n))), gen(n));
  }
});

test('wardrobe: style distribution is within 4 pp of the weights over 2000 seeds', () => {
  for (const [style, weight] of Object.entries(STYLE_WEIGHTS)) {
    const share = all.filter((p) => p.style === style).length / all.length;
    assert.ok(Math.abs(share - weight) <= 0.04, `${style}: ${share} vs ${weight}`);
  }
  for (const style of STYLES) for (const look of Object.keys(LOOKS[style])) assert.ok(all.some((p) => p.style === style && p.look === look), `${style}/${look}`);
});

test('wardrobe: template weights sum to one and every template is reachable', () => {
  for (const [family, leaves] of Object.entries(TEMPLATE_WEIGHTS)) {
    for (const [count, looks] of Object.entries(leaves)) {
      for (const [look, weights] of Object.entries(looks)) {
        assert.ok(Math.abs(sum(weights) - 1) < 1e-9, `${family}/${count}/${look}`);
        for (const id of Object.keys(weights)) {
          assert.equal(WARDROBE_TEMPLATES[id].family, family);
          assert.equal(WARDROBE_TEMPLATES[id].leaves, Number(count));
        }
      }
    }
  }
  const seen = new Set(all.map((p) => p.template));
  for (const id of Object.keys(WARDROBE_TEMPLATES)) assert.ok(seen.has(id), `template ${id} never rolled`);
});

test('wardrobe: shape, base and front params respect the spec ranges', () => {
  for (const p of all) {
    for (const [key, value] of Object.entries(p)) if (typeof value === 'number') assert.ok(Number.isFinite(value), `${p.seed}: ${key}`);
    assert.ok(p.look in LOOKS[p.style], `${p.seed}: ${p.look} not a ${p.style} look`);
    inRange(p, 'width', ...WIDTH[p.style]);
    inRange(p, 'height', ...HEIGHT[p.look]);
    inRange(p, 'depth', ...DEPTH[p.style === 'rack' ? p.look : p.style]);
    if (p.style === 'rack') {
      assert.deepEqual([p.leafCount, p.panel, p.hasFronts, p.interiorVisible, p.topKind], [0, 0, false, true, 'none']);
      assert.equal(p.rackFrame, { tube: 'utube', aframe: 'aframe', pipe: 'pipe', turned: 'posts' }[p.look]);
      assert.ok(p.legHeight === 0 && p.legCount === 0);
      assert.ok(p.garmentCount >= 1, `${p.seed}: empty rack`);
      if (p.look === 'pipe') assert.ok(p.height + 0.3 <= 2.15 + 1e-9);
      if (p.rackFoot === 'plank') assert.ok(p.rackShelf && p.rackShelfHeight >= 0.05 && p.rackShelfHeight <= 0.08);
      continue;
    }
    assert.ok(p.height / p.depth <= 4.2 + 1e-9, `${p.seed}: tall and shallow`);
    inRange(p, 'panel', 0.018, 0.025);
    assert.ok(p.leafCount >= 2 && p.leafCount <= 4);
    if (p.style === 'armoire') assert.ok(p.leafCount <= 3);
    if (p.style === 'sliding') assert.ok(p.leafCount <= 3);
    assert.ok(p.legHeight <= 0.11 * p.height + 1e-9);
    inRange(p, 'legHeight', 0.06, 0.22);
    assert.ok(p.width + 2 * Math.max(p.topOverhang, p.crownProjection) <= 2.3 + 1e-9);
    assert.ok(p.height + p.pedimentRise <= 2.25 + 1e-9, `${p.seed}: pediment tops ${p.height + p.pedimentRise}`);
    if (p.topKind === 'overhang') inRange(p, 'topOverhang', 0.008, 0.02);
    if (p.topKind === 'flush') assert.equal(p.topOverhang, 0);
    if (p.topKind === 'flush' || p.topKind === 'overhang') inRange(p, 'topThickness', 0.018, 0.03);
    if (p.topKind === 'cornice' || p.topKind === 'pediment') inRange(p, 'crownHeight', p.style === 'armoire' ? 0.08 : 0.05, p.style === 'armoire' ? 0.14 : 0.08);
    if (p.topKind === 'pediment') inRange(p, 'pedimentRise', 0.1 - 1e-9, 0.18);
    if (p.style === 'armoire') assert.ok(p.topKind !== 'flush' && p.legHeight >= 0.06 - 1e-9, `${p.seed}: armoire needs a crown and a raised base`);
    if (p.style === 'armoire' && p.topKind !== 'overhang') assert.ok(p.crownHeight >= 0.06);
    if (p.baseKind === 'legs' || p.baseKind === 'frameLegs') {
      assert.equal(p.legCount, p.width > 1.5 ? 6 : 4);
      assert.ok(p.legSplay <= 0.15 * p.legHeight + 1e-9 && p.legSplay <= p.legInsetX + 1e-9);
      assert.ok(p.legInsetX <= 0.12 + 1e-9);
      if (p.look !== 'midcentury') assert.equal(p.legSplay, 0);
    } else assert.equal(p.legCount, 0);
    assert.ok(p.baseFinish !== 'white' && p.roles.base && !p.roles.base.startsWith('white'));
    inRange(p, 'gap', 0.003, 0.008);
    inRange(p, 'frontBevel', 0.003, 0.005);
    inRange(p, 'frontThickness', 0.018, 0.024);
    assert.ok(p.frameWidth >= p.panel - 1e-9);
    if (p.construction === 'inset') inRange(p, 'reveal', 0.002, 0.003);
    if (p.style === 'sliding') {
      assert.equal(p.construction, 'inset');
      inRange(p, 'overlap', 0.03, 0.06);
      inRange(p, 'trackGap', 0.006, 0.01);
      assert.ok(p.slideOpen === 0 || (p.slideOpen >= 0.35 && p.slideOpen <= 0.8));
      if (p.look === 'barn' || p.mirrorDoors !== 'none') assert.equal(p.slideOpen, 0);
      assert.equal(p.interiorVisible, p.slideOpen > 0);
    }
  }
});

test('wardrobe: hardware, finish and roles respect the deferred-issue rules', () => {
  let woodDoors = 0;
  const darkWoods = ['walnut', 'cherry', 'mahogany'];
  let plain = 0;
  for (const p of all) {
    assert.ok(new Set(Object.values(p.roles).filter(Boolean)).size <= 4, `${p.seed}: ${Object.values(p.roles)}`);
    assert.equal(p.woodName === null, p.grain === 'none');
    if (darkWoods.includes(p.woodName)) assert.equal(p.grain, 'fine', `${p.seed}: dark ${p.woodName} grain`);
    if (p.grain !== 'none' && !darkWoods.includes(p.woodName)) {
      woodDoors++;
      if (p.grain === 'plain') plain++;
    }
    for (const key of Object.values(p.roles)) if (key) assert.ok(key.includes(':'), `${p.seed}: ${key}`);
    if (p.style === 'rack') {
      assert.deepEqual([p.doorHandle, p.drawerHandle, p.knobDiameter], ['none', 'none', 0]);
      assert.ok(p.roles.frame && p.roles.decor && !p.roles.body);
      continue;
    }
    inRange(p, 'handleY', 0.95, 1.15);
    if (p.doorHandle === 'knob') inRange(p, 'knobDiameter', 0.032, 0.042);
    if (p.doorHandle === 'ring') inRange(p, 'ringDiameter', 0.05, 0.065);
    if (p.hardwareFinish !== 'none' && p.hardwareFinish !== 'front') {
      assert.ok(Math.abs(lightness(p.roles.hardware) - lightness(p.roles.front)) >= 0.3 - 1e-9, `${p.seed}: ${p.roles.hardware} on ${p.roles.front}`);
      if (p.hardwareFinish === 'wood') assert.equal(keyKind(p.roles.hardware), 'wood');
    }
    if (p.interiorVisible) assert.ok(p.roles.decor && p.mirrorDoors === 'none');
    else assert.equal(p.roles.decor, null);
    if (p.mirrorDoors !== 'none') assert.ok(p.roles.mirror);
  }
  assert.ok(plain / woodDoors >= 0.55, `plain grain share ${plain / woodDoors}`);
});

test('wardrobe: review round 1 rules hold', () => {
  for (const p of all) {
    assert.notEqual(p.grain, 'bold');
    assert.equal(p.grainMode, 'classic');
    if (p.style === 'rack') continue;
    if (p.look === 'barn' && p.frontFinish === 'metal') assert.ok(oklch(keyColor(p.roles.front)).L >= 0.4, `${p.seed}: dark barn front ${p.roles.front}`);
    if (p.frontFinish === 'accent' || p.frontFinish === 'painted') {
      assert.ok(oklch(keyColor(p.roles.front)).L >= 0.3, `${p.seed}: dark front`);
      if (p.frontFinish === 'accent') assert.ok(Math.abs(lightness(p.roles.front) - lightness(p.roles.body)) >= 0.1 - 1e-9, `${p.seed}: accent too close to body`);
    }
    if (p.interiorVisible) assert.ok(p.insertKind === 'none' || p.insertKind === 'paper', `${p.seed}: hidden insert ${p.insertKind}`);
    if (p.mirrorDoors === 'centre') assert.ok(p.insertKind === 'none' || p.insertKind === 'mirror');
    if (p.insertKind !== 'none') assert.ok(p.roles.insert, `${p.seed}: ${p.insertKind} insert has no role`);
    if (p.look === 'flush' && p.insertKind !== 'none') assert.ok(p.paneMaterials.includes('insert'), `${p.seed}: insert never shows`);
  }
});

test('wardrobe: style signatures hold', () => {
  const hinged = all.filter((p) => p.style === 'hinged');
  assert.ok(hinged.every((p) => p.topKind !== 'pediment' && p.leafCount >= 2 && p.width >= 0.82));
  for (const p of hinged) {
    const { layout } = wardrobeLayout(p);
    const doors = layout.fronts.filter((f) => f.kind === 'door');
    assert.ok(doors.length + layout.open.length >= 2, `${p.seed}: ${doors.length} doors`);
    for (const door of doors) assert.ok(door.x1 - door.x0 <= 0.6 + 1e-6, `${p.seed}: door ${door.x1 - door.x0}`);
  }
  const sliding = all.filter((p) => p.style === 'sliding');
  for (const p of sliding) {
    const { layout } = slidingLayout(p);
    assert.ok(layout.fronts.length >= 2);
    for (const panel of layout.fronts) assert.ok(panel.x1 - panel.x0 >= 0.6 - 1e-6, `${p.seed}: panel ${panel.x1 - panel.x0}`);
  }
  assert.ok(sliding.some((p) => p.slideOpen > 0) && sliding.some((p) => p.look === 'barn') && sliding.some((p) => p.mirrorDoors === 'panes'));
  const armoires = all.filter((p) => p.style === 'armoire');
  assert.ok(armoires.some((p) => p.topKind === 'pediment') && armoires.some((p) => p.mirrorDoors === 'centre'));
  assert.ok(armoires.filter((p) => p.leafCount === 3).every((p) => p.mirrorDoors === 'centre' || p.insertKind === 'mirror'));
  assert.ok(all.some((p) => p.openBay) && all.some((p) => p.hatShelf) && all.some((p) => p.topRow > 0) && all.some((p) => p.mirrorDoors === 'one'));
});

test('wardrobe: fronts group does not apply to racks, clothes only where an interior shows', () => {
  const groups = Object.fromEntries(wardrobe.groups.map((g) => [g.id, g]));
  for (const p of all) {
    assert.equal(groupApplies(wardrobe, 'fronts', p), p.style !== 'rack');
    assert.equal(groupApplies(wardrobe, 'hardware', p), p.style !== 'rack');
    assert.equal(groupApplies(wardrobe, 'clothes', p), p.interiorVisible);
    const painted = Object.values(p.roles).some((k) => k && k.startsWith('solid:'));
    assert.equal(groups.palette.appliesTo(p), painted);
    if (p.interiorVisible) {
      assert.ok(p.clothesMood !== 'none' && p.garmentColors.length === 5 && p.density >= 0.35);
      assert.equal(p.garmentCount, clothesLayout(p).garments.flat().length);
    } else assert.equal(p.garmentCount, 0);
    if (p.style === 'hinged' || p.style === 'armoire') assert.equal(p.interiorVisible, p.openBay);
  }
});

test('wardrobe: re-rolls keep their promises', () => {
  for (const n of SEEDS.slice(0, 120)) {
    const base = gen(n);
    const furniture = (p) => Object.fromEntries(Object.entries(p).filter(([key]) => !wardrobe.groups.find((g) => g.id === 'clothes').fields.includes(key)));
    if (base.interiorVisible) assert.deepEqual(furniture(gen(n, { clothes: 1 })), furniture(base));
    if (base.style === 'rack') {
      const again = gen(n, { fronts: 2, hardware: 3 });
      for (const key of [...wardrobe.groups.find((g) => g.id === 'fronts').fields, ...wardrobe.groups.find((g) => g.id === 'hardware').fields]) assert.deepEqual(again[key], base[key], key);
    }
    assert.equal(gen(n, { look: 1 }).style, base.style);
    assert.notEqual(gen(n, { look: 1 }).look, base.look);
    const styles = new Set([0, 1, 2, 3].map((k) => gen(n, { style: k }).style));
    assert.equal(styles.size, 4);
  }
});

function rail(overrides = {}) {
  return { id: 'r', x0: -0.5, x1: 0.5, y: 1.8, z: 0, radius: 0.014, depth: 0.55, floor: 0.06, from: -0.5, to: 0.5, ...overrides };
}

const colours = ['#8a6f5a', '#5a6f8a', '#6f8a5a', '#8a5a6f', '#7a7a7a', '#b0a060'];

function lay(seed, options = {}, railOverrides = {}) {
  return layoutRail(createRng(String(seed)), [rail(railOverrides)], { mood: 'lived', density: 0.8, sortBy: 'none', colours, ...options })[0];
}

test('layoutRail: garments stay inside the rail, never overlap and hang above the floor', () => {
  for (let seed = 1; seed <= 300; seed++) {
    for (const mood of Object.keys(MOOD_KINDS)) {
      for (const sortBy of ['none', 'length', 'colour']) {
        const r = rail({ y: 1.5 + (seed % 5) * 0.1, floor: seed % 3 === 0 ? 0.6 : 0.06 });
        const records = lay(seed, { mood, sortBy, density: 0.35 + (seed % 7) * 0.09 }, r);
        const span = [r.from + 0.03, r.to - 0.03];
        records.forEach((rec, i) => {
          const half = rec.t / 2 + (rec.w / 2) * Math.sin((Math.abs(rec.yaw) * Math.PI) / 180);
          assert.ok(rec.x - half >= span[0] - 1e-9 && rec.x + half <= span[1] + 1e-9, `seed ${seed}: garment ${i} leaves the rail`);
          assert.ok(rec.h <= maxLength(r) + 1e-9, `seed ${seed}: ${rec.kind} ${rec.h} too long`);
          assert.ok(rec.w <= r.depth - 0.03 + 1e-9);
          assert.ok(Math.abs(rec.yaw) <= 3 + 1e-9);
          assert.equal(Math.round(rec.x * 1000) / 1000, rec.x);
          if (i === 0) return;
          const prev = records[i - 1];
          const need = (prev.t + rec.t) / 2 + (prev.w * Math.sin((Math.abs(prev.yaw) * Math.PI) / 180) + rec.w * Math.sin((Math.abs(rec.yaw) * Math.PI) / 180)) / 2 + 0.003;
          assert.ok(rec.x - prev.x >= need - 1e-9, `seed ${seed}: garments ${i - 1} and ${i} overlap`);
        });
        const accents = records.filter((rec) => rec.c === 5).length;
        assert.ok(accents <= Math.floor(records.length / 4), `seed ${seed}: ${accents} accents in ${records.length}`);
      }
    }
  }
});

test('layoutRail: deterministic, sorted as asked, filled to the density and within budget', () => {
  assert.deepEqual(lay(7), lay(7));
  assert.notDeepEqual(lay(7), lay(8));
  const byLength = lay(11, { sortBy: 'length', density: 0.9 });
  for (let i = 1; i < byLength.length; i++) assert.ok(byLength[i - 1].h >= byLength[i].h);
  for (let seed = 1; seed <= 100; seed++) {
    const records = lay(seed, { density: 0.5 });
    const first = records[0];
    const last = records[records.length - 1];
    const filled = (last.x + last.t / 2 - (first.x - first.t / 2)) / 0.94;
    assert.ok(records.length >= 3 && filled >= 0.35, `seed ${seed}: fill ${filled}`);
  }
  const capped = lay(3, { budget: 450, density: 0.95 });
  assert.ok(recordTris(capped) <= 450);
  const low = lay(5, {}, { y: 1.0, floor: 0.2 });
  assert.ok(low.every((rec) => rec.kind !== 'coat' && rec.kind !== 'dress'));
  assert.deepEqual(lay(5, {}, { y: 0.3, floor: 0.2 }), []);
});

test('buildGarments: triangles match the tallies, one vertex-colour mesh with record ranges', () => {
  const kit = createKit();
  const mat = kit.materials.vertexColor();
  for (const kind of Object.keys(GARMENT_KINDS)) {
    const record = { k: 'garment', kind, x: 0.1, z: 0, w: 0.4, h: GARMENT_KINDS[kind].length[0], t: 0.03, c: 1, yaw: 2, hook: 0.07 };
    const mesh = buildGarments([record, { ...record, x: 0.2, c: 5 }], rail(), { garments: colours.slice(0, 5), hanger: '#2a2a2c' }, mat);
    assert.equal(mesh.geometry.attributes.position.count / 3, 2 * garmentTris(kind), kind);
    assert.ok(mesh.geometry.attributes.color && !mesh.geometry.attributes.uv);
    assert.equal(mesh.userData.garments.length, 2);
    assert.equal(mesh.userData.garments.reduce((s, r) => s + r.count, 0), mesh.geometry.attributes.position.count);
  }
});

test('surfaces describe the top, hat shelves and rack shelves consistently with the clothes layout', () => {
  for (const p of all.slice(0, 400)) {
    const list = surfaces(p);
    for (const s of list) assert.ok(s.x1 > s.x0 && s.clear > 0 && s.zFront > s.zBack, `${p.seed}: ${s.id}`);
    assert.equal(list.filter((s) => s.id.startsWith('hat')).length, p.hatShelf ? wardrobeLayout(p).layout.open.length : 0);
    assert.equal(list.some((s) => s.id === 'rackShelf'), p.style === 'rack' && p.rackShelf);
    assert.deepEqual(surfaces(p), list);
    assert.equal(rails(p).length > 0, p.interiorVisible);
  }
});

test('describe lists every group section and swatches', () => {
  const ids = new Set(wardrobe.groups.map((g) => g.id));
  for (const p of all.slice(0, 400)) {
    const { sections, swatches } = wardrobe.describe(p);
    assert.ok(swatches.length >= 1 && swatches.every((s) => /^#[0-9a-f]{6}$/.test(s)));
    for (const s of sections) {
      assert.ok(ids.has(s.group));
      assert.ok(s.rows.length > 0);
    }
    for (const id of ['style', 'look', 'shape', 'base', 'finish']) assert.ok(sections.some((s) => s.group === id), `${p.seed}: no ${id} section`);
    assert.equal(sections.some((s) => s.group === 'fronts'), p.hasFronts);
    assert.equal(sections.some((s) => s.group === 'hardware'), p.hasFronts);
    assert.equal(sections.some((s) => s.group === 'clothes'), p.interiorVisible);
  }
});

test('invariants and wardrobe checks hold over 500 seeds', () => {
  const run = (context) => {
    const full = { ...context, partMeshes: meshesOf(context.root), mergedMeshes: meshesOf(context.object) };
    return [...checkInvariants(context), ...WARDROBE_CHECKS.flatMap((check) => check(full))];
  };
  const { failures } = sweep('wardrobe', 500, run);
  assert.equal(failures.length, 0, formatFailures(failures));
});

test('every style builds within the triangle and draw budgets, and the build is pure', () => {
  const kit = createKit();
  const tris = [];
  for (const n of SEEDS.slice(0, 500)) {
    const p = gen(n);
    const object = mergeByMaterial(groupParts(wardrobe.build(p, kit)));
    const stats = geometryStats(object);
    assert.ok(stats.drawCalls <= 4, `${p.seed}: ${stats.drawCalls} draws`);
    assert.ok(stats.triangles <= 6000, `${p.seed}: ${stats.triangles} tris`);
    tris.push(stats.triangles);
    if (n <= 40) {
      const again = mergeByMaterial(groupParts(wardrobe.build(p, kit)));
      assert.deepEqual(geometryStats(again), stats);
      disposeObject(again);
    }
    disposeObject(object);
  }
  tris.sort((a, b) => a - b);
  assert.ok(tris[Math.floor(tris.length * 0.95)] <= 4500, `p95 ${tris[Math.floor(tris.length * 0.95)]}`);
});

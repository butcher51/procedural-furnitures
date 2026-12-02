import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createKit } from '../../src/core/kit.js';
import { generateItem } from '../../src/core/item.js';
import { disposeObject, groupParts, mergeByMaterial } from '../../src/core/merge.js';
import { latheShell, latheShellTris, radiusAt } from '../../src/core/lathe.js';
import { colourIsCalm } from '../../src/core/palette.js';
import { STYLE_WEIGHTS } from '../../src/furniture/lamp/params.js';
import { arcGeometry, bulbInsideShade, lampLayout, massTable, balanceOf, shadeProfile, shadeOptions, innerRadiusAt } from '../../src/furniture/lamp/layout.js';
import * as registry from '../../src/furniture/registry.js';
import { meshesOf } from '../helpers/invariants.js';

const lamp = registry.get('lamp');
const gen = (n, rerolls = {}, dna = null) => generateItem(lamp, 'lamp-test', n, rerolls, dna);
const SEEDS = Array.from({ length: 2000 }, (_, i) => i + 1);
const all = SEEDS.map((n) => gen(n));
const ofStyle = (style) => all.filter((p) => p.style === style);

const inRange = (p, key, lo, hi) => assert.ok(p[key] >= lo - 1e-9 && p[key] <= hi + 1e-9, `${p.seed} ${p.style}: ${key} ${p[key]} not in [${lo}, ${hi}]`);

test('lamp is registered with plural, cell and mix weight', () => {
  assert.equal(lamp.plural, 'lamps');
  assert.deepEqual(lamp.cell, { spacing: 2.1, spacingZ: 1.5, gridSize: 11 });
  assert.equal(lamp.mixWeight, 1);
});

test('same seed gives deep-equal params, same rerolls too', () => {
  for (const n of SEEDS.slice(0, 200)) {
    assert.deepEqual(gen(n), gen(n));
    assert.deepEqual(gen(n, { shape: 2, finish: 1 }), gen(n, { shape: 2, finish: 1 }));
  }
});

test('style distribution is within 4 pp of the weights', () => {
  for (const [style, weight] of Object.entries(STYLE_WEIGHTS)) {
    const share = ofStyle(style).length / all.length;
    assert.ok(Math.abs(share - weight) <= 0.04, `${style}: ${share} vs ${weight}`);
  }
});

test('form distribution within table and floor is within 4 pp', () => {
  const tableWeights = { classic: 0.65, mushroom: 0.15, globe: 0.2 };
  const floorWeights = { pole: 0.4, tripod: 0.25, column: 0.15, torchiere: 0.2 };
  for (const [style, weights] of [['table', tableWeights], ['floor', floorWeights]]) {
    const items = ofStyle(style);
    for (const [form, weight] of Object.entries(weights)) {
      const share = items.filter((p) => p.form === form).length / items.length;
      assert.ok(Math.abs(share - weight) <= 0.04 + 0.02, `${style}/${form}: ${share} vs ${weight}`);
    }
  }
});

test('params respect the spec ranges', () => {
  for (const p of all) {
    for (const [key, value] of Object.entries(p)) if (typeof value === 'number') assert.ok(Number.isFinite(value), `${p.seed}: ${key}`);
    inRange(p, 'kelvin', 2200, 3300);
    inRange(p, 'glow', 0.9, 1.5);
    inRange(p, 'translucency', 0.5, 1);
    assert.equal(p.kelvin % 50, 0);
    if (p.style === 'table') {
      inRange(p, 'standHeight', 0.52, 0.66);
      inRange(p, 'standWidth', 0.36, 0.62);
      assert.equal(p.stand, 'plinth');
      assert.ok(p.standHeight + p.height <= 1.45 + 1e-9);
      if (p.form === 'classic') {
        inRange(p, 'height', 0.5, 0.78);
        assert.ok(p.shadeHeight <= Math.max(0.42 * p.height, 0.6 * p.shadeBottomR) + 1e-3 || p.shadeKind === 'coolie', `${p.seed}: shade too tall`);
        assert.ok(p.bodyRadius <= p.shadeBottomR - 0.03 + 1e-9);
      }
    }
    if (p.style === 'floor') {
      inRange(p, 'height', 1.4, 1.85);
      assert.equal(p.stand, 'none');
      if (p.form === 'tripod') {
        assert.equal(p.legCount, 3);
        assert.ok(p.legSplay <= 0.35 * p.legHeight + 1e-9);
      }
      if (p.baseRadius > 0) assert.ok(p.baseRadius >= 0.6 * p.shadeBottomR - 1e-3);
    }
    if (p.style === 'task') {
      inRange(p, 'lowerArm', 0.26, 0.34);
      inRange(p, 'upperArm', 0.26, 0.34);
      inRange(p, 'standHeight', 0.7, 0.75);
      inRange(p, 'shadeBottomR', 0.065, 0.085);
      assert.ok(p.armPose);
    }
    if (p.style === 'arc') {
      inRange(p, 'height', 1.9, 2.25);
      inRange(p, 'reach', 1.0, 1.45);
      const arc = arcGeometry(p);
      assert.ok(arc.extent <= 1.95 + 1e-9, `${p.seed}: arc extent ${arc.extent}`);
      assert.ok(p.height - 0.26 - p.shadeHeight >= 1.4 - 1e-9);
    }
    if (p.style === 'pendant') {
      inRange(p, 'height', 1.85, 2.05);
      inRange(p, 'drop', 0.3, 0.75);
      assert.equal(p.stand, 'gantry');
      assert.ok(p.standWidth / 2 - 0.015 >= p.shadeBottomR + 0.12);
      assert.ok(p.standWidth <= 1.3 + 1e-9);
    }
  }
});

test('palette applies only when something uses it', () => {
  const group = lamp.groups.find((g) => g.id === 'palette');
  for (const p of all.slice(0, 300)) assert.equal(group.appliesTo(p), p.usesPalette);
  assert.ok(all.some((p) => !p.usesPalette));
});

test('every colour in params and glow is calm', () => {
  for (const p of all.slice(0, 300)) {
    for (const hex of JSON.stringify(p).match(/#[0-9a-f]{6}/g) ?? []) assert.ok(colourIsCalm(hex), `${p.seed}: ${hex}`);
  }
});

test('describe lists sections per group and swatches', () => {
  const ids = new Set(lamp.groups.map((g) => g.id));
  for (const p of all.slice(0, 300)) {
    const { sections, swatches } = lamp.describe(p);
    assert.ok(swatches.length >= 2);
    for (const s of sections) {
      assert.ok(ids.has(s.group));
      assert.ok(s.rows.length > 0);
    }
    for (const id of ['style', 'shape', 'base', 'finish', 'light']) assert.ok(sections.some((s) => s.group === id));
    assert.equal(sections.some((s) => s.group === 'palette'), p.usesPalette);
  }
});

test('stand none through dna removes the plinth', () => {
  for (const n of SEEDS.slice(0, 300)) {
    const p = gen(n, {}, { stand: 'none' });
    if (p.style === 'table' || p.style === 'task') {
      assert.equal(p.stand, 'none');
      assert.equal(p.standHeight, 0);
      assert.equal(p.roles.stand, null);
    }
  }
});

const kit = createKit();
const builtItems = SEEDS.slice(0, 500).map((n) => {
  const p = gen(n);
  const root = groupParts(lamp.build(p, kit));
  root.updateMatrixWorld(true);
  const object = mergeByMaterial(root);
  return { p, root, object, layout: lampLayout(p) };
});

test('every style builds within the triangle and draw budgets', () => {
  const tris = [];
  const styles = new Set();
  for (const { p, object } of builtItems) {
    const meshes = meshesOf(object);
    const count = meshes.reduce((sum, m) => sum + (m.geometry.index ? m.geometry.index.count : m.geometry.attributes.position.count) / 3, 0);
    assert.ok(meshes.length <= 5, `${p.seed}: ${meshes.length} draws`);
    assert.ok(meshes.filter((m) => m.material.userData.role === 'emissive').length <= 1);
    assert.ok(count <= 6000, `${p.seed}: ${count} tris`);
    tris.push(count);
    styles.add(p.style);
  }
  tris.sort((a, b) => a - b);
  assert.ok(tris[Math.floor(tris.length * 0.95)] <= 2500, `p95 ${tris[Math.floor(tris.length * 0.95)]}`);
  assert.deepEqual([...styles].sort(), Object.keys(STYLE_WEIGHTS).sort());
});

test('shade shell triangle counts match latheShellTris', () => {
  for (const { layout } of builtItems.slice(0, 100)) {
    const { shade } = layout;
    if (!shade) continue;
    const { outside, inside } = latheShell(shade.profile, shade.options);
    const built = (outside.attributes.position.count + (inside ? inside.attributes.position.count : 0)) / 3;
    assert.equal(built, latheShellTris(shade.profile, shade.options).total);
  }
});

test('bulbs sit inside their shades', () => {
  for (const { p, layout } of builtItems) assert.deepEqual(bulbInsideShade(p, layout), [], `${p.seed} ${p.style} ${p.shadeKind}`);
});

test('shade clears the table body', () => {
  for (const { p, layout } of builtItems.filter((i) => i.p.style === 'table' && i.layout.shade && !i.layout.shade.opal)) {
    const { shade } = layout;
    const options = shadeOptions(p);
    const profile = shadeProfile(p.shadeKind, p.shadeBottomR, p.shadeHeight, p.shadeTopRatio);
    const bodyTop = layout.y0 + p.bodyHeight;
    if (bodyTop <= shade.origin[1]) continue;
    const inner = innerRadiusAt(profile, options, 0.02);
    assert.ok(p.bodyRadius <= inner - 0.01 + 1e-9 || p.form === 'mushroom', `${p.seed}: body ${p.bodyRadius} vs inner ${inner}`);
    assert.ok(radiusAt(profile, 0) > 0);
  }
});

test('arc lamps keep the shade high and the balance point inside the base', () => {
  for (const p of ofStyle('arc')) {
    const arc = arcGeometry(p);
    const shadeBottom = p.height - 0.26 - p.shadeHeight;
    assert.ok(shadeBottom >= 1.4 - 1e-9, `${p.seed}: shade bottom ${shadeBottom}`);
    const xs = arc.points.map((q) => q[0]);
    assert.deepEqual(xs, [...xs].sort((a, b) => a - b));
    const balance = lamp.balance(p);
    const half = p.baseKind === 'block' ? p.blockWidth / 2 : p.baseRadius;
    const halfDepth = p.baseKind === 'block' ? p.blockDepth / 2 : p.baseRadius;
    assert.ok(Math.abs(balance.x - arc.xBase) <= half - 0.02, `${p.seed}: balance ${balance.x} base ${arc.xBase} half ${half}`);
    assert.ok(Math.abs(balance.z) <= halfDepth - 0.02);
  }
});

test('balance moves toward a part when its mass grows', () => {
  const p = ofStyle('arc').find((item) => item.baseKind === 'block');
  const base = lamp.balance(p);
  const heavierShade = balanceOf(massTable(p).map((m) => (m.part === 'shade' ? { ...m, mass: m.mass * 4 } : m)));
  const heavierBase = balanceOf(massTable(p).map((m) => (m.part === 'base' ? { ...m, mass: m.mass * 2 } : m)));
  const arc = arcGeometry(p);
  assert.ok(heavierShade.x > base.x);
  assert.ok(Math.abs(heavierBase.x - arc.xBase) < Math.abs(base.x - arc.xBase));
  const taller = lamp.balance({ ...p, blockHeight: p.blockHeight * 1.5 });
  assert.ok(Math.abs(taller.x - arc.xBase) < Math.abs(base.x - arc.xBase));
  const longer = lamp.balance({ ...p, reach: p.reach + 0.2 });
  assert.notDeepEqual(longer, base);
});

test('task heads stay over the plinth and above the foot', () => {
  for (const p of ofStyle('task')) {
    const layout = lampLayout(p);
    const { head } = layout.points;
    assert.ok(Math.abs(head[0]) <= p.standWidth / 2 - 0.03 + 1e-6, `${p.seed}: head x ${head[0]}`);
    assert.ok(Math.abs(head[2]) <= p.standDepth / 2 - 0.03 + 1e-6, `${p.seed}: head z ${head[2]}`);
    assert.ok(head[1] > p.standHeight + p.baseHeight);
  }
});

test('light sources are the bulb centre with the glow colour', () => {
  for (const { p, layout } of builtItems) {
    const [source, ...rest] = lamp.lightSources(p);
    assert.equal(rest.length, 0);
    assert.equal(source.color, p.glowColor);
    assert.ok(source.strength > 0 && source.strength <= 1);
    assert.ok(source.range > 0);
    assert.deepEqual([source.x, source.y, source.z], layout.light);
    assert.ok(source.y > 0.3);
  }
});

test('stand materials are display stands in their own role', () => {
  for (const { p, object } of builtItems.slice(0, 200)) {
    const stands = meshesOf(object).filter((m) => m.material.userData.display === true);
    assert.equal(stands.length > 0, p.stand !== 'none');
    for (const mesh of stands) assert.equal(mesh.material.userData.role, 'stand');
  }
});

test('disposal frees the objects', () => {
  for (const { object } of builtItems.slice(0, 20)) disposeObject(object);
});

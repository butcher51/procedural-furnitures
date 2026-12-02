import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createKit } from '../../src/core/kit.js';
import { generateItem } from '../../src/core/item.js';
import { disposeObject, groupParts, mergeByMaterial } from '../../src/core/merge.js';
import { hexToHsl } from '../../src/core/palette.js';
import rug from '../../src/furniture/rug/index.js';
import { KINDS, STYLES } from '../../src/furniture/rug/params.js';
import { coilColours, rugZones } from '../../src/furniture/rug/build.js';
import { outlinePoints, rugOutline, rugOutlinePoints } from '../../src/furniture/rug/outline.js';
import { fringeComb } from '../../src/furniture/rug/fringe.js';
import { fieldSpec } from '../../src/furniture/rug/motifs.js';

const SEEDS = 2000;
const GEOMETRY_SEEDS = 500;
const scene = 'rug-test';
const params = (n, rerolls = {}) => generateItem(rug, scene, n, rerolls);
const all = Array.from({ length: SEEDS }, (_, i) => params(i + 1));

function built(p) {
  const parts = rug.build(p, createKit());
  const root = groupParts(parts);
  root.updateMatrixWorld(true);
  return { parts, root };
}

test('rug: definition contract', () => {
  assert.deepEqual(rug.cell, { spacing: 3.2, spacingZ: 2.4, gridSize: 9 });
  assert.equal(rug.mixWeight, 0.3);
  assert.deepEqual(rug.view, { soloElevation: 50 });
  assert.deepEqual(rug.kinds, KINDS);
});

test('rug: same seed and rerolls give deep-equal params', () => {
  for (let n = 1; n <= 50; n++) {
    assert.deepEqual(params(n), params(n));
    assert.deepEqual(params(n, { palette: 2, size: 1 }), params(n, { palette: 2, size: 1 }));
  }
});

test('rug: style distribution within 4 pp of the weights', () => {
  for (const [style, weight] of Object.entries(STYLES)) {
    const share = all.filter((p) => p.style === style).length / SEEDS;
    assert.ok(Math.abs(share - weight) <= 0.04, `${style}: ${share}`);
  }
});

test('rug: size, edge and layout ranges follow the spec', () => {
  for (const p of all) {
    assert.ok(p.length <= 2.8 + 1e-9 && p.width <= 2.2 + 1e-9, `${p.seed} ${p.length} x ${p.width}`);
    if (p.kind === 'rect') assert.ok(p.width <= 2.0 + 1e-9);
    if (p.kind === 'runner') assert.ok(p.width >= 0.6 && p.width <= 0.9 && p.length / p.width >= 2.5 - 1e-9);
    if (p.kind === 'round') assert.equal(p.length, p.width);
    if (p.kind === 'oval') assert.ok(p.width >= 1 && p.width <= 1.6 && p.length / p.width >= 1.39 && p.length <= 2.6);
    const [lo, hi] = { persian: [0.008, 0.014], kilim: [0.005, 0.008], braided: [0.01, 0.016], shag: [0.025, 0.045], bound: [0.006, 0.01], modern: [0.01, 0.02] }[p.style];
    assert.ok(p.thickness >= lo - 1e-9 && p.thickness <= hi + 1e-9, `${p.seed} thickness ${p.thickness}`);
    assert.ok(p.edgeRadius <= (p.style === 'shag' ? 0.6 : 0.45) * p.thickness + 1e-4);
    assert.ok(p.overallLength <= 3.0 + 1e-9 && p.overallWidth <= 2.2 + 1e-9);
    if (p.kind === 'round' || p.kind === 'oval') assert.ok(p.edgeKind !== 'fringe' && p.edgeKind !== 'tassels', `${p.seed} curved fringe`);
    if (p.borderWidth > 0) {
      assert.ok(p.borderWidth >= 0.06 && p.borderWidth <= 0.3 + 1e-9);
      assert.ok(p.fieldHz >= (p.kind === 'round' ? 0.3 : p.length / p.width >= 2.5 ? 0.13 : 0.2) - 1e-9, `${p.seed} fieldHz ${p.fieldHz}`);
    }
    assert.ok(p.carveDepth <= Math.max(0, p.thickness - 0.006) + 1e-9);
    assert.ok(p.thickness + p.sergeLift + p.bindingLift + p.pileJitter <= 0.061, `${p.seed} too tall`);
    if (p.style === 'braided') assert.ok(p.coilCount >= 6 && p.coilCount <= 20);
    if (p.style === 'bound') assert.ok(p.innerBandGap >= 0.01 && p.innerBandWidth >= 0.006);
    if (p.medallionRadius > 0) {
      assert.ok(p.medallionRadius <= 0.36 * Math.min((2 * p.fieldHx) / p.medallionRepeat, 2 * p.fieldHz) + 0.005);
    }
  }
});

test('rug: persian and kilim palettes stay in their families, floor contrast holds', () => {
  for (const p of all) {
    if (p.style === 'persian') assert.ok(['oxblood', 'navy', 'terracotta', 'cream', 'slate blue'].includes(p.fieldName), p.fieldName);
    if (p.style === 'kilim') assert.ok(['terracotta', 'oxblood', 'ochre', 'cream', 'charcoal', 'olive'].includes(p.fieldName), p.fieldName);
    assert.ok(hexToHsl(p.fieldColor).l <= 0.8, `${p.seed} field too pale`);
    if (p.style !== 'braided') assert.ok(hexToHsl(p.borderColor).l <= 0.8);
    if (p.borderWidth > 0) assert.ok(Math.abs(hexToHsl(p.fieldColor).l - hexToHsl(p.borderColor).l) >= 0.095, `${p.seed} border contrast`);
  }
});

test('rug: pebble outlines are convex and insets stay simple', () => {
  const cross = (a, b, c) => (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
  let pebbles = 0;
  for (const p of all.filter((q) => q.outlineShape !== 'roundRect')) {
    if (p.outlineShape === 'pebble') pebbles++;
    const outline = rugOutlinePoints(p);
    const rings = [outline.points, outline.inset(p.fieldInset).points];
    for (const ring of rings) {
      const signs = ring.map((a, i) => Math.sign(cross(a, ring[(i + 1) % ring.length], ring[(i + 2) % ring.length])));
      assert.ok(signs.every((s) => s === signs[0]), `${p.seed} ring not convex`);
    }
  }
  assert.ok(pebbles > 20);
});

test('rug: round outlines have no duplicate points and exact insets', () => {
  const circle = outlinePoints({ shape: 'roundRect', hx: 1, hz: 1, corner: 1 }, 10);
  assert.equal(circle.points.length, 40);
  const stadium = outlinePoints({ shape: 'roundRect', hx: 1.2, hz: 0.6, corner: 0.6 }, 10);
  assert.equal(stadium.points.length, 42);
  const inner = stadium.inset(0.1).points;
  assert.ok(Math.max(...inner.map((q) => q[1])) <= 0.5 + 1e-9);
  assert.ok(Math.max(...inner.map((q) => q[0])) <= 1.1 + 1e-9);
});

test('rug: zone depths strictly increase', () => {
  for (const p of all) {
    const { zones } = rugZones(p);
    zones.forEach((zone, i) => assert.ok(i === 0 || zone.to > zones[i - 1].to, `${p.seed} zones ${JSON.stringify(zones.map((z) => z.to))}`));
  }
});

test('rug: geometry is flat on the floor, fringe lies on y = 0 and mirrors between the ends', () => {
  for (let n = 1; n <= GEOMETRY_SEEDS; n++) {
    const p = params(n);
    const { parts, root } = built(p);
    const box = new THREE.Box3().setFromObject(root);
    assert.ok(Math.abs(box.min.y) < 1e-6, `${p.seed} min y ${box.min.y}`);
    assert.ok(box.max.y <= 0.0611, `${p.seed} max y ${box.max.y}`);
    const fringe = parts.filter((m) => m.name === 'fringe');
    assert.equal(fringe.length, p.edgeKind === 'fringe' || p.edgeKind === 'tassels' ? 2 : 0);
    if (fringe.length) {
      const [east, west] = fringe.map((m) => new THREE.Box3().setFromObject(m));
      assert.ok(east.min.y >= -1e-9 && east.max.y <= 0.005);
      assert.ok(Math.abs(east.max.x + west.min.x) < 1e-6 && Math.abs(east.min.z - west.min.z) < 1e-6 && Math.abs(east.max.z - west.max.z) < 1e-6);
    }
    disposeObject(root);
  }
});

test('rug: fringe jitter depends only on the strand index', () => {
  const options = { x: 1, z0: -0.5, z1: 0.5, count: 20, length: 0.08, taper: 0.7, height: 0.003, splay: 5, jitter: 0.2, seed: 9 };
  const vertices = (g) => {
    const position = g.attributes.position;
    return Array.from({ length: position.count }, (_, i) => [position.getX(i), position.getY(i), position.getZ(i)]);
  };
  const key = (v) => v.map((c) => c.toFixed(6)).join(',');
  const east = vertices(fringeComb({ ...options, dir: 1 })).map((v) => key([-v[0], v[1], v[2]])).sort();
  const west = vertices(fringeComb({ ...options, dir: -1 })).map(key).sort();
  assert.deepEqual(east, west);
});

test('rug: budgets, draw calls and material roles', () => {
  const kit = createKit();
  let maxTris = 0;
  for (let n = 1; n <= GEOMETRY_SEEDS; n++) {
    const p = params(n);
    const object = mergeByMaterial(groupParts(rug.build(p, kit)));
    let tris = 0;
    object.traverse((o) => {
      if (o.isMesh) tris += o.geometry.attributes.position.count / 3;
    });
    maxTris = Math.max(maxTris, tris);
    assert.ok(tris <= 6000, `${p.seed} ${tris} tris`);
    assert.ok(object.children.length <= 3, `${p.seed} ${object.children.length} draws`);
    if (p.style === 'braided') assert.equal(object.children.length, 1);
    object.traverse((o) => {
      if (o.isMesh) assert.equal(o.material.userData.floorLayer, true);
    });
    disposeObject(object);
  }
  assert.ok(maxTris > 500);
});

test('rug: thin rugs skip the shadow pass, shag keeps it', () => {
  for (let n = 1; n <= 200; n++) {
    const p = params(n);
    const { parts } = built(p);
    for (const mesh of parts) assert.equal(mesh.userData.noShadow === true, p.thickness < 0.02, `${p.seed} ${p.thickness}`);
  }
});

test('rug: braided coil colours always contrast with their neighbour', () => {
  let checked = 0;
  for (const p of all.filter((q) => q.style === 'braided')) {
    const colours = coilColours(p);
    assert.equal(colours.length, p.coilCount);
    colours.forEach((hex, i) => {
      if (i) assert.ok(Math.abs(hexToHsl(hex).l - hexToHsl(colours[i - 1]).l) >= 0.055, `${p.seed} coil ${i}`);
    });
    checked++;
  }
  assert.ok(checked > 100);
});

test('rug: motif choice stays in params and maps to ornament', () => {
  const kinds = new Set();
  for (const p of all) kinds.add(fieldSpec(p)?.motif ?? fieldSpec(p)?.kind ?? 'solid');
  for (const motif of ['medallion', 'diamond', 'stripes', 'rings']) assert.ok(kinds.has(motif), motif);
});

test('rug: rugOutline exposes the analytic outline', () => {
  const p = params(3);
  const outline = rugOutline(p);
  assert.equal(outline.hx, p.hx);
  assert.equal(outline.shape, p.outlineShape);
});

test('rug: narrow Persian runners keep a border and a fringe', () => {
  const runners = all.filter((p) => p.style === 'persian' && p.kind === 'runner');
  assert.ok(runners.length > 20);
  for (const p of runners) {
    assert.ok(p.borderWidth >= 0.06, `${p.seed} border ${p.borderWidth}`);
    assert.equal(p.edgeKind, 'fringe');
  }
});

test('rug: oval and round Persians carry one centred medallion', () => {
  for (const p of all.filter((q) => q.fieldMotif === 'medallion' && (q.kind === 'oval' || q.kind === 'round'))) assert.equal(p.medallionRepeat, 1);
});

test('rug: Persian motif colours keep a lightness gap from the border', () => {
  for (const p of all.filter((q) => q.style === 'persian')) {
    for (const hex of [p.motifColor2, p.motifColor3]) assert.ok(Math.abs(hexToHsl(hex).l - hexToHsl(p.borderColor).l) >= 0.11, `${p.seed} ${hex}`);
  }
});

test('rug: shag rings gain vertices along straight sides and shag stays off the floor tone', () => {
  const shag = all.filter((p) => p.style === 'shag');
  assert.ok(shag.length > 100);
  for (const p of shag) {
    assert.ok(hexToHsl(p.fieldColor).l <= 0.71, `${p.seed} pale shag`);
    assert.ok(p.pileJitter >= 0.25 * p.thickness - 1e-4);
  }
  const rect = shag.find((p) => p.kind === 'rect' && p.length > 1.5);
  const ring = rugOutlinePoints(rect).points;
  const along = ring.filter((q) => Math.abs(q[1] - rect.hz) < 1e-6).length;
  assert.ok(along >= rect.length / 0.08, `${along} points on the long side`);
});

test('rug: rings only appear on round rugs', () => {
  for (const p of all.filter((q) => q.fieldMotif === 'rings')) assert.equal(p.kind, 'round');
});

test('rug: describe lists every section', () => {
  for (let n = 1; n <= 100; n++) {
    const d = rug.describe(params(n));
    assert.deepEqual(d.sections.map((s) => s.group), ['style', 'kind', 'size', 'edge', 'layout', 'palette', 'pattern', 'finish']);
    assert.ok(d.swatches.length >= 2);
  }
});

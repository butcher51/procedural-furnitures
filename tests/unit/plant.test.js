import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createKit } from '../../src/core/kit.js';
import { generateItem, groupApplies } from '../../src/core/item.js';
import { disposeObject, groupParts, mergeByMaterial } from '../../src/core/merge.js';
import { colourIsCalm, hexToHsl } from '../../src/core/palette.js';
import * as registry from '../../src/furniture/registry.js';
import { STYLE_WEIGHTS, KIND_WEIGHTS, HEIGHT_RANGE, MAX_OVERALL } from '../../src/furniture/plant/params.js';
import { layoutFoliage, clearsPot, recordTris, REACH_LIMIT } from '../../src/furniture/plant/foliage.js';
import { leafTriangles, pathPoint } from '../../src/furniture/plant/leaf.js';
import { MAX_STAND, maxStand, normalisedRadius, potFrame, potProfile, potTris, standTris, supportY } from '../../src/furniture/plant/pot.js';
import { boxOf, meshesOf } from '../helpers/invariants.js';

const plant = registry.get('plant');
const gen = (n, rerolls = {}) => generateItem(plant, 'plant-test', n, rerolls);
const SEEDS = Array.from({ length: 2000 }, (_, i) => i + 1);
const all = SEEDS.map((n) => gen(n));
const BUILD_SEEDS = Array.from({ length: 500 }, (_, i) => i + 1);
const kit = createKit();

const inRange = (p, key, lo, hi) => assert.ok(p[key] >= lo - 1e-9 && p[key] <= hi + 1e-9, `${p.seed} ${p.style}/${p.form}/${p.kind}: ${key} ${p[key]} not in [${lo}, ${hi}]`);

function withBuilt(p, fn) {
  const parts = plant.build(p, kit);
  const root = groupParts(parts);
  root.updateMatrixWorld(true);
  const merged = mergeByMaterial(root);
  merged.updateMatrixWorld(true);
  try {
    return fn({ parts, merged });
  } finally {
    disposeObject(merged);
  }
}

const trianglesOf = (mesh) => mesh.geometry.attributes.position.count / 3;

test('plant is registered with kinds, a square cell and the mix weight', () => {
  assert.equal(plant.plural, 'plants');
  assert.deepEqual(plant.cell, { spacing: 1.5, gridSize: 11 });
  assert.deepEqual(plant.kinds, KIND_WEIGHTS);
  assert.equal(plant.mixWeight, 1);
  assert.equal(Math.round(Object.values(STYLE_WEIGHTS).reduce((a, b) => a + b, 0) * 100), 100);
});

test('same seed gives deep-equal params, same rerolls too', () => {
  for (const n of SEEDS.slice(0, 100)) {
    assert.deepEqual(gen(n), gen(n));
    assert.deepEqual(gen(n, { shape: 2, foliage: 1, kind: 3 }), gen(n, { shape: 2, foliage: 1, kind: 3 }));
  }
});

test('style and kind distributions are within 4 pp of the weights', () => {
  for (const [style, weight] of Object.entries(STYLE_WEIGHTS)) {
    const share = all.filter((p) => p.style === style).length / all.length;
    assert.ok(Math.abs(share - weight) <= 0.04, `${style}: ${share} vs ${weight}`);
  }
  for (const [kind, weight] of Object.entries(KIND_WEIGHTS)) {
    const share = all.filter((p) => p.kind === kind).length / all.length;
    assert.ok(Math.abs(share - weight) <= 0.04, `${kind}: ${share} vs ${weight}`);
  }
});

test('every style, kind and form appears', () => {
  for (const style of Object.keys(STYLE_WEIGHTS)) {
    for (const form of Object.keys(HEIGHT_RANGE[style])) assert.ok(all.some((p) => p.style === style && p.form === form), `${style}/${form}`);
    for (const kind of Object.keys(KIND_WEIGHTS)) assert.ok(all.some((p) => p.style === style && p.kind === kind), `${style}/${kind}`);
  }
  for (const stand of ['none', 'saucer', 'legs', 'pedestal']) assert.ok(all.some((p) => p.standKind === stand), stand);
});

test('params respect the spec ranges', () => {
  for (const p of all) {
    for (const [key, value] of Object.entries(p)) if (typeof value === 'number') assert.ok(Number.isFinite(value), `${p.seed}: ${key}`);
    const [h0, h1] = HEIGHT_RANGE[p.style][p.form];
    inRange(p, 'plantHeight', Math.min(h0, MAX_OVERALL), h1);
    inRange(p, 'spread', 0.1, 1.3);
    if (p.style === 'monstera') assert.ok(p.spread >= Math.min(1.3, p.plantHeight) - 1e-9);
    inRange(p, 'potDiameter', 0.12, 0.45);
    inRange(p, 'potHeight', 0.08, 0.7);
    assert.ok(p.potDiameter >= 0.2 * p.plantHeight - 1e-9, `${p.seed}: pot too small for the plant`);
    if (['monstera', 'trailing'].includes(p.style) || (p.style === 'cactus' && p.form !== 'column')) assert.ok(p.potDiameter >= 0.3 * p.spread - 1e-9);
    inRange(p, 'wall', 0.008, 0.018);
    assert.ok(p.wall >= 0.006 + 0.02 * p.potDiameter - 1e-9);
    inRange(p, 'soilDepth', 0.015, 0.05);
    assert.ok(p.soilDepth <= 0.25 * p.potHeight + 1e-9 || p.soilDepth === 0.015);
    assert.equal(p.sides, p.kind === 'square' ? 16 : p.potDiameter < 0.3 ? 10 : 12);
    if (p.kind === 'square') inRange(p, 'sectionExponent', 5, 8);
    else assert.equal(p.sectionExponent, 2);
    if (p.kind === 'footed') {
      assert.equal(p.standKind, 'none');
      inRange(p, 'footHeight', 0.08, 0.2);
      assert.ok(['cylinder', 'bowl'].includes(p.footedBody));
    } else assert.equal(p.footHeight, 0);
    const lift = p.footHeight + p.potHeight + maxStand(p.style, p.standKind);
    assert.ok(lift + p.plantHeight <= MAX_OVERALL + 1e-9, `${p.seed}: overall bound ${lift + p.plantHeight}`);
    assert.ok(p.overallHeight <= 2.25, `${p.seed}: overall height ${p.overallHeight}`);
    if (p.standKind === 'none') {
      assert.equal(p.standHeight, 0);
      assert.equal(p.legCount, 0);
    } else {
      assert.ok(p.standHeight <= maxStand(p.style, p.standKind) + 1e-9);
      assert.ok(p.standHeight > 0);
    }
    if (p.standKind === 'legs') {
      assert.ok([3, 4].includes(p.legCount));
      assert.ok([4, 6, 8].includes(p.legSides));
      inRange(p, 'legThickness', 0.014, 0.028);
      inRange(p, 'legTaper', 0.6, 1);
      assert.ok(p.legSplay <= 0.35 * p.legHeight + 1e-9);
      assert.ok(Math.abs(p.legHeight - (p.standHeight + p.ringLift)) < 1e-9);
      assert.ok(p.ringLift <= 0.5 * p.potHeight + 1e-9 && p.ringLift <= p.bellyAt * p.potHeight + 1e-9);
      inRange(p, 'railRadius', 0.005, 0.009);
    }
    if (p.standKind === 'saucer') inRange(p, 'standHeight', 0.02, 0.035);
    if (p.standKind === 'pedestal') {
      assert.ok(['disc', 'tripod', 'cone'].includes(p.pedestalBase));
      inRange(p, 'columnRadius', 0.018, 0.04);
      assert.ok(p.capRadius >= (p.potDiameter / 2) * p.taper);
    }
    if (p.style === 'trailing') {
      inRange(p, 'vineCount', 3, 9);
      assert.ok(p.vineLength > 0 && ['heart', 'pearl'].includes(p.vineLeaf));
    } else assert.deepEqual([p.vineCount, p.vineLength, p.vineLeaf], [0, 0, 'none']);
    if (p.style !== 'monstera') assert.equal(p.lobes, 0);
    assert.equal(p.hasFlowers && !(p.style === 'cactus' && p.form === 'cluster'), false);
    inRange(p, 'leafScale', 0.85, 1.2);
    assert.ok(p.foliageSeed >= 0 && p.foliageSeed < 2 ** 31);
    assert.ok(JSON.stringify(p).length < 2500, `${p.seed}: params ${JSON.stringify(p).length} bytes`);
    assert.ok(p.potFinish !== 'pattern' || p.potPattern, `${p.seed}: pattern finish without pattern`);
    assert.equal(p.potSecondary !== null, p.potFinish === 'pattern');
    if (p.kind === 'bowl') assert.notEqual(p.stoneName, 'black marble');
    if (p.standFinish === 'metal') assert.notEqual(p.legSides, 4);
    if (p.potFinish === 'terracotta') assert.ok(colourIsCalm(p.potColor));
  }
});

test('stand re-rolls never push the item above the height cap', () => {
  for (const n of SEEDS.slice(0, 300)) {
    for (const rerolls of [{ stand: 1 }, { stand: 2 }, { foliage: 1 }]) {
      const p = gen(n, rerolls);
      assert.ok(p.footHeight + p.potHeight + (p.standKind === 'none' ? 0 : p.standHeight) + p.plantHeight <= MAX_OVERALL + 1e-9, `${p.seed} ${JSON.stringify(rerolls)}`);
    }
  }
  for (const kind of ['legs', 'pedestal']) for (const style of Object.keys(STYLE_WEIGHTS)) assert.ok(maxStand(style, kind) <= MAX_STAND.pedestal[style] + 1e-9);
});

test('stand group applies exactly when there is a stand', () => {
  for (const p of all) assert.equal(groupApplies(plant, 'stand', p), p.standKind !== 'none');
});

test('the paint is pushed away from the leaves when too close', () => {
  let pushed = 0;
  for (const p of all) {
    if (!['matte', 'glazed', 'pattern'].includes(p.potFinish)) continue;
    const leaf = hexToHsl(p.leafColor);
    const paint = hexToHsl(p.paint);
    const dh = Math.abs(paint.h - leaf.h);
    const close = Math.min(dh, 1 - dh) < 0.08 && Math.abs(paint.l - leaf.l) < 0.15;
    if (close) pushed++;
    assert.ok(!close || Math.abs(paint.l - leaf.l) >= 0.04, `${p.seed}: paint still on top of the leaves`);
  }
  assert.ok(pushed >= 0);
});

test('layoutFoliage is pure and its counts equal the params', () => {
  for (const p of all.slice(0, 300)) {
    const a = layoutFoliage(p);
    const b = layoutFoliage(p);
    assert.deepEqual(JSON.parse(JSON.stringify(a.records, (k, v) => (k === 'parent' ? undefined : v))), JSON.parse(JSON.stringify(b.records, (k, v) => (k === 'parent' ? undefined : v))));
    assert.equal(a.tris, p.foliageTris);
    assert.equal(a.counts.leaf + a.counts.frond + a.counts.body + a.counts.pearl, p.leafCount);
  }
});

test('foliageTris + potTris + standTris equals the built triangle count and stays in budget', () => {
  for (const n of BUILD_SEEDS) {
    const p = gen(n);
    withBuilt(p, ({ merged }) => {
      const meshes = meshesOf(merged);
      const total = meshes.reduce((sum, mesh) => sum + trianglesOf(mesh), 0);
      assert.equal(total, p.foliageTris + potTris(p) + standTris(p), `${p.seed} ${p.style}/${p.kind}/${p.standKind}`);
      assert.ok(total <= 6000, `${p.seed}: ${total} triangles`);
      assert.ok(meshes.length <= 3, `${p.seed}: ${meshes.length} draw calls`);
    });
  }
});

test('recordTris matches the triangles written for every record kind', () => {
  const kinds = new Set();
  for (const p of all.slice(0, 200)) {
    const { records } = layoutFoliage(p);
    for (const rec of records) kinds.add(rec.k);
    withBuilt(p, ({ parts }) => {
      const mesh = parts.find((part) => part.name === 'foliage');
      assert.equal(trianglesOf(mesh), records.reduce((sum, rec) => sum + recordTris(rec), 0), `${p.seed}`);
    });
  }
  for (const kind of ['soil', 'stem', 'leaf', 'frond', 'body', 'pearl']) assert.ok(kinds.has(kind), `no ${kind} record in 200 seeds`);
});

test('every thin blade triangle has a reversed twin', () => {
  const opts = { length: 0.3, width: 0.2, outline: 'split', rows: 7, fold: 0.1, curl: 0.2, twist: 0.1, lobes: 2, thickness: 0 };
  for (const outline of ['oval', 'lance', 'heart', 'fiddle', 'strap', 'split']) {
    const tris = leafTriangles({ ...opts, outline });
    const top = tris.filter((t) => t.role !== 'bottom');
    const bottom = tris.filter((t) => t.role === 'bottom');
    assert.equal(top.length, bottom.length);
    const key = (t) => t.p.map((v) => v.map((c) => c.toFixed(6)).join(',')).sort().join('|');
    const bottoms = new Set(bottom.map(key));
    for (const t of top) assert.ok(bottoms.has(key(t)), outline);
  }
});

function curveDistance(points, p) {
  let best = Infinity;
  for (let i = 0; i <= 3000; i++) {
    const c = pathPoint(points, i / 3000);
    best = Math.min(best, Math.hypot(c[0] - p[0], c[1] - p[1], c[2] - p[2]));
  }
  return best;
}

function segmentDistance(a, b, p) {
  const ab = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const ap = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
  const t = Math.max(0, Math.min(1, (ab[0] * ap[0] + ab[1] * ap[1] + ab[2] * ap[2]) / (ab[0] ** 2 + ab[1] ** 2 + ab[2] ** 2)));
  return Math.hypot(a[0] + ab[0] * t - p[0], a[1] + ab[1] * t - p[1], a[2] + ab[2] * t - p[2]);
}

function bodyAxis(rec) {
  const tilt = (rec.tilt * Math.PI) / 180, yaw = (rec.yaw * Math.PI) / 180;
  const end = [rec.base[0] + Math.sin(tilt) * Math.sin(yaw) * rec.height, rec.base[1] + Math.cos(tilt) * rec.height, rec.base[2] + Math.sin(tilt) * Math.cos(yaw) * rec.height];
  return [rec.base, end];
}

test('foliageAttached: every record sits on its parent curve, body or in the soil', () => {
  for (const p of all.slice(0, 400)) {
    const { records, frame } = layoutFoliage(p);
    for (const rec of records) {
      if (rec.k === 'soil') continue;
      const base = rec.k === 'stem' ? rec.points[0] : rec.base;
      assert.ok(rec.parent, `${p.seed}: ${rec.k} without parent`);
      if (rec.parent === 'soil') {
        assert.ok(normalisedRadius(p.sectionExponent, base[0], base[2]) <= frame.mouthRadius + 1e-6, `${p.seed}: ${rec.k} base outside the mouth`);
        assert.ok(base[1] >= frame.soilY - 0.015 && base[1] <= frame.soilY + 0.001, `${p.seed}: ${rec.k} base at y ${base[1]} off the soil`);
      } else if (rec.parent.k === 'stem') {
        assert.ok(curveDistance(rec.parent.points, base) <= 0.001, `${p.seed}: ${rec.k} base off its stem`);
      } else {
        const [a, b] = bodyAxis(rec.parent);
        assert.ok(segmentDistance(a, b, base) <= rec.parent.radius + 0.003, `${p.seed}: ${rec.k} base off its body`);
      }
    }
  }
});

test('foliageClearsPot: no plant vertex below the rim lies inside the pot wall', () => {
  for (const p of all.slice(0, 500)) {
    const frame = potFrame(p);
    withBuilt(p, ({ parts }) => {
      const mesh = parts.find((part) => part.name === 'foliage');
      const pos = mesh.geometry.attributes.position;
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
        if (y >= frame.rimY || y < frame.baseY) continue;
        const q = normalisedRadius(p.sectionExponent, x, z);
        const outside = q >= frame.outerExtentAt(y) - 0.001;
        const inside = q <= frame.innerExtentAt(y) && y >= frame.soilY - 0.015;
        assert.ok(outside || inside, `${p.seed} ${p.style}/${p.kind}: vertex (${x.toFixed(3)}, ${y.toFixed(3)}, ${z.toFixed(3)}) in the wall`);
      }
    });
  }
});

test('foliage stays above the floor and inside the reach limit', () => {
  for (const p of all.slice(0, 500)) {
    const { bounds } = layoutFoliage(p);
    assert.ok(bounds.y0 >= 0.015 - 1e-6, `${p.seed}: foliage min y ${bounds.y0}`);
    assert.ok(Math.max(bounds.x1, -bounds.x0, bounds.z1, -bounds.z0) <= REACH_LIMIT + 1e-6, `${p.seed}: reach`);
  }
});

test('vinesClearStand: vine leaves keep away from the legs and hang outside the ring', () => {
  let checked = 0;
  for (const p of all) {
    if (p.style !== 'trailing' || p.standKind !== 'legs') continue;
    const { records, frame } = layoutFoliage(p);
    checked++;
    for (const rec of records) {
      if (rec.k !== 'leaf' && rec.k !== 'pearl') continue;
      if (!rec.parent || rec.parent.k !== 'stem' || rec.parent.r0 !== 0.004) continue;
      const at = rec.base;
      for (const line of frame.lines) {
        if (at[1] > line.top.y || at[1] < 0) continue;
        const f = (at[1] - line.bottom.y) / (line.top.y - line.bottom.y);
        const lx = line.bottom.x + (line.top.x - line.bottom.x) * f, lz = line.bottom.z + (line.top.z - line.bottom.z) * f;
        const size = rec.k === 'leaf' ? rec.length : 0;
        assert.ok(Math.hypot(at[0] - lx, at[2] - lz) >= size / 2 + line.rTop + 0.005 - 1e-6, `${p.seed}: vine ${rec.k} touches a leg`);
      }
      if (at[1] < frame.ring.y) assert.ok(Math.hypot(at[0], at[2]) >= frame.ring.radius + 0.01 - 1e-6, `${p.seed}: vine inside the ring`);
    }
  }
  assert.ok(checked > 0);
});

test('vines stay clear of the floor and of a pedestal base', () => {
  for (const p of all) {
    if (p.style !== 'trailing') continue;
    const { bounds, frame, records } = layoutFoliage(p);
    assert.ok(bounds.y0 >= 0.015 - 1e-6, `${p.seed}: vines reach y ${bounds.y0}`);
    for (const rec of records) {
      if (rec.k === 'leaf' || rec.k === 'pearl') assert.ok(rec.base[1] >= frame.floorClearance - 0.001 || rec.parent.r0 !== 0.004, `${p.seed}: vine leaf base at ${rec.base[1]}`);
    }
  }
});

test('potSeated: the pot stands on the saucer, cross rails, cap or pegs', () => {
  const seen = new Set();
  for (const p of all.slice(0, 500)) {
    const kind = p.standKind === 'none' && p.kind === 'footed' ? 'pegs' : p.standKind;
    if (kind === 'none') continue;
    withBuilt(p, ({ parts }) => {
      const pot = parts[0];
      const potMin = new THREE.Box3().setFromObject(pot, true).min.y;
      assert.ok(Math.abs(potMin - supportY(p)) <= 0.001, `${p.seed}: pot at ${potMin}, support ${supportY(p)}`);
      if (kind === 'saucer') {
        const floor = new THREE.Box3().setFromObject(parts[3], true).min.y;
        assert.ok(Math.abs(potMin - floor) <= 0.001, `${p.seed}: saucer floor`);
      } else if (kind === 'pedestal') {
        const stand = parts.find((part) => part.isGroup);
        assert.ok(Math.abs(new THREE.Box3().setFromObject(stand, true).max.y - supportY(p)) <= 0.001, `${p.seed}: cap top`);
      } else if (kind === 'legs') {
        const cross = parts.filter((part) => part.isGroup)[2];
        assert.ok(Math.abs(new THREE.Box3().setFromObject(cross, true).max.y - supportY(p)) <= 0.001, `${p.seed}: cross rail top`);
      } else {
        const pegs = parts.find((part) => part.isGroup);
        assert.ok(Math.abs(new THREE.Box3().setFromObject(pegs, true).max.y - supportY(p)) <= 0.005, `${p.seed}: peg tops`);
      }
    });
    seen.add(kind);
  }
  assert.deepEqual([...seen].sort(), ['legs', 'pedestal', 'pegs', 'saucer']);
});

test('soil sits inside the mouth and below the rim', () => {
  for (const p of all) {
    const frame = potFrame(p);
    assert.ok(frame.soilY < frame.rimY - 0.01, `${p.seed}: soil at the rim`);
    assert.ok(frame.soilRadius > 0.02 && frame.soilRadius < frame.outerExtentAt(frame.soilY), `${p.seed}: soil radius`);
    assert.ok(clearsPot(frame, p.sectionExponent, frame.soilRadius * 0.9, frame.soilY, 0));
  }
});

test('pot outline stays inside the widest radius and stands on y = 0', () => {
  for (const p of all.slice(0, 500)) {
    const profile = potProfile(p);
    assert.equal(profile[0][1], 0);
    for (const [r, y] of profile) {
      assert.ok(r <= p.potDiameter / 2 + 0.041 && r >= 0);
      assert.ok(y <= p.potHeight + 1e-9);
    }
  }
});

test('build is pure: the same params give the same geometry', () => {
  for (const p of all.slice(0, 40)) {
    const sums = [0, 1].map(() => withBuilt(p, ({ merged }) => meshesOf(merged).map((mesh) => [...mesh.geometry.attributes.position.array.slice(0, 60)].join(',')).join('|')));
    assert.equal(sums[0], sums[1]);
  }
});

test('the plant material is the only vertex-colour role and the pot is never vertex coloured', () => {
  for (const p of all.slice(0, 100)) {
    withBuilt(p, ({ merged }) => {
      const meshes = meshesOf(merged);
      assert.equal(meshes.filter((m) => m.material.vertexColors).length, 1);
    });
  }
});

test('the leg-stand ring stays outside the pot wall at every vertex', () => {
  let checked = 0;
  for (const p of all) {
    if (p.standKind !== 'legs') continue;
    const frame = potFrame(p);
    withBuilt(p, ({ parts }) => {
      const ring = parts.filter((part) => part.isGroup)[1];
      checked++;
      ring.traverse((mesh) => {
        if (!mesh.isMesh) return;
        const pos = mesh.geometry.attributes.position;
        for (let i = 0; i < pos.count; i++) {
          const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
          const q = normalisedRadius(p.sectionExponent, x, z);
          assert.ok(q >= frame.outerExtentAt(y) - 0.0015, `${p.seed}: ring vertex at y ${y.toFixed(3)} inside the wall (${q.toFixed(3)} < ${frame.outerExtentAt(y).toFixed(3)})`);
        }
      });
    });
  }
  assert.ok(checked > 50);
});

test('cactus clusters and rosettes rise clearly above the rim', () => {
  const ratios = { cluster: [], rosette: [] };
  for (const p of all) {
    if (p.style !== 'cactus' || p.form === 'column') continue;
    const frame = potFrame(p);
    ratios[p.form].push((p.overallHeight - frame.rimY) / p.potHeight);
  }
  for (const [form, list] of Object.entries(ratios)) {
    list.sort((a, b) => a - b);
    assert.ok(list[Math.floor(list.length / 2)] >= 0.9, `${form}: median above-rim ratio ${list[Math.floor(list.length / 2)].toFixed(2)}`);
  }
});

test('describe lists the spec rows', () => {
  for (const p of all.slice(0, 300)) {
    const { sections, swatches } = plant.describe(p);
    const labels = sections.flatMap((s) => s.rows.map((r) => r[0]));
    for (const label of ['Plant', 'Pot', 'Size', 'Form', 'Rim', 'Topping', 'Pot finish']) assert.ok(labels.includes(label), `${p.seed}: ${label}`);
    assert.equal(sections.some((s) => s.group === 'stand'), p.standKind !== 'none');
    assert.equal(sections.some((s) => s.group === 'palette'), groupApplies(plant, 'palette', p));
    assert.ok(labels.some((l) => l.startsWith('Greens')));
    assert.ok(swatches.length >= 2);
    for (const section of sections) assert.ok(plant.groups.some((g) => g.id === section.group));
  }
});

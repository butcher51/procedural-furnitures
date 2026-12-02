import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { puffy } from '../../src/core/geometry.js';
import { bentwoodFoot, buildCurvyLegs } from '../../src/core/supports.js';
import { cycledGroup } from '../../src/core/item.js';
import { createGroupedRng, rollCycle } from '../../src/core/rng.js';
import cabinet from '../../src/furniture/cabinet/index.js';

const trianglesOf = (mesh) => mesh.geometry.attributes.position.count / 3;

const minYOf = (object) => {
  object.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(object).min.y;
};

test('puffy keeps 3 bevel segments by default and accepts fewer', () => {
  const mat = new THREE.MeshBasicMaterial();
  assert.equal(trianglesOf(puffy(0.4, 0.3, 0.05, 0.01, mat)), 588);
  assert.equal(trianglesOf(puffy(0.4, 0.3, 0.05, 0.01, mat, 3)), 588);
  assert.equal(trianglesOf(puffy(0.4, 0.3, 0.05, 0.01, mat, 2)), 300);
});

test('bentwoodFoot stands on the floor and closes the open tube end', () => {
  const radius = 0.02;
  const path = new THREE.CatmullRomCurve3(
    [new THREE.Vector3(0, 0.4, 0), new THREE.Vector3(0.02, 0.2, 0), new THREE.Vector3(0.08, radius, 0)],
    false,
    'centripetal'
  );
  const foot = bentwoodFoot(path, radius, 6, new THREE.MeshBasicMaterial());
  const box = new THREE.Box3().setFromObject(foot);
  const end = path.getPoint(1);
  const rimTop = end.y + radius * Math.sqrt(1 - path.getTangent(1).y ** 2);
  assert.ok(Math.abs(box.min.y) < 1e-9);
  assert.ok(box.max.y > rimTop);
  assert.ok(Math.abs((box.min.x + box.max.x) / 2 - end.x) < 1e-9);
  assert.ok(box.max.x - end.x > radius);
});

test('buildCurvyLegs rests on y = 0 for every leg curve', () => {
  const mats = { frame: new THREE.MeshBasicMaterial() };
  const fp = { width: 0.45, depth: 0.42, top: 0.43, exponent: 3 };
  for (const legCurve of ['sabre', 'cabriole', 'bow']) {
    for (const legThickness of [0.025, 0.045]) {
      const p = { legCount: 4, legThickness, legSides: 6, legSplay: 0.08, legCurve, hasRing: true, ringHeight: 0.2 };
      assert.ok(Math.abs(minYOf(buildCurvyLegs(p, mats, fp))) < 1e-6, `${legCurve} ${legThickness}`);
    }
  }
});

test('cycledGroup reads kinds as the kind group and cycled as a by-style table', () => {
  assert.equal(cycledGroup({ id: 'plain', groups: [] }), null);

  const kinds = { open: 0.5, doors: 0.3, drawers: 0.2 };
  const fixed = cycledGroup({ id: 'cabinet', kinds });
  assert.equal(fixed.id, 'kind');
  assert.equal(fixed.byStyle, null);
  assert.deepEqual(fixed.tables, [kinds]);
  assert.equal(fixed.weightsFor({ style: 'any' }), kinds);

  const byStyle = { classic: { panel: 0.6, plain: 0.4 }, modern: { plain: 0.5, mirror: 0.3, slab: 0.2 } };
  const look = cycledGroup({ id: 'wardrobe', cycled: { id: 'look', byStyle } });
  assert.equal(look.id, 'look');
  assert.equal(look.byStyle, byStyle);
  assert.deepEqual(look.tables, Object.values(byStyle));
  assert.equal(look.weightsFor({ style: 'modern' }), byStyle.modern);
  assert.throws(() => look.weightsFor({ style: 'rustic' }), /no weights for style 'rustic'/);
  assert.throws(() => cycledGroup({ id: 'both', kinds, cycled: { id: 'look', byStyle } }), /either kinds or cycled/);
});

test('cycledGroup weights drive rollCycle per style: every other value once, then the base', () => {
  const look = cycledGroup({
    id: 'wardrobe',
    cycled: { id: 'look', byStyle: { modern: { plain: 0.5, mirror: 0.3, slab: 0.2 } } },
  });
  const weights = look.weightsFor({ style: 'modern' });
  for (let n = 1; n <= 50; n++) {
    const rollAt = (count) => rollCycle(createGroupedRng(`look-${n}`, { look: count }), look.id, weights);
    const base = rollAt(0);
    const visited = [rollAt(1), rollAt(2)];
    assert.equal(new Set(visited).size, 2);
    assert.ok(!visited.includes(base));
    assert.equal(rollAt(3), base);
  }
});

test('cycledGroup keeps the cabinet kinds unchanged', () => {
  const group = cycledGroup(cabinet);
  assert.equal(group.id, 'kind');
  assert.equal(group.weightsFor({ style: Object.keys(cabinet.styles)[0] }), cabinet.kinds);
  assert.ok(cabinet.groups.some((g) => g.id === group.id && g.fields.includes(group.id)));
});

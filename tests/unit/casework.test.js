import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { buildCaseBase, CASE_BASE_KINDS } from '../../src/core/casework.js';

const mat = new THREE.MeshBasicMaterial();
const near = (a, b, eps = 1e-6) => Math.abs(a - b) < eps;

function boxOf(parts) {
  const box = new THREE.Box3();
  for (const part of parts) {
    part.updateMatrixWorld(true);
    box.union(new THREE.Box3().setFromObject(part));
  }
  return box;
}

function trianglesOf(parts) {
  let n = 0;
  for (const part of parts) {
    part.traverse((o) => {
      if (o.isMesh) n += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
    });
  }
  return n;
}

const meshCount = (parts) => parts.reduce((n, part) => {
  let k = 0;
  part.traverse((o) => { if (o.isMesh) k += 1; });
  return n + k;
}, 0);

const OPTS = {
  width: 1.4,
  depth: 0.45,
  frontZ: 0.205,
  legHeight: 0.16,
  plinthInset: 0.04,
  skirtCut: 'arch',
  skirtCutHeight: 0.12,
  skirtFoot: 0.08,
  bunRadius: 0.035,
  legs: { count: 4, thickness: 0.04, sides: 4, taper: 0.7, splay: 0, insetX: 0.05, insetZ: 0.05 },
  apronHeight: 0.06,
  endThickness: 0.022,
  endCut: 'notch',
  bodyTop: 0.78,
};

test('buildCaseBase: every kind stands on y = 0 and stays inside the case footprint', () => {
  for (const kind of CASE_BASE_KINDS) {
    const parts = buildCaseBase(kind, OPTS, mat);
    assert.ok(Array.isArray(parts) && parts.length > 0, kind);
    for (const part of parts) assert.ok(part instanceof THREE.Object3D, kind);
    const box = boxOf(parts);
    assert.ok(near(box.min.y, 0, 1e-4), `${kind}: grounded (${box.min.y})`);
    assert.ok(box.min.x >= -OPTS.width / 2 - 1e-6 && box.max.x <= OPTS.width / 2 + 1e-6, `${kind}: x extent`);
    assert.ok(box.min.z >= -OPTS.depth / 2 - 1e-6 && box.max.z <= OPTS.depth / 2 + 1e-6, `${kind}: z extent`);
  }
});

test('buildCaseBase: extents per kind', () => {
  const h = OPTS.legHeight;
  const legs = boxOf(buildCaseBase('legs', OPTS, mat));
  assert.ok(near(legs.max.y, h, 1e-4) && near(legs.max.x, OPTS.width / 2 - OPTS.legs.insetX + OPTS.legs.thickness / 2, 0.01));
  const frame = boxOf(buildCaseBase('frameLegs', OPTS, mat));
  assert.ok(near(frame.max.y, h, 1e-4));
  const plinth = boxOf(buildCaseBase('plinth', OPTS, mat));
  assert.ok(near(plinth.max.y, h + 0.002) && near(plinth.max.x, OPTS.width / 2 - OPTS.plinthInset));
  assert.ok(near(plinth.max.z, OPTS.frontZ - OPTS.plinthInset) && near(plinth.min.z, -OPTS.depth / 2));
  const skirt = boxOf(buildCaseBase('skirt', OPTS, mat));
  assert.ok(near(skirt.max.y, h) && near(skirt.max.x, OPTS.width / 2) && near(skirt.max.z, OPTS.frontZ) && near(skirt.min.z, -OPTS.depth / 2));
  const bun = boxOf(buildCaseBase('bun', OPTS, mat));
  assert.ok(near(bun.max.y, h + 0.002, 1e-4) && near(bun.max.x, OPTS.width / 2 - OPTS.legs.insetX + OPTS.bunRadius, 1e-4));
  const ends = boxOf(buildCaseBase('panelEnds', OPTS, mat));
  assert.ok(near(ends.max.y, OPTS.bodyTop) && near(ends.max.x, OPTS.width / 2) && near(ends.max.z, OPTS.depth / 2) && near(ends.min.z, -OPTS.depth / 2));
});

test('buildCaseBase: part counts and triangle costs', () => {
  const legs = buildCaseBase('legs', OPTS, mat);
  const frame = buildCaseBase('frameLegs', OPTS, mat);
  assert.equal(meshCount(legs), 4);
  assert.equal(meshCount(frame), 8);
  assert.equal(trianglesOf(frame) - trianglesOf(legs), 4 * 44);
  const six = buildCaseBase('legs', { ...OPTS, legs: { ...OPTS.legs, count: 6 } }, mat);
  assert.equal(meshCount(six), 6);
  assert.equal(trianglesOf(buildCaseBase('plinth', OPTS, mat)), 300);
  assert.equal(meshCount(buildCaseBase('bun', OPTS, mat)), 4);
  assert.equal(meshCount(buildCaseBase('skirt', OPTS, mat)), 3);
  assert.equal(meshCount(buildCaseBase('panelEnds', OPTS, mat)), 2);
  for (const kind of CASE_BASE_KINDS) assert.ok(trianglesOf(buildCaseBase(kind, OPTS, mat)) < 1500, kind);
});

test('buildCaseBase: splayed legs stay grounded within a facet, unknown kinds throw', () => {
  const splayed = boxOf(buildCaseBase('legs', { ...OPTS, legs: { ...OPTS.legs, splay: 0.03 } }, mat));
  assert.ok(splayed.min.y > -0.01 && splayed.min.y <= 1e-6);
  assert.throws(() => buildCaseBase('hairpin', OPTS, mat), /unknown kind/);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { TYPE_RULES } from '../invariants/types.js';
import * as checks from '../invariants/wave3-checks.js';

const part = (w, h, d, x, y, z, userData = {}, name = '') => {
  const material = new THREE.MeshStandardMaterial();
  material.userData = userData;
  const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  mesh.position.set(x, y, z);
  mesh.name = name;
  mesh.updateMatrixWorld(true);
  return mesh;
};

const boxOf = (meshes) => meshes.reduce((box, mesh) => box.union(new THREE.Box3().setFromObject(mesh, true)), new THREE.Box3());
const context = (meshes, params = {}, partMeshes = meshes) => ({ params, mergedMeshes: meshes, partMeshes, box: boxOf(meshes) });

test('wave-3 types have TYPE_RULES with maxSize and checks', () => {
  for (const type of ['lamp', 'plant', 'rug', 'wardrobe']) {
    assert.ok(TYPE_RULES[type].maxSize.height > 0, type);
    assert.ok(TYPE_RULES[type].checks.length > 0, type);
    assert.ok(TYPE_RULES[type].checks.every((c) => typeof c === 'function'), type);
  }
  assert.deepEqual(TYPE_RULES.rug.maxSize, { width: 3.0, height: 0.07, depth: 2.3 });
});

test('lamp height window, material budget and stand checks', () => {
  const plinth = part(0.4, 0.6, 0.4, 0, 0.3, 0, { role: 'stand', display: true });
  const lamp = part(0.3, 0.6, 0.3, 0, 0.9, 0, { role: 'wood' });
  const ctx = context([plinth, lamp], { style: 'table', standHeight: 0.6 });
  assert.deepEqual(checks.lampStyleHeightWindow(ctx), []);
  assert.deepEqual(checks.lampStandIsDisplay(ctx), []);
  assert.deepEqual(checks.lampOnStand(ctx), []);
  assert.match(checks.lampOnStand({ ...ctx, params: { style: 'table', standHeight: 0.65 } })[0], /lampOnStand/);
  assert.match(checks.lampStyleHeightWindow({ ...ctx, params: { style: 'floor' } })[0], /styleHeightWindow/);
  assert.match(checks.lampStandIsDisplay({ ...ctx, params: { style: 'floor' } })[0], /display stand/);
  assert.match(checks.lampStandIsDisplay(context([lamp], { style: 'table' }))[0], /no mesh with a display material/);
  const six = Array.from({ length: 6 }, () => part(0.1, 0.1, 0.1, 0, 0.05, 0));
  assert.match(checks.lampMaterialsAtMost5(context(six))[0], /6 distinct/);
  const twoGlows = [part(1, 1, 1, 0, 0, 0, { role: 'emissive' }), part(1, 1, 1, 0, 0, 0, { role: 'emissive' })];
  assert.match(checks.lampMaterialsAtMost5(context(twoGlows))[0], /emissive/);
});

test('plant foliage floor clearance and material budget', () => {
  const leaf = part(0.1, 0.1, 0.1, 0, 0.5, 0);
  leaf.material.vertexColors = true;
  assert.deepEqual(checks.foliageAboveFloor(context([leaf])), []);
  const low = part(0.1, 0.1, 0.1, 0, 0.02, 0);
  low.material.vertexColors = true;
  assert.match(checks.foliageAboveFloor(context([low]))[0], /foliageAboveFloor/);
  const pot = part(0.2, 0.2, 0.2, 0, 0.1, 0);
  assert.deepEqual(checks.foliageAboveFloor(context([pot])), []);
  assert.deepEqual(checks.plantMaterialsAtMost3(context([pot, leaf, low])), []);
  assert.match(checks.plantMaterialsAtMost3(context([pot, leaf, low, part(1, 1, 1, 0, 0, 0)]))[0], /4 distinct/);
});

test('rug flat-on-floor, fringe, centring and colour checks', () => {
  const slab = part(2, 0.01, 1.4, 0, 0.005, 0);
  assert.deepEqual(checks.rugFlatOnFloor(context([slab])), []);
  const lifted = part(2, 0.01, 1.4, 0, 0.01, 0);
  assert.match(checks.rugFlatOnFloor(context([lifted]))[0], /flatOnFloor/);
  const fringe = part(0.01, 0.004, 0.1, 1, 0.002, 0, {}, 'fringe');
  assert.deepEqual(checks.rugFringeOnFloor(context([slab], {}, [slab, fringe])), []);
  const tall = part(0.01, 0.02, 0.1, 1, 0.01, 0, {}, 'fringe');
  assert.match(checks.rugFringeOnFloor(context([slab], {}, [slab, tall]))[0], /fringeOnFloor/);
  assert.deepEqual(checks.rugCentred(context([slab])), []);
  assert.match(checks.rugCentred(context([part(2, 0.01, 1.4, 0.1, 0.005, 0)]))[0], /centred/);
  assert.deepEqual(checks.rugColoursReadOnFloor({ params: { fieldColor: '#7a5a48', borderColor: '#3c2a24', borderWidth: 0.2 } }), []);
  assert.match(checks.rugColoursReadOnFloor({ params: { fieldColor: '#f0ece4', borderWidth: 0 } })[0], /field lightness/);
  assert.match(checks.rugColoursReadOnFloor({ params: { fieldColor: '#7a5a48', borderColor: '#7c5c4a', borderWidth: 0.2 } })[0], /border contrast/);
  assert.deepEqual(checks.rugColoursReadOnFloor({ params: { fieldColor: '#7a5a48', borderColor: '#7c5c4a', borderWidth: 0 } }), []);
});

test('wardrobe style window and material budget', () => {
  const body = part(1.2, 2.1, 0.6, 0, 1.05, 0);
  assert.deepEqual(checks.wardrobeStyleWindow(context([body], { style: 'sliding' })), []);
  assert.match(checks.wardrobeStyleWindow(context([part(1, 1, 0.6, 0, 0.5, 0)], { style: 'hinged' }))[0], /styleWindow/);
  const five = Array.from({ length: 5 }, () => part(0.1, 0.1, 0.1, 0, 0.05, 0));
  assert.match(checks.wardrobeMaterialsAtMost4(context(five))[0], /5 distinct/);
  assert.deepEqual(checks.wardrobeMaterialsAtMost4(context(five.slice(0, 4))), []);
});

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createKit } from '../../src/core/kit.js';
import { buildItem, generateItem } from '../../src/core/item.js';
import * as registry from '../../src/furniture/registry.js';
import { digestObject, digestsMatch, HASH_SCENE_SEED } from '../helpers/geometry-hash.js';

const kit = createKit();

function freshItem(type, number) {
  const definition = registry.get(type);
  const params = generateItem(definition, HASH_SCENE_SEED, number, {});
  return { params, object: buildItem(definition, params, kit) };
}

function largestMesh(object) {
  let best = null;
  object.traverse((o) => {
    if (o.isMesh && (!best || o.geometry.attributes.position.count > best.geometry.attributes.position.count)) best = o;
  });
  return best;
}

function swapVertices(geometry, a, b) {
  for (const name of ['position', 'normal', 'uv']) {
    const attribute = geometry.attributes[name];
    if (!attribute) continue;
    const size = attribute.itemSize;
    for (let k = 0; k < size; k++) {
      const tmp = attribute.array[a * size + k];
      attribute.array[a * size + k] = attribute.array[b * size + k];
      attribute.array[b * size + k] = tmp;
    }
  }
}

for (const type of ['chair', 'table', 'sofa']) {
  test(`${type} digest is stable, rejects swapped vertices and a 0.5 mm shift, ignores 1e-12 noise`, () => {
    const baseline = freshItem(type, 3);
    const reference = digestObject(baseline.params, baseline.object);
    const again = freshItem(type, 3);
    assert.ok(digestsMatch(reference, digestObject(again.params, again.object)));

    const count = largestMesh(again.object).geometry.attributes.position.count;
    const positions = largestMesh(again.object).geometry.attributes.position;

    const swapped = freshItem(type, 3);
    const swappedGeometry = largestMesh(swapped.object).geometry;
    let a = 0;
    let b = 1;
    outer: for (a = 0; a < count; a++) {
      for (b = a + 1; b < Math.min(count, a + 200); b++) {
        if (Math.abs(positions.getX(a) - positions.getX(b)) > 1e-3 || Math.abs(positions.getY(a) - positions.getY(b)) > 1e-3) break outer;
      }
    }
    swapVertices(swappedGeometry, a, b);
    assert.ok(!digestsMatch(reference, digestObject(swapped.params, swapped.object)), 'swapped vertices must change the digest');

    const farSwapped = freshItem(type, 3);
    const farGeometry = largestMesh(farSwapped.object).geometry;
    swapVertices(farGeometry, 0, count - 1);
    assert.ok(!digestsMatch(reference, digestObject(farSwapped.params, farSwapped.object)), 'distant swap must change the digest');

    for (const axis of [0, 1, 2]) {
      const moved = freshItem(type, 3);
      const movedPositions = largestMesh(moved.object).geometry.attributes.position;
      const index = Math.floor(count / 2);
      movedPositions.array[index * 3 + axis] += 5e-4;
      assert.ok(!digestsMatch(reference, digestObject(moved.params, moved.object)), `0.5 mm shift on axis ${axis} must change the digest`);
    }

    const noisy = freshItem(type, 3);
    const noisyPositions = largestMesh(noisy.object).geometry.attributes.position.array;
    for (let i = 0; i < noisyPositions.length; i += 3) noisyPositions[i] += 1e-12;
    assert.ok(digestsMatch(reference, digestObject(noisy.params, noisy.object)), '1e-12 noise must not change the digest');
  });
}

import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { asFloorLayer, createMaterials, withGlow } from '../../src/core/materials.js';
import { warmWhite } from '../../src/core/palette.js';

const materials = createMaterials();
const hexOf = (color) => `#${color.getHexString()}`;

const comparable = (material) => {
  const json = material.toJSON();
  delete json.uuid;
  delete json.emissive;
  delete json.emissiveIntensity;
  delete json.userData;
  return json;
};

test('emissive is a flat-shaded standard material whose colour and glow are the hex', () => {
  const glow = warmWhite(2700);
  const material = materials.emissive(glow, { intensity: 1.4 });
  assert.ok(material instanceof THREE.MeshStandardMaterial);
  assert.equal(material.flatShading, true);
  assert.equal(material.roughness, 0.9);
  assert.equal(hexOf(material.color), glow);
  assert.equal(hexOf(material.emissive), glow);
  assert.equal(material.emissiveIntensity, 1.4);
  assert.equal(material.userData.role, 'emissive');
  assert.equal(material.userData.glow, 1.4);
  assert.equal(materials.emissive(glow).userData.glow, 1);
  assert.notEqual(materials.emissive(glow), materials.emissive(glow));
});

test('withGlow adds emissive and userData.glow and leaves the factory output otherwise identical', () => {
  const glow = warmWhite(3000);
  const factories = [
    () => materials.solid('#d8cfc0'),
    () => materials.frame('#2a2a2c', 'metal'),
    () => materials.pattern({ kind: 'linen', colors: ['#d8cfc0'] }),
    () => materials.wood({ h: 0.08, s: 0.3, l: 0.5 }, { grain: 'plain', seed: 3 }),
  ];
  for (const make of factories) {
    const plain = make();
    const glowing = make();
    assert.equal(withGlow(glowing, glow, 0.6), glowing);
    assert.equal(hexOf(glowing.emissive), glow);
    assert.equal(glowing.emissiveIntensity, 0.6);
    assert.equal(glowing.userData.glow, 0.6);
    assert.equal(glowing.userData.role, plain.userData.role);
    assert.equal(glowing.customProgramCacheKey(), plain.customProgramCacheKey());
    assert.deepEqual(comparable(glowing), comparable(plain));
    assert.equal(hexOf(plain.emissive), '#000000');
    assert.equal(plain.userData.glow, undefined);
  }
});

test('mirror is a pale glossy slightly metallic role of its own', () => {
  const mirror = materials.mirror({ color: '#c9ced2' });
  assert.ok(mirror instanceof THREE.MeshStandardMaterial);
  assert.equal(mirror.flatShading, true);
  assert.equal(hexOf(mirror.color), '#c9ced2');
  assert.equal(mirror.roughness, 0.12);
  assert.equal(mirror.metalness, 0.35);
  assert.equal(mirror.userData.role, 'mirror');
  const tuned = materials.mirror({ color: '#b8bec4', roughness: 0.2, metalness: 0.5 });
  assert.equal(tuned.roughness, 0.2);
  assert.equal(tuned.metalness, 0.5);
});

test('asFloorLayer pulls the material toward the camera and keeps everything else', () => {
  const plain = materials.solid('#9a8f80');
  const rug = materials.solid('#9a8f80');
  assert.equal(asFloorLayer(rug), rug);
  assert.equal(rug.polygonOffset, true);
  assert.equal(rug.polygonOffsetFactor, -1);
  assert.equal(rug.polygonOffsetUnits, -4);
  assert.equal(rug.userData.floorLayer, true);
  const strip = (material) => {
    const json = comparable(material);
    delete json.polygonOffset;
    delete json.polygonOffsetFactor;
    delete json.polygonOffsetUnits;
    return json;
  };
  assert.deepEqual(strip(rug), strip(plain));
  const patterned = asFloorLayer(materials.pattern({ kind: 'herringbone', colors: ['#9a8f80'] }));
  assert.equal(patterned.customProgramCacheKey(), 'pattern-herringbone-1');
  assert.equal(patterned.userData.floorLayer, true);
});

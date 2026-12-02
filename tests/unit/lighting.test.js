import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { DEFAULT_SOLO_DIRECTION, THEMES, firstLightSource, scaleGlow, soloDirection, themeFrom, worldLight } from '../../src/app/lighting.js';
import { readState, writeState } from '../../src/app/url.js';

const fakeLamp = {
  id: 'fake-lamp',
  label: 'Fake lamp',
  view: { soloElevation: 50 },
  lightSources: (p) => [{ x: 0.1, y: p.height, z: -0.2, color: '#ffe2b0', strength: 0.8, range: 3 }],
};

const glowing = (glow) => {
  const material = new THREE.MeshStandardMaterial();
  material.userData.glow = glow;
  material.emissiveIntensity = glow;
  return new THREE.Mesh(new THREE.BufferGeometry(), material);
};

test('default solo direction is unchanged and elevation only lifts it', () => {
  assert.deepEqual(soloDirection(undefined), DEFAULT_SOLO_DIRECTION);
  const lifted = soloDirection(50);
  assert.equal(lifted[0], DEFAULT_SOLO_DIRECTION[0]);
  assert.equal(lifted[2], DEFAULT_SOLO_DIRECTION[2]);
  const angle = (v) => (Math.atan2(v[1], Math.hypot(v[0], v[2])) * 180) / Math.PI;
  assert.ok(Math.abs(angle(lifted) - 50) < 1e-9);
  assert.ok(Math.abs(angle(DEFAULT_SOLO_DIRECTION) - 24.3) < 0.1);
  assert.ok(angle(soloDirection(500)) <= 85.0001);
});

test('glow scaling touches only glow materials and is repeatable', () => {
  const root = new THREE.Group();
  const lit = glowing(1.2);
  const plain = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial());
  root.add(lit, plain);
  assert.equal(scaleGlow(root, THEMES.evening.glow), 1);
  assert.ok(Math.abs(lit.material.emissiveIntensity - 1.2 * THEMES.evening.glow) < 1e-9);
  assert.equal(plain.material.emissiveIntensity, 1);
  scaleGlow(root, THEMES.day.glow);
  assert.ok(Math.abs(lit.material.emissiveIntensity - 1.2) < 1e-9);
});

test('light request moves with the item, scales per theme and is off without a source', () => {
  const source = firstLightSource(fakeLamp, { height: 1.4 });
  const day = worldLight(source, 'day', { x: 2, y: 0, z: 3 });
  const evening = worldLight(source, 'evening', { x: 2, y: 0, z: 3 });
  assert.deepEqual([day.x, day.y, day.z], [2.1, 1.4, 2.8]);
  assert.equal(day.color, '#ffe2b0');
  assert.equal(day.distance, 3);
  assert.ok(day.intensity > 0);
  assert.ok(evening.intensity > day.intensity);
  assert.equal(firstLightSource({}, {}), null);
  assert.equal(worldLight(null, 'evening'), null);
});

test('day theme keeps a subtle light and a mid-tone evening needs brighter lamps', () => {
  assert.ok(THEMES.day.lampCandela > 0 && THEMES.day.lampCandela < THEMES.evening.lampCandela);
  assert.equal(THEMES.day.glow, 1);
});

test('theme is absent from default links and round-trips', () => {
  const base = { type: 'chair', seed: 'abc', item: null, single: false, animate: true, rerolls: new Map(), theme: 'day' };
  assert.equal(writeState(base), '?seed=abc');
  assert.equal(writeState({ ...base, theme: 'evening' }), '?seed=abc&theme=evening');
  assert.equal(readState('?seed=abc').theme, 'day');
  assert.equal(readState('?seed=abc&theme=evening').theme, 'evening');
  assert.equal(readState('?theme=neon').theme, 'day');
  assert.equal(themeFrom(undefined), 'day');
});

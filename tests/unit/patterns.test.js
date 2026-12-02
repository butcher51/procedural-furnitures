import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { createKit } from '../../src/core/kit.js';
import { beam, puffy, tube } from '../../src/core/geometry.js';
import { groupParts, mergeByMaterial, disposeObject } from '../../src/core/merge.js';
import { colourIsCalm, fabricColor, paintColor, swatch } from '../../src/core/palette.js';
import { createRng } from '../../src/core/rng.js';
import { WOODS, hsl } from '../../src/core/color.js';
import {
  ORNAMENT_MOTIFS,
  ORNAMENT_SHAPES,
  PATTERN_KIND_CAP,
  PATTERN_KINDS,
  PATTERN_KINDS_SPEC,
  RESERVED_PATTERN_KINDS,
  lateWood,
  WOOD_GRAINS,
  autoGrainAxis,
  grainAlong,
  injectPattern,
  normalizePattern,
  packOrnament,
  patternColours,
  patternProgramKey,
  patternUniforms,
} from '../../src/core/patterns.js';
import { hashString } from '../../src/core/rng.js';
import { ornamentColourIndex } from '../helpers/ornament-mirror.js';

const kit = createKit();
const grainOf = (mesh, i = 0) => new THREE.Vector3().fromBufferAttribute(mesh.geometry.attributes.grain, i);
const near = (a, b, eps = 1e-6) => a.distanceTo(b) < eps;

test('kinds: wood, dots, floral, the calm variations, then ornament as kind 9 under the cap of 10 with cane reserved', () => {
  assert.deepEqual(PATTERN_KINDS, ['wood', 'dots', 'floral', 'gingham', 'ticking', 'herringbone', 'terrazzo', 'linen', 'ornament']);
  assert.deepEqual(RESERVED_PATTERN_KINDS, ['cane']);
  assert.equal(PATTERN_KIND_CAP, 10);
  assert.ok(PATTERN_KINDS.length + RESERVED_PATTERN_KINDS.length <= PATTERN_KIND_CAP);
});

test('pattern() builds a flat-shaded standard material with JSON spec and uniforms, no WebGL needed', () => {
  const m = kit.materials.pattern({ kind: 'dots', colors: ['#E8DCC4', '#2f3a52'], spacing: 0.04, size: 0.3, layout: 'grid', seed: 'abc' }, { roughness: 0.85 });
  assert.ok(m.isMeshStandardMaterial);
  assert.equal(m.flatShading, true);
  assert.equal(m.roughness, 0.85);
  assert.equal(m.map, null);
  assert.equal(`#${m.color.getHexString()}`, '#e8dcc4');
  const p = m.userData.pattern;
  assert.deepEqual(p, { kind: 'dots', colors: ['#e8dcc4', '#2f3a52'], scale: 1, seed: 'abc', spacing: 0.04, size: 0.3, layout: 'grid' });
  assert.deepEqual(JSON.parse(JSON.stringify(p)), p);
  const u = m.userData.uniforms;
  assert.deepEqual(u.uPatP.value.toArray(), [0.04, 0.3, 0, 0]);
  assert.equal(`#${u.uPatB.value.getHexString()}`, '#2f3a52');
  assert.ok(u.uPatSeed.value >= 0 && u.uPatSeed.value < 1);
});

test('one shader program per kind: cache key depends on the kind only', () => {
  const a = kit.materials.pattern({ kind: 'floral', colors: ['#e8dcc4'], seed: 1 });
  const b = kit.materials.pattern({ kind: 'floral', colors: ['#5b6b80'], spacing: 0.2, seed: 2 });
  const c = kit.materials.pattern({ kind: 'dots', colors: ['#e8dcc4'] });
  assert.notEqual(a, b);
  assert.equal(a.customProgramCacheKey(), b.customProgramCacheKey());
  assert.equal(a.customProgramCacheKey(), patternProgramKey('floral'));
  assert.notEqual(a.customProgramCacheKey(), c.customProgramCacheKey());
  assert.notEqual(a.userData.uniforms.uPatA, b.userData.uniforms.uPatA);
});

test('onBeforeCompile injects item-space varyings, kind code and per-material uniforms', () => {
  for (const kind of PATTERN_KINDS) {
    const m = kit.materials.pattern({ kind, colors: ['#c8b89a'] });
    const shader = { uniforms: {}, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
    m.onBeforeCompile(shader);
    assert.match(shader.vertexShader, /vPatPos = transformed;/);
    assert.match(shader.fragmentShader, /diffuseColor\.rgb = /);
    assert.equal(shader.uniforms.uPatA, m.userData.uniforms.uPatA);
    const grain = Boolean(PATTERN_KINDS_SPEC[kind].grain);
    assert.equal(/attribute vec3 grain;/.test(shader.vertexShader), grain, kind);
    assert.equal(/patPlane\(patUv, patPx\)/.test(shader.fragmentShader), !grain, kind);
  }
  const minimal = injectPattern({ uniforms: {}, vertexShader: '#include <common>\n#include <begin_vertex>', fragmentShader: '#include <common>\n#include <color_fragment>' }, 'dots', {});
  assert.match(minimal.fragmentShader, /fwidth|dFdx/);
});

test('normalizePattern fills defaults, clamps ranges, applies scale to lengths only, and rejects bad input', () => {
  const p = normalizePattern({ kind: 'ticking', colors: ['#e8dcc4'], width: 9, direction: 'diagonal', scale: 2 });
  assert.equal(p.width, 0.45);
  assert.equal(p.direction, 'vertical');
  assert.equal(p.double, false);
  assert.equal(p.colors.length, 2);
  const m = kit.materials.pattern({ kind: 'ticking', colors: ['#e8dcc4'], scale: 2 });
  assert.ok(Math.abs(m.userData.uniforms.uPatP.value.x - 0.06) < 1e-9);
  assert.ok(Math.abs(m.userData.uniforms.uPatP.value.y - 0.12) < 1e-9);
  assert.throws(() => normalizePattern({ kind: 'paisley', colors: ['#e8dcc4'] }), /Unknown pattern kind/);
  assert.throws(() => normalizePattern({ kind: 'dots', colors: ['red'] }), /#rrggbb/);
  assert.throws(() => normalizePattern({ kind: 'dots' }), /#rrggbb/);
});

test('derived pattern colours are calm for every picker colour and every kind', () => {
  const r = createRng('pattern-calm');
  for (let i = 0; i < 200; i++) {
    const base = i % 2 ? fabricColor(r, { mood: ['neutral', 'muted', 'bold'][i % 3] }).hex : paintColor(r).hex;
    for (const kind of PATTERN_KINDS) {
      for (const hex of patternColours(kit.materials.pattern({ kind, colors: [base] }))) assert.ok(colourIsCalm(hex), `${kind} ${base} -> ${hex}`);
    }
  }
});

test('derived colours keep contrast on very dark and very light bases', () => {
  for (const base of ['#2a2a2c', '#efefea']) {
    const [a, b] = normalizePattern({ kind: 'herringbone', colors: [base] }).colors;
    assert.notEqual(a, b);
  }
});

test('wood() derives three calm tones from a WOODS swatch, grain presets, none falls back to plain', () => {
  for (const wood of WOODS) {
    for (const grain of Object.keys(WOOD_GRAINS)) {
      const m = kit.materials.wood(wood, { grain, seed: 's' });
      assert.equal(m.userData.pattern.kind, 'wood');
      assert.equal(m.userData.pattern.colors.length, 3);
      assert.equal(m.userData.pattern.ringSpacing, WOOD_GRAINS[grain].ringSpacing);
      m.userData.pattern.colors.forEach((hex) => assert.ok(colourIsCalm(hex), `${wood.name} ${hex}`));
    }
  }
  const plain = kit.materials.wood('#a07850', { grain: 'none' });
  assert.equal(plain.userData.pattern, undefined);
  assert.equal(`#${plain.color.getHexString()}`, '#a07850');
  assert.throws(() => kit.materials.wood(WOODS[0], { grain: 'burl' }), /Unknown wood grain/);
});

test('lateWood is always darker than the base, by at most 0.1 l and 30 % on dark woods, and calm', () => {
  const lightness = (hex) => swatch(hex).l;
  for (const wood of WOODS) {
    for (const dl of [-0.06, -0.03, 0, 0.03, 0.06]) {
      const base = hsl(wood.h, wood.s, wood.l + dl);
      const late = lateWood(base);
      const drop = lightness(base) - lightness(late);
      assert.ok(drop > 0.04, `${wood.name} ${base} -> ${late}`);
      assert.ok(drop <= Math.min(0.1, 0.3 * lightness(base)) + 0.006, `${wood.name} ${base} -> ${late}`);
      assert.ok(colourIsCalm(late), late);
    }
  }
  assert.equal(normalizePattern({ kind: 'wood', colors: ['#593930'] }).colors[1], lateWood('#593930'));
});

test('surface() keeps canvas patterns and routes shader kinds and spec objects to pattern()', () => {
  const legacy = kit.materials.surface({ color: '#e8dcc4', secondary: '#5b6b80', pattern: 'stripes', scale: 4 });
  assert.equal(legacy.userData.pattern, undefined);
  assert.equal(legacy.onBeforeCompile.toString(), new THREE.MeshStandardMaterial().onBeforeCompile.toString());
  const byName = kit.materials.surface({ color: '#e8dcc4', secondary: '#5b6b80', pattern: 'gingham' });
  assert.deepEqual(byName.userData.pattern.colors.slice(0, 2), ['#e8dcc4', '#5b6b80']);
  const bySpec = kit.materials.surface({ color: '#e8dcc4', secondary: '#5b6b80', pattern: { kind: 'dots', spacing: 0.08 }, roughness: 0.7 });
  assert.equal(bySpec.userData.pattern.spacing, 0.08);
  assert.equal(bySpec.roughness, 0.7);
  assert.deepEqual(bySpec.userData.pattern.colors, ['#e8dcc4', '#5b6b80']);
});

test('grainAlong writes the axis in each mesh local frame', () => {
  const mat = kit.materials.wood(WOODS[0]);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 6), mat);
  assert.ok(near(grainOf(grainAlong(leg)), new THREE.Vector3(0, 1, 0)));
  const slat = puffy(0.4, 0.02, 0.5, 0.005, mat, 2);
  assert.ok(near(grainOf(grainAlong(slat, 'x')), new THREE.Vector3(1, 0, 0)));
  const group = new THREE.Group();
  const child = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), mat);
  child.rotation.y = Math.PI / 2;
  group.add(child);
  grainAlong(group, 'x');
  assert.ok(near(grainOf(child), new THREE.Vector3(0, 0, 1), 1e-9) || near(grainOf(child), new THREE.Vector3(0, 0, -1), 1e-9));
  assert.throws(() => grainAlong(leg, 'w'), /Unknown grain axis/);
});

test('autoGrainAxis follows beams, boxes and tube tangents', () => {
  const mat = kit.materials.wood(WOODS[0]);
  const slanted = beam(new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.3, 0.9, 0), 0.05, 0.03, 0.004, mat);
  assert.ok(near(autoGrainAxis(slanted.geometry), new THREE.Vector3(0.3, 0.9, 0).normalize()));
  assert.ok(near(autoGrainAxis(new THREE.BoxGeometry(0.1, 0.1, 0.8)), new THREE.Vector3(0, 0, 1)));
  const bow = tube([new THREE.Vector3(0, 0, 0), new THREE.Vector3(0.3, 0.3, 0), new THREE.Vector3(0.6, 0, 0)], 0.02, 6, mat);
  grainAlong(bow);
  const first = grainOf(bow, 0);
  const last = grainOf(bow, bow.geometry.attributes.grain.count - 1);
  assert.ok(first.y > 0.3 && last.y < -0.3);
});

test('mergeByMaterial carries grain into item space, fills it for parts without it, drops it elsewhere', () => {
  const wood = kit.materials.wood(WOODS[1]);
  const fabric = kit.materials.pattern({ kind: 'dots', colors: ['#e8dcc4'] });
  const slat = beam(new THREE.Vector3(-0.5, 0.4, 0), new THREE.Vector3(0.5, 0.4, 0), 0.08, 0.02, 0.004, wood);
  const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.4, 6), wood);
  leg.rotation.z = Math.PI / 2;
  const top = puffy(0.4, 0.03, 0.6, 0.005, wood, 2);
  grainAlong(top, 'x');
  const cushion = grainAlong(puffy(0.5, 0.1, 0.5, 0.02, fabric, 2), 'z');
  const merged = mergeByMaterial(groupParts([slat, leg, top, cushion]));
  assert.equal(merged.children.length, 2);
  const woodMesh = merged.children.find((m) => m.material === wood);
  const fabricMesh = merged.children.find((m) => m.material === fabric);
  assert.equal(fabricMesh.geometry.attributes.grain, undefined);
  const g = woodMesh.geometry.attributes.grain;
  assert.equal(g.count, woodMesh.geometry.attributes.position.count);
  const axes = new Set();
  for (let i = 0; i < g.count; i++) {
    const v = new THREE.Vector3().fromBufferAttribute(g, i);
    assert.ok(Math.abs(v.length() - 1) < 1e-5);
    axes.add(`${Math.round(Math.abs(v.x))}${Math.round(Math.abs(v.y))}${Math.round(Math.abs(v.z))}`);
  }
  assert.deepEqual([...axes], ['100']);
  disposeObject(merged);
});

test('mergeByMaterial fills attributes that only some parts carry', () => {
  const mat = kit.materials.solid('#888888');
  const a = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), mat);
  const b = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.1, 0.1), mat);
  b.geometry.deleteAttribute('uv');
  const merged = mergeByMaterial(groupParts([a, b]));
  assert.equal(merged.children.length, 1);
  assert.equal(merged.children[0].geometry.attributes.uv.count, merged.children[0].geometry.attributes.position.count);
});

test('2D projection uses a biased per-face axis and an isotropic footprint, so 45 degree facets never flip per pixel', () => {
  const m = kit.materials.pattern({ kind: 'floral', colors: ['#e8dcc4'] });
  const shader = { uniforms: {}, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader };
  m.onBeforeCompile(shader);
  assert.match(shader.fragmentShader, /abs\(normalize\(cross\(patDx, patDy\)\)\) \* vec3\(1\.0, 1\.3, 1\.19\)/);
  assert.match(shader.fragmentShader, /float patPx = patFootprint\(patDx, patDy\);/);
  const w = [1, 1.3, 1.19];
  const plan = [22.5, 30, 36, 45, 54, 60, 67.5];
  const bevel = [22.5, 30, 45, 60, 67.5];
  for (const [i, j, facets] of [[0, 1, bevel], [0, 2, plan], [1, 2, bevel]]) {
    const deg = (Math.atan(Math.max(w[i], w[j]) / Math.min(w[i], w[j])) * 180) / Math.PI;
    for (const facet of facets) assert.ok(Math.abs(deg - facet) > 2, `${i}/${j} tie at ${deg.toFixed(1)} deg`);
  }
});

test('linen and boucle stay close to the base colour by default', () => {
  const p = normalizePattern({ kind: 'linen', colors: ['#8a7f70'] });
  assert.equal(p.strength, 0.4);
  const l = (hex) => new THREE.Color(hex).getHSL({}).l;
  for (const c of p.colors.slice(1)) assert.ok(Math.abs(l(c) - l(p.colors[0])) <= 0.05, c);
});

const injected = (kind) =>
  injectPattern({ uniforms: {}, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader }, kind, {});

test('the eight wave-2 kinds keep identical GLSL, uniforms and program keys', () => {
  const glsl = { wood: '10qz05o', dots: '199ubnt', floral: 'co528a', gingham: 'nzk5p8', ticking: 'mvbpab', herringbone: '1pg3u7r', terrazzo: '1s4m0u9', linen: 'txkgqe' };
  for (const [kind, hash] of Object.entries(glsl)) {
    const shader = injected(kind);
    assert.equal(hashString(`${shader.vertexShader}\n${shader.fragmentShader}`).toString(36), hash, kind);
    assert.doesNotMatch(shader.fragmentShader, /uPatQ|uPatR/, kind);
    assert.deepEqual(Object.keys(patternUniforms(normalizePattern({ kind, colors: ['#c8b89a'] }))), ['uPatA', 'uPatB', 'uPatC', 'uPatD', 'uPatP', 'uPatSeed'], kind);
    assert.equal(patternProgramKey(kind), `pattern-${kind}-1`);
  }
});

test('ornament: one program, extra uPatQ / uPatR declared only in its own GLSL', () => {
  const a = kit.materials.pattern({ kind: 'ornament', colors: ['#b8a58a'], motif: 'medallion', seed: 1 });
  const b = kit.materials.pattern({ kind: 'ornament', colors: ['#5b6b80'], motif: 'stripes', seed: 2 });
  assert.equal(a.customProgramCacheKey(), 'pattern-ornament-1');
  assert.equal(a.customProgramCacheKey(), b.customProgramCacheKey());
  assert.deepEqual(Object.keys(a.userData.uniforms), ['uPatA', 'uPatB', 'uPatC', 'uPatD', 'uPatP', 'uPatSeed', 'uPatQ', 'uPatR']);
  const shader = injected('ornament');
  assert.equal(shader.fragmentShader.match(/uniform vec4 uPatQ;/g).length, 1);
  assert.equal(shader.fragmentShader.match(/uniform vec4 uPatR;/g).length, 1);
});

test('ornament normalisation: defaults, clamps, enum fallbacks, scale on lengths only, packed enums', () => {
  const d = normalizePattern({ kind: 'ornament', colors: ['#b8a58a'] });
  assert.equal(d.colors.length, 4);
  assert.equal(new Set(d.colors).size, 4);
  assert.deepEqual(
    { motif: d.motif, spacing: d.spacing, width: d.width, steps: d.steps, nested: d.nested, axis: d.axis, irregular: d.irregular, abrash: d.abrash, pile: d.pile, radius: d.radius, repeat: d.repeat, corners: d.corners, shape: d.shape, fieldX: d.fieldX, fieldZ: d.fieldZ },
    { motif: 'plain', spacing: 0.3, width: 0.12, steps: 0, nested: 1, axis: 'x', irregular: 0, abrash: 0, pile: 0, radius: 0.3, repeat: 1, corners: false, shape: 'lozenge', fieldX: 0.8, fieldZ: 0.55 },
  );
  const c = normalizePattern({ kind: 'ornament', colors: ['#b8a58a'], motif: 'paisley', shape: 'hex', axis: 'y', spacing: 5, width: 0, steps: 12, nested: -1, irregular: 3, abrash: 1, pile: 2, radius: 9, repeat: 7, fieldX: 0, fieldZ: 4, corners: 'yes' });
  assert.deepEqual(
    [c.motif, c.shape, c.axis, c.spacing, c.width, c.steps, c.nested, c.irregular, c.abrash, c.pile, c.radius, c.repeat, c.fieldX, c.fieldZ, c.corners],
    ['plain', 'lozenge', 'x', 1, 0.02, 8, 0, 1, 0.4, 1, 1.2, 4, 0.1, 1.5, false],
  );
  const s = patternUniforms(normalizePattern({ kind: 'ornament', colors: ['#b8a58a'], motif: 'rings', shape: 'stepped', axis: 'z', corners: true, scale: 2, spacing: 0.2, width: 0.4, steps: 3.4, nested: 2.6, radius: 0.25, repeat: 2.6, fieldX: 1, fieldZ: 0.5, irregular: 0.5, abrash: 0.2, pile: 0.3 }));
  const close = (a, b) => a.every((v, i) => Math.abs(v - b[i]) < 1e-9);
  assert.ok(close(s.uPatP.value.toArray(), [0.4, 0.4, 3, 3]));
  assert.ok(close(s.uPatQ.value.toArray(), [0.5, 0.2, 0.3, 0.5]));
  assert.ok(close(s.uPatR.value.toArray(), [3, 2, 1, 4 + 5 * 2 + 15 + 30]));
  for (const [m, motif] of ORNAMENT_MOTIFS.entries()) {
    for (const [k, shape] of ORNAMENT_SHAPES.entries()) {
      for (const axis of ['x', 'z']) {
        for (const corners of [false, true]) {
          const packed = packOrnament({ motif, shape, axis, corners });
          assert.deepEqual([packed % 5, Math.floor(packed / 5) % 3, Math.floor(packed / 15) % 2, Math.floor(packed / 30)], [m, k, axis === 'z' ? 1 : 0, corners ? 1 : 0]);
        }
      }
    }
  }
});

test('ornament layout is mirror-symmetric: colour at (x, z) = (-x, z) = (x, -z), and the GLSL layout reads only |p|', () => {
  const variants = [
    { motif: 'stripes', spacing: 0.18, width: 0.4 },
    { motif: 'stripes', spacing: 0.3, width: 0.25, axis: 'z' },
    { motif: 'diamond', spacing: 0.3, width: 0.12, nested: 0 },
    { motif: 'diamond', spacing: 0.26, width: 0.1, nested: 3 },
    { motif: 'diamond', spacing: 0.32, width: 0.1, nested: 2, steps: 4 },
    { motif: 'diamond', spacing: 0.32, width: 0.1, nested: 2, steps: 3 },
    { motif: 'medallion', radius: 0.32, nested: 2, shape: 'lozenge', corners: true, fieldX: 0.9, fieldZ: 0.6 },
    { motif: 'medallion', radius: 0.3, nested: 3, shape: 'round', fieldX: 0.8, fieldZ: 0.55 },
    { motif: 'medallion', radius: 0.28, nested: 1, shape: 'stepped', steps: 5, corners: true, fieldX: 0.9, fieldZ: 0.6 },
    { motif: 'medallion', radius: 0.2, nested: 2, shape: 'lozenge', repeat: 3, fieldX: 1.1, fieldZ: 0.3 },
    { motif: 'medallion', radius: 0.2, nested: 2, shape: 'stepped', repeat: 2, fieldX: 1.1, fieldZ: 0.3 },
    { motif: 'rings', spacing: 0.15, width: 0.5, fieldX: 0.9, fieldZ: 0.9 },
    { motif: 'rings', spacing: 0.12, width: 0.4, fieldX: 1.0, fieldZ: 0.6 },
  ];
  const r = createRng('ornament-symmetry');
  for (const v of variants) {
    const p = normalizePattern({ kind: 'ornament', colors: ['#b8a58a'], seed: 'abc', ...v });
    const seen = new Set();
    for (let i = 0; i < 600; i++) {
      const [x, z] = [r.range(-1.4, 1.4), r.range(-1.4, 1.4)];
      const c = ornamentColourIndex(p, x, z);
      seen.add(c);
      assert.equal(ornamentColourIndex(p, -x, z), c, `${JSON.stringify(v)} at ${x}, ${z}`);
      assert.equal(ornamentColourIndex(p, x, -z), c, `${JSON.stringify(v)} at ${x}, ${z}`);
    }
    assert.ok(seen.size >= 2, JSON.stringify(v));
  }
  const body = injected('ornament').fragmentShader.split('vec3 patPlane(vec2 p, float px) {').pop();
  assert.match(body, /^\s*vec2 q = abs\(p\);/);
  const layout = body.split('vec2 q = abs(p);')[1].split('float abrash')[0];
  for (const call of layout.match(/\born[A-Z]\w*\([^,)]*/g)) assert.match(call, /\(q$/, call);
  assert.doesNotMatch(layout, /[^\w.]p[^\w]/);
});

test('ornament motifs land where the rug spec puts them', () => {
  const at = (spec, x, z) => ornamentColourIndex(normalizePattern({ kind: 'ornament', colors: ['#b8a58a'], ...spec }), x, z);
  const persian = { motif: 'medallion', radius: 0.32, nested: 2, corners: true, fieldX: 0.9, fieldZ: 0.6 };
  assert.equal(at(persian, 0.46, 0), 1);
  assert.equal(at(persian, 0, 0.3), 1);
  assert.equal(at(persian, 0, 0), 3);
  assert.equal(at(persian, 0.6, 0.45), 0);
  assert.equal(at(persian, 0.9, 0.43), 2);
  assert.equal(at(persian, -0.9, -0.47), 3);
  assert.equal(at({ ...persian, corners: false }, 0.9, 0.43), 0);
  const runner = { motif: 'medallion', radius: 0.2, nested: 0, repeat: 3, fieldX: 1.1, fieldZ: 0.3 };
  for (const x of [(-2 * 1.1) / 3, 0, (2 * 1.1) / 3]) assert.equal(at(runner, x, 0), 1);
  assert.equal(at(runner, 1.1 / 3, 0), 0);
  assert.equal(at({ motif: 'plain' }, 0.3, 0.2), 0);
  assert.equal(at({ motif: 'stripes', spacing: 0.2, width: 0.4 }, 0.1, 0.33), 1);
  assert.equal(at({ motif: 'stripes', spacing: 0.2, width: 0.4, axis: 'z' }, 0.33, 0.1), 1);
  assert.equal(at({ motif: 'diamond', spacing: 0.3, width: 0.1, nested: 0 }, 0.075, 0.075), 1);
  assert.equal(at({ motif: 'diamond', spacing: 0.3, width: 0.1, nested: 1 }, 0, 0), 2);
  assert.equal(at({ motif: 'rings', spacing: 0.15, width: 0.5, fieldX: 0.9, fieldZ: 0.9 }, 0.02, 0), 1);
  assert.equal(at({ motif: 'rings', spacing: 0.15, width: 0.5, fieldX: 0.9, fieldZ: 0.9 }, 0.17, 0), 2);
  assert.equal(at({ motif: 'rings', spacing: 0.15, width: 0.5, fieldX: 1.2, fieldZ: 0.6 }, 0.55, 0.02), 1);
});

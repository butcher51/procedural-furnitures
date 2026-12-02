import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from 'three';
import { latheProfile, latheShell, latheShellTris, radiusAt } from '../../src/core/lathe.js';

const triangles = (geo) => (geo ? geo.attributes.position.count / 3 : 0);
const isMm = (v) => Math.abs(v * 1000 - Math.round(v * 1000)) < 1e-9;

const POT = latheProfile([[0.11, 0], [0.13, 0.12], [0.15, 0.26], [0.15, 0.3]], { steps: 2 });
const BELLY = latheProfile([[0.08, 0], [0.16, 0.14], [0.12, 0.26], [0.13, 0.3]], { steps: 3 });
const BOWL = latheProfile([[0.06, 0], [0.06, 0.015], [0.17, 0.09], [0.2, 0.13]], { steps: 2 });
const DRUM = [[0.19, 0.6], [0.18, 0.85]];
const DOME = latheProfile([[0.24, 1.2], [0.2, 1.33], [0.1, 1.4], [0.03, 1.42]], { steps: 2 });
const GLOBE = latheProfile([[0, 0], [0.09, 0.03], [0.12, 0.12], [0.09, 0.21], [0.02, 0.235]], { steps: 2 });
const CACTUS = latheProfile([[0.05, 0], [0.06, 0.2], [0.05, 0.38], [0, 0.42]], { steps: 2 });
const SAUCER = [[0.12, 0], [0.13, 0.008], [0.145, 0.03]];
const MOSS_POLE = [[0.02, 0.15], [0.02, 0.9]];

const CASES = [
  ['pot', POT, { sides: 12, thickness: 0.012, floor: 0.27, bottom: 'closed' }],
  ['square pot', POT, { sides: 16, exponent: 6, thickness: 0.012, floor: 0.27, bottom: 'closed' }],
  ['fluted belly pot', BELLY, { ripple: { count: 8, depth: 0.08, kind: 'flute' }, thickness: 0.01, floor: 0.25, bottom: 'closed' }],
  ['bowl pot', BOWL, { sides: 12, thickness: 0.01, floor: 0.1, bottom: 'closed' }],
  ['saucer', SAUCER, { sides: 12, thickness: 0.005, bottom: 'closed' }],
  ['drum shade', DRUM, { sides: 16, thickness: 0.004 }],
  ['pleated empire', latheProfile([[0.17, 0.6], [0.1, 0.86]]), { ripple: { count: 16, depth: 0.06, kind: 'pleat' }, thickness: 0.004 }],
  ['dome shade', DOME, { sides: 16, thickness: 0.003 }],
  ['torchiere bowl', BOWL, { sides: 16, thickness: 0.003, bottom: 'closed' }],
  ['opal globe', GLOBE, { sides: 12, bottom: 'closed', top: 'closed' }],
  ['ribbed cactus', CACTUS, { ripple: { count: 8, depth: 0.12, kind: 'pleat' }, bottom: 'closed' }],
  ['fluted cactus', CACTUS, { ripple: { count: 6, depth: 0.15, kind: 'flute' }, bottom: 'closed' }],
  ['moss pole', MOSS_POLE, { sides: 6, bottom: 'closed', top: 'closed' }],
];

function* vertices(geo) {
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) yield [p.getX(i), p.getY(i), p.getZ(i)];
}

const parts = ({ outside, inside }) => (inside ? [outside, inside] : [outside]);

function unbalancedEdges(geometries) {
  const key = (p) => p.map((v) => Math.round(v * 1e6)).join(',');
  const edges = new Map();
  for (const geo of geometries) {
    const keys = [...vertices(geo)].map(key);
    for (let i = 0; i < keys.length; i += 3) {
      for (let k = 0; k < 3; k++) {
        const a = keys[i + k], b = keys[i + ((k + 1) % 3)];
        if (a !== b) edges.set(`${a}|${b}`, (edges.get(`${a}|${b}`) ?? 0) + 1);
      }
    }
  }
  return [...edges].filter(([edge, count]) => {
    const [a, b] = edge.split('|');
    return (edges.get(`${b}|${a}`) ?? 0) !== count;
  }).length;
}

function signedVolume(geometries) {
  let volume = 0;
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (const geo of geometries) {
    const p = geo.attributes.position;
    for (let i = 0; i < p.count; i += 3) {
      a.fromBufferAttribute(p, i);
      b.fromBufferAttribute(p, i + 1);
      c.fromBufferAttribute(p, i + 2);
      volume += a.dot(b.clone().cross(c)) / 6;
    }
  }
  return volume;
}

test('latheProfile keeps knots, rounds to mm, never dips in y and is deterministic', () => {
  const knots = [[0.08, 0], [0.16, 0.14], [0.12, 0.26], [0.13, 0.3]];
  const profile = latheProfile(knots, { steps: 3 });
  assert.equal(profile.length, (knots.length - 1) * 3 + 1);
  for (const knot of knots) assert.ok(profile.some(([r, y]) => r === knot[0] && y === knot[1]), `knot ${knot}`);
  profile.forEach(([r, y], i) => {
    assert.ok(isMm(r) && isMm(y), `mm-rounded ${r}, ${y}`);
    assert.ok(r >= 0);
    if (i > 0) assert.ok(y >= profile[i - 1][1]);
  });
  assert.deepEqual(latheProfile(knots, { steps: 3 }), profile);
  assert.deepEqual(latheProfile(knots, { steps: 1 }), knots);
});

test('latheProfile flattens a dip and clamps r at 0', () => {
  const profile = latheProfile([[0.1, 0], [0.12, 0.1], [0.12, 0.05], [0.02, 0.2], [0, 0.25]], { steps: 4 });
  profile.forEach(([r, y], i) => {
    assert.ok(r >= 0);
    if (i > 0) assert.ok(y >= profile[i - 1][1], `y ${y} after ${profile[i - 1][1]}`);
  });
  assert.deepEqual(profile.at(-1), [0, 0.25]);
});

test('radiusAt interpolates linearly and clamps to the profile', () => {
  const profile = [[0.1, 0], [0.2, 0.1], [0.3, 0.1], [0.3, 0.4]];
  assert.ok(Math.abs(radiusAt(profile, 0.05) - 0.15) < 1e-12);
  assert.equal(radiusAt(profile, -1), 0.1);
  assert.equal(radiusAt(profile, 2), 0.3);
  assert.equal(radiusAt(profile, 0.1), 0.3);
  assert.ok(Math.abs(radiusAt(profile, 0.25) - 0.3) < 1e-12);
});

test('triangle counts equal latheShellTris for every shade, pot and body', () => {
  for (const [name, profile, options] of CASES) {
    const shell = latheShell(profile, options);
    const expected = latheShellTris(profile, options);
    assert.equal(triangles(shell.outside), expected.outside, `${name} outside`);
    assert.equal(triangles(shell.inside), expected.inside, `${name} inside`);
    assert.equal(expected.total, expected.outside + expected.inside);
    if (profile[0][0] > 0 && profile.at(-1)[0] > 0) {
      assert.deepEqual(latheShellTris(profile.length, options), expected, `${name} by point count`);
    }
  }
  const pleated = latheShellTris(2, { ripple: { count: 18, depth: 0.06, kind: 'pleat' }, thickness: 0.004 });
  assert.deepEqual(pleated, { outside: 72 + 288, inside: 72, total: 432 });
});

test('ripple forces the side count and keeps the bbox radius at the profile maximum', () => {
  for (const [name, profile, options] of CASES) {
    const shell = latheShell(profile, options);
    const maxProfileR = Math.max(...profile.map(([r]) => r));
    let maxR = 0;
    const reach = options.exponent > 2 ? (x, z) => Math.max(Math.abs(x), Math.abs(z)) : Math.hypot;
    for (const geo of parts(shell)) for (const [x, , z] of vertices(geo)) maxR = Math.max(maxR, reach(x, z));
    assert.ok(Math.abs(maxR - maxProfileR) < 1e-6, `${name}: ${maxR} vs ${maxProfileR}`);
  }
  const pleat = { count: 12, depth: 0.1, kind: 'pleat' };
  const pleated = latheShell(DRUM, { ripple: pleat }).outside;
  assert.equal(triangles(pleated), 2 * 24);
  const ring = [...vertices(pleated)].filter(([, y]) => Math.abs(y - 0.6) < 1e-6).map(([x, , z]) => Math.hypot(x, z));
  assert.ok(Math.abs(Math.min(...ring) - 0.19 * 0.9) < 1e-6);
  assert.equal(triangles(latheShell(DRUM, { ripple: { count: 5, depth: 0.1, kind: 'flute' } }).outside), 2 * 20);
  assert.throws(() => latheShell(DRUM, { ripple: pleat, exponent: 4 }));
});

test('the y extent is the profile, plus at most half a wall for open lips', () => {
  for (const [name, profile, options] of CASES) {
    const shell = latheShell(profile, options);
    const half = (options.thickness ?? 0) / 2;
    let low = Infinity, high = -Infinity;
    for (const geo of parts(shell)) for (const [, y] of vertices(geo)) [low, high] = [Math.min(low, y), Math.max(high, y)];
    const bottomLip = options.thickness && options.bottom !== 'closed' ? half : 0;
    const topLip = options.thickness && options.top !== 'closed' ? half : 0;
    assert.ok(Math.abs(low - profile[0][1]) <= bottomLip + 1e-6, `${name} bottom ${low}`);
    assert.ok(high >= profile.at(-1)[1] - 1e-6 && high <= profile.at(-1)[1] + topLip + 1e-6, `${name} top ${high}`);
    if (options.bottom === 'closed') assert.ok(Math.abs(low - profile[0][1]) < 1e-6, `${name} stands on its profile`);
  }
});

test('the inner wall never crosses the outer wall', () => {
  for (const [name, profile, options] of CASES) {
    if (!options.thickness || options.exponent || options.ripple) continue;
    const { inside } = latheShell(profile, options);
    for (const [x, y, z] of vertices(inside)) {
      const outer = radiusAt(profile, y);
      assert.ok(Math.hypot(x, z) <= outer - options.thickness / 2 + 1e-6, `${name} at y ${y}`);
      assert.ok(y >= profile[0][1] - 1e-6 && y <= profile.at(-1)[1] + 1e-6, `${name} inner y ${y}`);
    }
  }
  const { inside } = latheShell(POT, { thickness: 0.012, floor: 0.27, bottom: 'closed' });
  const floorY = Math.min(...[...vertices(inside)].map(([, y]) => y));
  assert.ok(Math.abs(floorY - 0.27) < 1e-6);
});

test('closed bottoms, closed solids and lipped shells are watertight and face outward', () => {
  for (const [name, profile, options] of CASES) {
    const shell = latheShell(profile, options);
    const geometries = parts(shell);
    const solidWithOpenEnd = !options.thickness
      && ((options.bottom !== 'closed' && profile[0][0] > 0) || (options.top !== 'closed' && profile.at(-1)[0] > 0));
    if (solidWithOpenEnd) continue;
    assert.equal(unbalancedEdges(geometries), 0, `${name} edges`);
    if (options.bottom === 'closed') assert.ok(signedVolume(geometries) > 0, `${name} volume`);
  }
});

test('flat normals: one unit normal per triangle, matching its winding', () => {
  const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3(), n = new THREE.Vector3();
  for (const [name, profile, options] of CASES) {
    for (const geo of parts(latheShell(profile, options))) {
      const p = geo.attributes.position, normal = geo.attributes.normal;
      for (let i = 0; i < p.count; i += 3) {
        n.fromBufferAttribute(normal, i);
        assert.ok(Math.abs(n.length() - 1) < 1e-5, `${name} unit`);
        for (let k = 1; k < 3; k++) assert.ok(n.distanceTo(new THREE.Vector3().fromBufferAttribute(normal, i + k)) < 1e-6);
        a.fromBufferAttribute(p, i);
        b.fromBufferAttribute(p, i + 1);
        c.fromBufferAttribute(p, i + 2);
        const face = new THREE.Vector3().subVectors(c, b).cross(a.clone().sub(b));
        if (face.length() > 1e-9) assert.ok(face.normalize().dot(n) > 0.9999, `${name} winding`);
      }
    }
  }
});

test('squircle sections have flat sides facing x and z', () => {
  const r = 0.2;
  const { outside } = latheShell([[r, 0], [r, 0.3]], { sides: 16, exponent: 6 });
  const ring = [...vertices(outside)].filter(([, y]) => y === 0);
  const box = new THREE.Box3().setFromBufferAttribute(outside.attributes.position);
  assert.ok(Math.abs(box.max.x - r) < 1e-6 && Math.abs(box.min.z + r) < 1e-6);
  const nearSide = ring.filter(([x]) => Math.abs(x) < 0.09);
  assert.ok(nearSide.every(([, , z]) => Math.abs(z) > 0.97 * r));
  const corner = ring.reduce((best, p) => (Math.abs(p[0]) + Math.abs(p[2]) > Math.abs(best[0]) + Math.abs(best[2]) ? p : best));
  assert.ok(Math.abs(corner[0]) > 0.85 * r && Math.abs(corner[2]) > 0.85 * r);
  const circle = latheShell([[r, 0], [r, 0.3]], { sides: 16 }).outside;
  const circleCorner = [...vertices(circle)].filter(([, y]) => y === 0).reduce((m, [x, , z]) => Math.max(m, Math.abs(x) + Math.abs(z)), 0);
  assert.ok(Math.abs(corner[0]) + Math.abs(corner[2]) > circleCorner + 0.05);
});

test('UVs are meters: u around the ring, v along the profile', () => {
  const sides = 12, r = 0.1;
  const { outside } = latheShell([[r, 0], [r, 0.3]], { sides });
  const uv = outside.attributes.uv;
  let maxU = 0, maxV = 0;
  for (let i = 0; i < uv.count; i++) [maxU, maxV] = [Math.max(maxU, uv.getX(i)), Math.max(maxV, uv.getY(i))];
  assert.ok(Math.abs(maxU - 2 * sides * r * Math.sin(Math.PI / sides)) < 1e-6);
  assert.ok(Math.abs(maxV - 0.3) < 1e-6);
  const pot = latheShell(POT, { thickness: 0.012, floor: 0.27, bottom: 'closed' });
  const disc = pot.outside.attributes;
  for (let i = 0; i < sides * 3; i++) {
    assert.ok(Math.abs(disc.uv.getX(i) - disc.position.getX(i)) < 1e-6);
    assert.ok(Math.abs(disc.uv.getY(i) - disc.position.getZ(i)) < 1e-6);
  }
});

test('latheShell is deterministic', () => {
  for (const [name, profile, options] of CASES) {
    const first = parts(latheShell(profile, options)), second = parts(latheShell(profile, options));
    first.forEach((geo, i) => {
      for (const attribute of ['position', 'normal', 'uv']) {
        assert.deepEqual(geo.attributes[attribute].array, second[i].attributes[attribute].array, `${name} ${attribute}`);
      }
    });
  }
});

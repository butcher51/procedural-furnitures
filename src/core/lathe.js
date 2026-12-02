import * as THREE from 'three';

const MIN_INNER_RADIUS = 0.002;
const mm = (v) => Math.round(v * 1000) / 1000 + 0;

function catmullRomPoint(p0, p1, p2, p3, u) {
  const knotGap = (a, b) => Math.max(Math.hypot(b[0] - a[0], b[1] - a[1]) ** 0.5, 1e-6);
  const t0 = 0;
  const t1 = t0 + knotGap(p0, p1);
  const t2 = t1 + knotGap(p1, p2);
  const t3 = t2 + knotGap(p2, p3);
  const t = t1 + (t2 - t1) * u;
  const mix = (a, b, ta, tb) => {
    const wa = (tb - t) / (tb - ta), wb = (t - ta) / (tb - ta);
    return [a[0] * wa + b[0] * wb, a[1] * wa + b[1] * wb];
  };
  const a1 = mix(p0, p1, t0, t1), a2 = mix(p1, p2, t1, t2), a3 = mix(p2, p3, t2, t3);
  const b1 = mix(a1, a2, t0, t2), b2 = mix(a2, a3, t1, t3);
  return mix(b1, b2, t1, t2);
}

export function latheProfile(knots, { steps = 2 } = {}) {
  const k = knots.map(([r, y]) => [r, y]);
  const samples = Math.max(1, Math.round(steps));
  const raw = [];
  if (k.length > 1) {
    const extend = (a, b) => [2 * a[0] - b[0], 2 * a[1] - b[1]];
    const padded = [extend(k[0], k[1]), ...k, extend(k[k.length - 1], k[k.length - 2])];
    for (let i = 0; i < k.length - 1; i++) {
      const [p0, p1, p2, p3] = padded.slice(i, i + 4);
      const yLow = Math.min(p1[1], p2[1]), yHigh = Math.max(p1[1], p2[1]);
      raw.push(p1);
      for (let s = 1; s < samples; s++) {
        const [r, y] = catmullRomPoint(p0, p1, p2, p3, s / samples);
        raw.push([r, Math.min(yHigh, Math.max(yLow, y))]);
      }
    }
  }
  if (k.length) raw.push(k[k.length - 1]);
  const profile = [];
  let yFloor = -Infinity;
  for (const [r, y] of raw) {
    yFloor = Math.max(yFloor, y);
    const point = [mm(Math.max(0, r)), mm(yFloor)];
    const last = profile[profile.length - 1];
    if (!last || last[0] !== point[0] || last[1] !== point[1]) profile.push(point);
  }
  return profile;
}

export function radiusAt(profile, y) {
  const first = profile[0], last = profile[profile.length - 1];
  if (y < first[1]) return first[0];
  if (y > last[1]) return last[0];
  let best = -Infinity;
  for (let i = 0; i < profile.length - 1; i++) {
    const [r0, y0] = profile[i], [r1, y1] = profile[i + 1];
    if (y < y0 || y > y1) continue;
    best = Math.max(best, y1 === y0 ? Math.max(r0, r1) : r0 + ((r1 - r0) * (y - y0)) / (y1 - y0));
  }
  return best === -Infinity ? last[0] : best;
}

function effectiveSides({ sides = 12, ripple = null, exponent = 2 }) {
  if (ripple && exponent > 2) throw new Error('latheShell: ripple cannot be combined with exponent > 2');
  if (ripple) return Math.max(2, Math.round(ripple.count)) * (ripple.kind === 'flute' ? 4 : 2);
  return Math.max(3, Math.round(sides));
}

function rippleFactor(ripple, j) {
  if (!ripple) return 1;
  const depth = Math.min(0.5, Math.max(0, ripple.depth));
  if (ripple.kind === 'flute') return 1 - depth * (1 - Math.abs(Math.cos(((j % 4) * Math.PI) / 4)));
  return j % 2 === 0 ? 1 : 1 - depth;
}

function sectionDirections(sides, { phase = 0, exponent = 2, ripple = null }) {
  const power = 2 / Math.max(2, exponent);
  const directions = [];
  for (let j = 0; j < sides; j++) {
    const a = phase + (j / sides) * Math.PI * 2;
    const s = Math.sin(a), c = Math.cos(a);
    const f = rippleFactor(ripple, j);
    directions.push([f * Math.sign(s) * Math.abs(s) ** power, f * Math.sign(c) * Math.abs(c) ** power]);
  }
  return directions;
}

function segmentNormal(a, b) {
  const dr = b[0] - a[0], dy = b[1] - a[1];
  const length = Math.hypot(dr, dy);
  return length < 1e-12 ? null : [dy / length, -dr / length];
}

function innerProfile(outer, thickness, { bottomClosed, topClosed, floor }) {
  const yStart = outer[0][1], yEnd = outer[outer.length - 1][1];
  const inner = outer.map((point, i) => {
    const before = i > 0 ? segmentNormal(outer[i - 1], point) : null;
    const after = i < outer.length - 1 ? segmentNormal(point, outer[i + 1]) : null;
    const a = before ?? after ?? [1, 0], b = after ?? before ?? [1, 0];
    const sum = [a[0] + b[0], a[1] + b[1]];
    const length = Math.hypot(sum[0], sum[1]) || 1;
    const n = [sum[0] / length, sum[1] / length];
    const reach = thickness / Math.max(0.5, n[0] * a[0] + n[1] * a[1]);
    return [point[0] - reach * n[0], Math.min(yEnd, Math.max(yStart, point[1] - reach * n[1]))];
  });
  let yFloor = -Infinity;
  for (const point of inner) point[1] = yFloor = Math.max(yFloor, point[1]);
  const collapse = (level, below) => {
    const y = Math.min(inner[inner.length - 1][1], Math.max(inner[0][1], level));
    const r = radiusAt(inner, y);
    for (const point of inner) if (below ? point[1] < y : point[1] > y) [point[0], point[1]] = [r, y];
  };
  if (bottomClosed) collapse(Math.min(yEnd - 0.001, Math.max(yStart + 0.001, floor ?? yStart + thickness)), true);
  if (topClosed) collapse(Math.max(yStart + 0.001, yEnd - thickness), false);
  for (const point of inner) {
    const outerR = radiusAt(outer, point[1]);
    const low = Math.min(MIN_INNER_RADIUS, 0.5 * outerR);
    point[0] = Math.max(low, Math.min(point[0], outerR - 0.5 * thickness));
  }
  return inner;
}

function lipPoint(end, inner, outward) {
  const length = Math.hypot(outward[0], outward[1]) || 1;
  const half = Math.hypot(end[0] - inner[0], end[1] - inner[1]) / 2;
  const r = (end[0] + inner[0]) / 2 + (half * outward[0]) / length;
  const y = (end[1] + inner[1]) / 2 + (half * outward[1]) / length;
  return [Math.max(0, Math.min(end[0], r)), y];
}

const EDGE_A = new THREE.Vector3(), EDGE_B = new THREE.Vector3();

function faceNormal(a, b, c) {
  EDGE_A.set(c[0] - b[0], c[1] - b[1], c[2] - b[2]);
  EDGE_B.set(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  const n = new THREE.Vector3().crossVectors(EDGE_A, EDGE_B);
  return n.lengthSq() < 1e-20 ? null : n.normalize();
}

class ShellWriter {
  constructor(directions) {
    this.directions = directions;
    this.positions = [];
    this.normals = [];
    this.uvs = [];
  }

  ring([r, y]) {
    const points = this.directions.map(([dx, dz]) => [r * dx, y, r * dz]);
    const u = [0];
    for (let j = 1; j <= points.length; j++) {
      const a = points[j - 1], b = points[j % points.length];
      u.push(u[j - 1] + Math.hypot(b[0] - a[0], b[2] - a[2]));
    }
    return { points, u };
  }

  triangle(a, b, c, normal) {
    for (const [p, uv] of [a, b, c]) {
      this.positions.push(p[0], p[1], p[2]);
      this.normals.push(normal.x, normal.y, normal.z);
      this.uvs.push(uv[0], uv[1]);
    }
  }

  path(points, vStart = 0) {
    const rings = points.map((point) => this.ring(point));
    let v = vStart;
    for (let k = 0; k < points.length - 1; k++) {
      const v0 = v;
      v += Math.hypot(points[k + 1][0] - points[k][0], points[k + 1][1] - points[k][1]);
      this.band(rings[k], rings[k + 1], v0, v);
    }
    return v;
  }

  band(lower, upper, v0, v1) {
    const n = this.directions.length;
    for (let j = 0; j < n; j++) {
      const a = [lower.points[j], [lower.u[j], v0]];
      const b = [lower.points[(j + 1) % n], [lower.u[j + 1], v0]];
      const c = [upper.points[j], [upper.u[j], v1]];
      const d = [upper.points[(j + 1) % n], [upper.u[j + 1], v1]];
      const first = faceNormal(a[0], b[0], c[0]), second = faceNormal(b[0], d[0], c[0]);
      const fallback = first ?? second ?? new THREE.Vector3(0, 1, 0);
      this.triangle(a, b, c, first ?? fallback);
      this.triangle(b, d, c, second ?? fallback);
    }
  }

  disc([r, y], facingUp) {
    const { points } = this.ring([r, y]);
    const centre = [[0, y, 0], [0, 0]];
    const normal = new THREE.Vector3(0, facingUp ? 1 : -1, 0);
    const n = points.length;
    for (let j = 0; j < n; j++) {
      const a = [points[j], [points[j][0], points[j][2]]];
      const next = points[(j + 1) % n];
      const b = [next, [next[0], next[2]]];
      if (facingUp) this.triangle(centre, a, b, normal);
      else this.triangle(centre, b, a, normal);
    }
  }

  geometry() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(this.uvs, 2));
    return geometry;
  }
}

const capped = (radius) => radius === undefined || radius > 0;

export function latheShellTris(profileOrCount, options = {}) {
  const { thickness = 0, bottom = 'open', top = 'open' } = options;
  const sides = effectiveSides(options);
  const profile = Array.isArray(profileOrCount) ? profileOrCount : null;
  const points = profile ? profile.length : profileOrCount;
  const bottomClosed = bottom === 'closed', topClosed = top === 'closed';
  const wall = 2 * sides * (points - 1);
  const outerCaps = (bottomClosed && capped(profile?.[0][0]) ? 1 : 0) + (topClosed && capped(profile?.[points - 1][0]) ? 1 : 0);
  if (thickness <= 0) {
    const outside = wall + outerCaps * sides;
    return { outside, inside: 0, total: outside };
  }
  const lips = (bottomClosed ? 0 : 1) + (topClosed ? 0 : 1);
  const innerCaps = (bottomClosed ? 1 : 0) + (topClosed ? 1 : 0);
  const outside = wall + lips * 4 * sides + outerCaps * sides;
  const inside = wall + innerCaps * sides;
  return { outside, inside, total: outside + inside };
}

export function latheShell(profile, options = {}) {
  const { phase = 0, exponent = 2, ripple = null, thickness = 0, floor = null, bottom = 'open', top = 'open' } = options;
  const sides = effectiveSides(options);
  const directions = sectionDirections(sides, { phase, exponent, ripple });
  const bottomClosed = bottom === 'closed', topClosed = top === 'closed';
  const first = profile[0], last = profile[profile.length - 1];
  const outside = new ShellWriter(directions);

  if (thickness <= 0) {
    if (bottomClosed && first[0] > 0) outside.disc(first, false);
    outside.path(profile);
    if (topClosed && last[0] > 0) outside.disc(last, true);
    return { outside: outside.geometry(), inside: null };
  }

  const inner = innerProfile(profile, thickness, { bottomClosed, topClosed, floor });
  const innerTop = inner[inner.length - 1];
  let v = 0;
  if (bottomClosed) {
    if (first[0] > 0) outside.disc(first, false);
  } else {
    const outward = [first[0] - profile[1][0], first[1] - profile[1][1]];
    v = outside.path([inner[0], lipPoint(first, inner[0], outward), first]);
  }
  v = outside.path(profile, v);
  if (topClosed) {
    if (last[0] > 0) outside.disc(last, true);
  } else {
    const beforeLast = profile[profile.length - 2];
    const outward = [last[0] - beforeLast[0], last[1] - beforeLast[1]];
    outside.path([last, lipPoint(last, innerTop, outward), innerTop], v);
  }

  const inside = new ShellWriter(directions);
  if (bottomClosed) inside.disc(inner[0], true);
  inside.path([...inner].reverse());
  if (topClosed) inside.disc(innerTop, false);
  return { outside: outside.geometry(), inside: inside.geometry() };
}

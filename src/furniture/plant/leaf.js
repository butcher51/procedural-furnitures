import * as THREE from 'three';
import { latheProfile, latheShell } from '../../core/lathe.js';

const rd = (v) => Math.round(v * 1000) / 1000 + 0;

const OUTLINES = {
  oval: [0.12, 0.75, 1, 0.78, 0],
  lance: [0.1, 0.65, 1, 0.8, 0.42, 0],
  heart: [0.55, 1, 0.95, 0.7, 0.35, 0],
  fiddle: [0.2, 0.4, 0.55, 0.85, 1, 0.8, 0.3, 0],
  strap: [0.85, 1, 1, 0.92, 0.62, 0],
  split: [0.5, 1, 0.95, 0.85, 0.65, 0.4, 0],
};

const NOTCH_ROWS = [2, 4, 3];

function outlineWidth(outline, t) {
  const table = OUTLINES[outline];
  const x = t * (table.length - 1);
  const i = Math.min(table.length - 2, Math.floor(x));
  return table[i] + (table[i + 1] - table[i]) * (x - i);
}

function sub(a, b) {
  return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
}

function cross(a, b) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

function oriented(a, b, c, hint) {
  const n = cross(sub(b, a), sub(c, a));
  return n[0] * hint[0] + n[1] * hint[1] + n[2] * hint[2] >= 0 ? [a, b, c] : [a, c, b];
}

function splashFace(seed, index) {
  let h = (Math.imul(seed | 0, 374761393) + Math.imul(index, 668265263)) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export function leafRows(opts) {
  const { length, width, outline, rows = 4, fold = 0, curl = 0, twist = 0, lobes = 0, thickness = 0 } = opts;
  const out = [];
  let y = 0, z = 0;
  for (let i = 0; i < rows; i++) {
    const t = i / (rows - 1);
    const angle = curl * t;
    if (i > 0) {
      const mid = curl * ((i - 0.5) / (rows - 1));
      z += (length / (rows - 1)) * Math.cos(mid);
      y -= (length / (rows - 1)) * Math.sin(mid);
    }
    let half = (width / 2) * outlineWidth(outline, t);
    if (outline === 'split' && lobes > 0 && NOTCH_ROWS.slice(0, lobes).includes(i)) half *= 0.3;
    const roll = twist * t;
    const up = [0, Math.cos(angle), Math.sin(angle)];
    const side = [Math.cos(roll), Math.sin(roll), 0];
    const lift = half * Math.tan(fold);
    const centre = [0, y, z];
    const at = (s, h) => [centre[0] + side[0] * s * half + up[0] * h, centre[1] + side[1] * s * half + up[1] * h, centre[2] + side[2] * s * half + up[2] * h];
    out.push({
      left: at(-1, lift),
      mid: at(0, 0),
      right: at(1, lift),
      top: at(0, thickness / 2),
      bottom: at(0, -thickness / 2),
      up,
    });
  }
  return out;
}

export function leafTriangles(opts) {
  const { rows = 4, thickness = 0, splashSeed = 0, splash = false, edge = false, bands = false } = opts;
  const r = leafRows(opts);
  const tris = [];
  const emit = (a, b, c, hint, role) => tris.push({ p: oriented(a, b, c, hint), role });
  for (let i = 0; i < rows - 1; i++) {
    const a = r[i], b = r[i + 1];
    const splashed = splash && splashFace(splashSeed, i) < 0.4;
    const topRole = (outer) => (splashed ? 'splash' : outer && edge ? 'edge' : bands && i % 2 === 1 ? 'band' : 'top');
    if (thickness <= 0) {
      const hint = a.up;
      const back = [-hint[0], -hint[1], -hint[2]];
      emit(a.left, a.mid, b.left, hint, topRole(true));
      emit(a.mid, b.mid, b.left, hint, topRole(true));
      emit(a.mid, a.right, b.mid, hint, topRole(true));
      emit(a.right, b.right, b.mid, hint, topRole(true));
      emit(a.left, a.mid, b.left, back, 'bottom');
      emit(a.mid, b.mid, b.left, back, 'bottom');
      emit(a.mid, a.right, b.mid, back, 'bottom');
      emit(a.right, b.right, b.mid, back, 'bottom');
    } else {
      const up = a.up, down = [-up[0], -up[1], -up[2]];
      const hl = [-1, 0.5, 0], hr = [1, 0.5, 0], ll = [-1, -0.5, 0], lr = [1, -0.5, 0];
      emit(a.left, a.top, b.left, [up[0] + hl[0], up[1] + hl[1], up[2]], topRole(true));
      emit(a.top, b.top, b.left, [up[0] + hl[0], up[1] + hl[1], up[2]], topRole(true));
      emit(a.top, a.right, b.top, [up[0] + hr[0], up[1] + hr[1], up[2]], topRole(true));
      emit(a.right, b.right, b.top, [up[0] + hr[0], up[1] + hr[1], up[2]], topRole(true));
      emit(a.left, a.bottom, b.left, [down[0] + ll[0], down[1] + ll[1], down[2]], 'bottom');
      emit(a.bottom, b.bottom, b.left, [down[0] + ll[0], down[1] + ll[1], down[2]], 'bottom');
      emit(a.bottom, a.right, b.bottom, [down[0] + lr[0], down[1] + lr[1], down[2]], 'bottom');
      emit(a.right, b.right, b.bottom, [down[0] + lr[0], down[1] + lr[1], down[2]], 'bottom');
    }
  }
  if (thickness > 0) {
    const a = r[0];
    emit(a.left, a.top, a.right, [0, 0, -1], 'bottom');
    emit(a.left, a.right, a.bottom, [0, 0, -1], 'bottom');
  }
  return tris;
}

export const leafTris = (opts) => (opts.thickness > 0 ? 8 * (opts.rows - 1) + 2 : 8 * (opts.rows - 1));

export function frondTriangles({ length, rachisWidth, pairs, leafletLength, leafletWidth, curl, droop }) {
  const segments = 6;
  const tris = [];
  const centres = [];
  let y = 0, z = 0;
  for (let i = 0; i <= segments; i++) {
    if (i > 0) {
      const mid = curl * ((i - 0.5) / segments);
      z += (length / segments) * Math.cos(mid);
      y -= (length / segments) * Math.sin(mid);
    }
    centres.push({ p: [0, y, z], angle: curl * (i / segments) });
  }
  const side = (c, s, w) => [c.p[0] + s * w, c.p[1], c.p[2]];
  for (let i = 0; i < segments; i++) {
    const a = centres[i], b = centres[i + 1];
    const w = rachisWidth * (1 - 0.6 * (i / segments));
    const w2 = rachisWidth * (1 - 0.6 * ((i + 1) / segments));
    const hint = [0, Math.cos(a.angle), Math.sin(a.angle)];
    const back = [-hint[0], -hint[1], -hint[2]];
    const l0 = side(a, -1, w / 2), r0 = side(a, 1, w / 2), l1 = side(b, -1, w2 / 2), r1 = side(b, 1, w2 / 2);
    tris.push({ p: oriented(l0, r0, l1, hint), role: 'top' }, { p: oriented(r0, r1, l1, hint), role: 'top' });
    tris.push({ p: oriented(l0, r0, l1, back), role: 'bottom' }, { p: oriented(r0, r1, l1, back), role: 'bottom' });
  }
  for (let k = 0; k < pairs; k++) {
    const t = (k + 0.5) / pairs;
    const x = t * segments;
    const i = Math.min(segments - 1, Math.floor(x));
    const a = centres[i], b = centres[i + 1];
    const f = x - i;
    const base = [0, a.p[1] + (b.p[1] - a.p[1]) * f, a.p[2] + (b.p[2] - a.p[2]) * f];
    const taper = 1 - 0.75 * t;
    const reach = leafletLength * taper;
    const wid = leafletWidth * (0.6 + 0.4 * taper);
    for (const s of [-1, 1]) {
      const tip = [base[0] + s * reach * 0.85, base[1] - reach * droop * 0.7, base[2] + reach * 0.8];
      const widest = [base[0] + s * reach * 0.4, base[1] - reach * droop * 0.25, base[2] + reach * 0.3 + wid];
      const baseB = [base[0], base[1], base[2] + wid * 0.6];
      const hint = [s * droop, 1, 0];
      const back = [-hint[0], -hint[1], -hint[2]];
      tris.push({ p: oriented(base, baseB, widest, hint), role: 'top' }, { p: oriented(base, widest, tip, hint), role: 'top' });
      tris.push({ p: oriented(base, baseB, widest, back), role: 'bottom' }, { p: oriented(base, widest, tip, back), role: 'bottom' });
    }
  }
  return tris;
}

export const frondTris = ({ pairs }) => 8 * pairs + 24;

export function pathPoint(points, t) {
  const n = points.length - 1;
  const x = Math.min(n, Math.max(0, t * n));
  const i = Math.min(n - 1, Math.floor(x));
  const u = x - i;
  const p0 = points[Math.max(0, i - 1)], p1 = points[i], p2 = points[i + 1], p3 = points[Math.min(n, i + 2)];
  const u2 = u * u, u3 = u2 * u;
  return [0, 1, 2].map((k) => 0.5 * (2 * p1[k] + (-p0[k] + p2[k]) * u + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * u2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * u3));
}

export function pathTangent(points, t) {
  const a = pathPoint(points, Math.max(0, t - 0.01)), b = pathPoint(points, Math.min(1, t + 0.01));
  const d = sub(b, a);
  const l = Math.hypot(...d) || 1;
  return [d[0] / l, d[1] / l, d[2] / l];
}

export function tubeTriangles({ points, r0, r1, sides, segs }) {
  const rings = [];
  for (let s = 0; s <= segs; s++) {
    const t = s / segs;
    const c = pathPoint(points, t);
    const tan = pathTangent(points, t);
    const ref = Math.abs(tan[1]) > 0.95 ? [1, 0, 0] : [0, 1, 0];
    let nrm = cross(ref, tan);
    const nl = Math.hypot(...nrm) || 1;
    nrm = nrm.map((v) => v / nl);
    const bin = cross(tan, nrm);
    const radius = r0 + (r1 - r0) * t;
    const ring = [];
    for (let k = 0; k < sides; k++) {
      const a = (k / sides) * Math.PI * 2 + Math.PI / sides;
      const dir = [nrm[0] * Math.cos(a) + bin[0] * Math.sin(a), nrm[1] * Math.cos(a) + bin[1] * Math.sin(a), nrm[2] * Math.cos(a) + bin[2] * Math.sin(a)];
      ring.push({ p: [c[0] + dir[0] * radius, c[1] + dir[1] * radius, c[2] + dir[2] * radius], dir });
    }
    rings.push(ring);
  }
  const tris = [];
  for (let s = 0; s < segs; s++) {
    for (let k = 0; k < sides; k++) {
      const a = rings[s][k], b = rings[s][(k + 1) % sides], c = rings[s + 1][k], d = rings[s + 1][(k + 1) % sides];
      tris.push({ p: oriented(a.p, b.p, c.p, a.dir), role: 'top' }, { p: oriented(b.p, d.p, c.p, a.dir), role: 'top' });
    }
  }
  return tris;
}

export const tubeTris = ({ sides, segs }) => 2 * sides * segs;

export function pearlTriangles(radius) {
  const top = [0, radius, 0], bottom = [0, -radius, 0];
  const ring = [[radius, 0, 0], [0, 0, radius], [-radius, 0, 0], [0, 0, -radius]];
  const tris = [];
  for (let k = 0; k < 4; k++) {
    const a = ring[k], b = ring[(k + 1) % 4];
    const mid = [(a[0] + b[0]) / 2, 0, (a[2] + b[2]) / 2];
    tris.push({ p: oriented(top, a, b, [mid[0], 1, mid[2]]), role: 'top' }, { p: oriented(bottom, a, b, [mid[0], -1, mid[2]]), role: 'top' });
  }
  return tris;
}

export const PEARL_TRIS = 8;

export function bodyProfile({ height, radius, shape }) {
  if (shape === 'globe') {
    return latheProfile([[radius * 0.55, 0], [radius, height * 0.28], [radius, height * 0.62], [radius * 0.62, height * 0.9], [radius * 0.12, height]], { steps: 1 });
  }
  if (shape === 'pole') return [[radius, 0], [radius, height]];
  if (shape === 'flower') return [[radius * 0.5, 0], [radius, radius * 0.9], [radius * 1.15, height]];
  return latheProfile([[radius * 0.7, 0], [radius, height * 0.1], [radius, height * 0.78], [radius * 0.72, height * 0.95], [radius * 0.15, height]], { steps: 1 });
}

export function bodyOptions({ shape, ribs }) {
  if (shape === 'pole') return { sides: 6, thickness: 0, bottom: 'closed', top: 'closed' };
  if (shape === 'flower') return { sides: 6, thickness: 0, bottom: 'closed', top: 'open' };
  return { ripple: { count: ribs, depth: 0.22, kind: 'pleat' }, thickness: 0, bottom: 'closed', top: 'closed' };
}

export function soilProfile({ radius, depth, mound }) {
  return [[radius, -depth], [radius, 0], [radius * 0.55, mound * 0.7], [0, mound]];
}

export function bodyGeometry(rec) {
  return latheShell(bodyProfile(rec), bodyOptions(rec)).outside;
}

export function rotation(yaw, pitch, roll = 0) {
  const cy = Math.cos(yaw), sy = Math.sin(yaw);
  const cp = Math.cos(-pitch), sp = Math.sin(-pitch);
  const cr = Math.cos(roll), sr = Math.sin(roll);
  return (v) => {
    const x0 = v[0] * cr - v[1] * sr;
    const y0 = v[0] * sr + v[1] * cr;
    const y1 = y0 * cp - v[2] * sp;
    const z1 = y0 * sp + v[2] * cp;
    return [x0 * cy + z1 * sy, y1, -x0 * sy + z1 * cy];
  };
}

const colourCache = new Map();
const scratchColour = new THREE.Color();

function linearColour(hex) {
  let rgb = colourCache.get(hex);
  if (!rgb) {
    scratchColour.set(hex);
    rgb = [scratchColour.r, scratchColour.g, scratchColour.b];
    colourCache.set(hex, rgb);
  }
  return rgb;
}

export class FoliageSink {
  constructor({ measureOnly = false } = {}) {
    this.positions = [];
    this.normals = [];
    this.colors = [];
    this.triangles = 0;
    this.measureOnly = measureOnly;
  }

  push(a, b, c, hex) {
    this.positions.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    this.triangles++;
    if (this.measureOnly) return;
    const e1x = b[0] - a[0], e1y = b[1] - a[1], e1z = b[2] - a[2];
    const e2x = c[0] - a[0], e2y = c[1] - a[1], e2z = c[2] - a[2];
    const nx = e1y * e2z - e1z * e2y, ny = e1z * e2x - e1x * e2z, nz = e1x * e2y - e1y * e2x;
    const l = Math.hypot(nx, ny, nz) || 1;
    const ux = nx / l, uy = ny / l, uz = nz / l;
    const [r, g, bl] = linearColour(hex);
    this.normals.push(ux, uy, uz, ux, uy, uz, ux, uy, uz);
    this.colors.push(r, g, bl, r, g, bl, r, g, bl);
  }

  local(tris, rotate, origin, colourOf) {
    const [ox, oy, oz] = origin;
    const point = (v) => {
      const w = rotate(v);
      return [w[0] + ox, w[1] + oy, w[2] + oz];
    };
    for (const { p, role } of tris) this.push(point(p[0]), point(p[1]), point(p[2]), colourOf(role));
  }

  geometry(geometry, rotate, origin, hex) {
    const pos = geometry.attributes.position;
    const [ox, oy, oz] = origin;
    const point = (k) => {
      const w = rotate([pos.getX(k), pos.getY(k), pos.getZ(k)]);
      return [w[0] + ox, w[1] + oy, w[2] + oz];
    };
    for (let i = 0; i + 2 < pos.count; i += 3) this.push(point(i), point(i + 1), point(i + 2), hex);
  }

  build() {
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(this.positions, 3));
    geometry.setAttribute('normal', new THREE.Float32BufferAttribute(this.normals, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(this.colors, 3));
    return geometry;
  }
}

export { rd };

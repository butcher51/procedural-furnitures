import { patternUniforms } from '../../src/core/patterns.js';

const GROUND = 0;
const pick = (k) => [1, 2, 3, GROUND][((k % 4) + 4) % 4];
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function nested(depth, bw, n, first) {
  let colour = depth > 0 ? pick(first) : GROUND;
  for (let i = 1; i <= n; i++) if (depth > i * bw) colour = pick(first + i);
  return colour;
}

const metric = ([x, y], shape, stretch) => (shape === 1 ? Math.hypot(x, y) : x / stretch + y);

function medallionAt(v, radius, bw, n, first, shape, stretch, steps) {
  if (shape < 2) return nested(radius - metric(v, shape, stretch), bw, n, first);
  const s = radius / (steps > 0 ? steps : 4);
  const st = [s * stretch, s];
  const cell = v.map((c, k) => Math.abs(Math.floor(c / st[k] + 0.5)) * st[k]);
  return nested(radius - metric(cell, 0, stretch), bw, n, first);
}

function medallion(q, u) {
  const radius = u.Q[3];
  const repeat = u.R[0];
  const field = [u.R[1], u.R[2]];
  const shape = Math.floor(u.R[3] / 5) % 3;
  const corners = Math.floor(u.R[3] / 30) > 0;
  const stretch = clamp(field[0] / repeat / field[1], 0.6, 1.8);
  let centre = [0, 0];
  let best = Infinity;
  for (let k = 0; k < repeat; k++) {
    const c = [(k - (repeat - 1) / 2) * 2 * field[0] / repeat, 0];
    const d = metric([Math.abs(q[0] - c[0]), Math.abs(q[1] - c[1])], shape, stretch);
    if (d < best) [best, centre] = [d, c];
  }
  let r = radius;
  let first = 0;
  if (corners && metric([Math.abs(q[0] - field[0]), Math.abs(q[1] - field[1])], shape, stretch) / 0.6 < best) {
    [centre, r, first] = [field, 0.6 * radius, 1];
  }
  const v = [Math.abs(q[0] - centre[0]), Math.abs(q[1] - centre[1])];
  return medallionAt(v, r, u.P[1] * radius, u.P[3], first, shape, stretch, u.P[2]);
}

function diamondAt(q, s, lw, n) {
  const f = q.map((c) => c / s - Math.floor(c / s + 0.5));
  const edge = (0.5 - Math.abs(f[0]) - Math.abs(f[1])) * s * 0.70711;
  if (Math.abs(edge) < 0.5 * lw) return 1;
  return n > 0 ? nested(edge - 0.5 * lw, lw, n - 1, 1) : GROUND;
}

function diamond(q, u) {
  const [s, width, steps, n] = u.P;
  if (steps < 0.5) return diamondAt(q, s, width * s, n);
  const st = s / (2 * steps);
  return diamondAt(q.map((c) => Math.abs(Math.floor(c / st + 0.5)) * st), s, width * s, n);
}

function stripes(q, u) {
  const [s, width] = u.P;
  const c = (Math.floor(u.R[3] / 15) % 2 ? q[1] : q[0]) / s;
  const f = c - Math.floor(c);
  const wb = clamp(width, 0.04, 0.7);
  const fw = 0.22 * wb;
  const dm = Math.abs(f - 0.5);
  if (dm < 0.5 * wb) return pick(0);
  if (Math.abs(dm - 0.5 * wb - 0.8 * fw) < 0.5 * fw) return pick(1);
  if (Math.min(f, 1 - f) < 0.06 * wb) return pick(2);
  return GROUND;
}

function rings(q, u) {
  const [s, w] = u.P;
  const [fx, fz] = [u.R[1], u.R[2]];
  const core = [Math.max(fx - fz, 0), Math.max(fz - fx, 0)];
  const c = Math.hypot(Math.max(q[0] - core[0], 0), Math.max(q[1] - core[1], 0)) / s;
  const k = Math.floor(c);
  const f = c - k;
  return Math.abs(f - 0.5 * w) < 0.5 * w ? pick(k) : GROUND;
}

const MOTIFS = [() => GROUND, stripes, diamond, medallion, rings];

export function ornamentColourIndex(pattern, x, z) {
  const uniforms = patternUniforms(pattern);
  const u = { P: uniforms.uPatP.value.toArray(), Q: uniforms.uPatQ.value.toArray(), R: uniforms.uPatR.value.toArray() };
  return MOTIFS[u.R[3] % 5]([Math.abs(x), Math.abs(z)], u);
}

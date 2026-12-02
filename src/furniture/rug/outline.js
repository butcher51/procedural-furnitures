const TAU = Math.PI * 2;
const EPSILON = 1e-9;

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function roundRectRing(hx, hz, corner, steps, sideCounts = [0, 0, 0, 0]) {
  const c = clamp(corner, 0, Math.min(hx, hz));
  const centres = [
    [hx - c, hz - c],
    [-(hx - c), hz - c],
    [-(hx - c), -(hz - c)],
    [hx - c, -(hz - c)],
  ];
  const points = [];
  const normals = [];
  centres.forEach(([cx, cz], quarter) => {
    for (let i = 0; i <= steps; i++) {
      const angle = quarter * (Math.PI / 2) + (Math.PI / 2) * (i / steps);
      const nx = Math.cos(angle);
      const nz = Math.sin(angle);
      points.push([cx + c * nx, cz + c * nz]);
      normals.push([nx, nz]);
    }
    const next = centres[(quarter + 1) % 4];
    const sideAngle = (quarter + 1) * (Math.PI / 2);
    const nx = Math.cos(sideAngle);
    const nz = Math.sin(sideAngle);
    const from = [cx + c * nx, cz + c * nz];
    const to = [next[0] + c * nx, next[1] + c * nz];
    for (let k = 1; k <= sideCounts[quarter]; k++) {
      const t = k / (sideCounts[quarter] + 1);
      points.push([from[0] + (to[0] - from[0]) * t, from[1] + (to[1] - from[1]) * t]);
      normals.push([nx, nz]);
    }
  });
  return { points, normals };
}

function sideCountsFor(hx, hz, corner, spacing) {
  if (!spacing) return [0, 0, 0, 0];
  const c = clamp(corner, 0, Math.min(hx, hz));
  const lengths = [2 * (hx - c), 2 * (hz - c), 2 * (hx - c), 2 * (hz - c)];
  return lengths.map((length) => Math.max(0, Math.ceil(length / spacing) - 1));
}

function keepMask(points) {
  const same = (a, b) => Math.abs(a[0] - b[0]) < EPSILON && Math.abs(a[1] - b[1]) < EPSILON;
  const keep = points.map((p, i) => i === 0 || !same(p, points[i - 1]));
  const last = points.length - 1;
  if (last > 0 && keep[last] && same(points[last], points[0])) keep[last] = false;
  return keep;
}

function ellipseRing(hx, hz, count) {
  const points = [];
  const normals = [];
  for (let i = 0; i < count; i++) {
    const t = (i / count) * TAU;
    points.push([hx * Math.cos(t), hz * Math.sin(t)]);
    const nx = Math.cos(t) / hx;
    const nz = Math.sin(t) / hz;
    const length = Math.hypot(nx, nz);
    normals.push([nx / length, nz / length]);
  }
  return { points, normals };
}

function pebbleRing({ hx, hz, wobble, lobes, lobePhase }, count) {
  const f = wobble / hz;
  const at = (t) => {
    const m = (1 + f * Math.cos(lobes * t + lobePhase)) / (1 + f);
    return [hx * Math.cos(t) * m, hz * Math.sin(t) * m];
  };
  const points = [];
  const normals = [];
  const delta = 1e-4;
  for (let i = 0; i < count; i++) {
    const t = (i / count) * TAU;
    points.push(at(t));
    const a = at(t - delta);
    const b = at(t + delta);
    const tx = b[0] - a[0];
    const tz = b[1] - a[1];
    const length = Math.hypot(tx, tz);
    normals.push([tz / length, -tx / length]);
  }
  const xs = points.map((point) => point[0]);
  const zs = points.map((point) => point[1]);
  const shiftX = (Math.max(...xs) + Math.min(...xs)) / 2;
  const shiftZ = (Math.max(...zs) + Math.min(...zs)) / 2;
  return { points: points.map(([x, z]) => [x - shiftX, z - shiftZ]), normals };
}

function offsetRing(ring, d) {
  return ring.points.map(([x, z], i) => [x - d * ring.normals[i][0], z - d * ring.normals[i][1]]);
}

export function outlinePoints(outline, steps) {
  const { shape, hx, hz, corner = 0, sideSpacing = 0, insetCornerFloor = 0 } = outline;
  if (shape === 'roundRect') {
    const sideCounts = sideCountsFor(hx, hz, corner, sideSpacing);
    const base = roundRectRing(hx, hz, corner, steps, sideCounts);
    const keep = keepMask(base.points);
    const pick = (list) => list.filter((_, i) => keep[i]);
    return {
      points: pick(base.points),
      normals: pick(base.normals),
      inset(d) {
        const depth = clamp(d, 0, Math.min(hx, hz));
        const ring = roundRectRing(hx - depth, hz - depth, Math.max(corner - depth, insetCornerFloor), steps, sideCounts);
        return { points: pick(ring.points), normals: pick(ring.normals) };
      },
    };
  }
  const ring = shape === 'pebble' ? pebbleRing(outline, steps) : ellipseRing(hx, hz, steps);
  return {
    points: ring.points,
    normals: ring.normals,
    inset(d) {
      return { points: offsetRing(ring, d), normals: ring.normals };
    },
  };
}

export function rugOutline(p) {
  return {
    shape: p.outlineShape,
    hx: p.hx,
    hz: p.hz,
    corner: p.corner,
    wobble: p.wobble,
    lobes: p.lobes,
    lobePhase: p.lobePhase,
    steps: p.outlineSteps,
    sideSpacing: p.style === 'shag' ? 0.07 : 0,
    insetCornerFloor: p.style === 'braided' ? 0.8 * p.coilPitch : p.style === 'shag' ? 0.1 : 0,
  };
}

export function rugOutlinePoints(p) {
  const outline = rugOutline(p);
  return outlinePoints(outline, outline.steps);
}

export function maxInset(outline) {
  const { shape, hx, hz } = outline;
  if (shape === 'roundRect') return Math.min(hx, hz);
  return (0.9 * hz * hz) / hx;
}

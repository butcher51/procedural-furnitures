import { createRng } from '../../core/rng.js';
import { latheShell, latheShellTris } from '../../core/lathe.js';
import { clamp, lerp } from '../../core/math.js';
import { bodyGeometry, bodyOptions, bodyProfile, FoliageSink, frondTriangles, frondTris, leafTriangles, leafTris, pathPoint, PEARL_TRIS, pearlTriangles, rotation, soilProfile, tubeTriangles, tubeTris } from './leaf.js';
import { normalisedRadius, potFrame, potTris, squarePhase, standTris } from './pot.js';

const RAD = Math.PI / 180;
const m4 = (v) => Math.round(v * 1e4) / 1e4 + 0;
const d1 = (v) => Math.round(v * 10) / 10 + 0;
const v3 = (p) => [m4(p[0]), m4(p[1]), m4(p[2])];

export const FOLIAGE_BUDGET = 5800;
export const REACH_LIMIT = 0.64;
export const MIN_FOLIAGE_Y = 0.015;
const SOIL_SINK = 0.01;
const SOIL_MOUND = 0.012;

const bodyCache = new Map();

function cachedBody(rec) {
  const key = `${rec.shape}|${rec.height}|${rec.radius}|${rec.ribs}`;
  if (!bodyCache.has(key)) {
    if (bodyCache.size > 400) bodyCache.clear();
    bodyCache.set(key, bodyGeometry(rec));
  }
  return bodyCache.get(key);
}

export function soilRecord(p, frame) {
  return { k: 'soil', base: [0, m4(frame.soilY), 0], radius: frame.soilRadius, depth: SOIL_SINK, mound: SOIL_MOUND, sides: p.sides, exponent: p.sectionExponent, phase: squarePhase(p), col: 'dressing' };
}

export function recordTris(rec) {
  switch (rec.k) {
    case 'leaf': return leafTris(rec);
    case 'frond': return frondTris(rec);
    case 'stem': return tubeTris(rec);
    case 'pearl': return PEARL_TRIS;
    case 'body': return latheShellTris(bodyProfile(rec), bodyOptions(rec)).total;
    case 'soil': return latheShellTris(soilProfile(rec), { sides: rec.sides, exponent: rec.exponent, bottom: 'closed' }).outside;
    default: throw new Error(`unknown record ${rec.k}`);
  }
}

function leafOptions(rec) {
  return { ...rec, fold: rec.fold * RAD, curl: rec.curl * RAD, twist: rec.twist * RAD };
}

export function writeRecord(rec, sink, colours) {
  const colourOf = (role) => {
    if (role === 'bottom') return colours[rec.col2 ?? rec.col];
    if (role === 'edge' || role === 'splash') return colours.variegation;
    if (role === 'band') return colours[rec.col2 ?? rec.col];
    return colours[rec.col];
  };
  switch (rec.k) {
    case 'leaf':
      sink.local(leafTriangles(leafOptions(rec)), rotation(rec.yaw * RAD, rec.pitch * RAD, rec.roll * RAD), rec.base, colourOf);
      break;
    case 'frond':
      sink.local(frondTriangles({ ...rec, curl: rec.curl * RAD }), rotation(rec.yaw * RAD, rec.pitch * RAD, 0), rec.base, colourOf);
      break;
    case 'stem':
      sink.local(tubeTriangles(rec), (v) => v, [0, 0, 0], colourOf);
      break;
    case 'pearl':
      sink.local(pearlTriangles(rec.radius), (v) => v, rec.base, colourOf);
      break;
    case 'body': {
      const yaw = rec.yaw * RAD, tilt = rec.tilt * RAD;
      const tilted = rotation(0, -tilt, 0);
      const turn = rotation(yaw, 0, 0);
      sink.geometry(cachedBody(rec), (v) => turn(tilted(v)), rec.base, colours[rec.col]);
      break;
    }
    case 'soil': {
      const shell = latheShell(soilProfile(rec), { sides: rec.sides, exponent: rec.exponent, phase: rec.phase, bottom: 'closed' });
      sink.geometry(shell.outside, (v) => v, rec.base, colours[rec.col]);
      shell.outside.dispose();
      break;
    }
    default:
      throw new Error(`unknown record ${rec.k}`);
  }
}

export function writeFoliage(records, colours) {
  const sink = new FoliageSink();
  for (const rec of records) writeRecord(rec, sink, colours);
  const geometry = sink.build();
  geometry.userData.foliageTris = sink.triangles;
  return geometry;
}

const PROBE_COLOURS = new Proxy({}, { get: () => '#808080' });

function probe(records) {
  const sink = new FoliageSink({ measureOnly: true });
  for (const rec of records) writeRecord(rec, sink, PROBE_COLOURS);
  return sink;
}

function boundsOf(sink) {
  const b = { x0: Infinity, x1: -Infinity, y0: Infinity, y1: -Infinity, z0: Infinity, z1: -Infinity };
  const pos = sink.positions;
  for (let i = 0; i < pos.length; i += 3) {
    b.x0 = Math.min(b.x0, pos[i]); b.x1 = Math.max(b.x1, pos[i]);
    b.y0 = Math.min(b.y0, pos[i + 1]); b.y1 = Math.max(b.y1, pos[i + 1]);
    b.z0 = Math.min(b.z0, pos[i + 2]); b.z1 = Math.max(b.z1, pos[i + 2]);
  }
  return b;
}

export function clearsPot(frame, exponent, x, y, z) {
  if (y >= frame.rimY + 0.01 || y < frame.baseY) return true;
  const q = normalisedRadius(exponent, x, z);
  if (q >= frame.outerExtentAt(y) + 0.008) return true;
  return q <= frame.innerExtentAt(y) && y >= frame.soilY - 0.015;
}

function fitsFrame(frame, exponent, sink) {
  const pos = sink.positions;
  for (let i = 0; i < pos.length; i += 3) {
    const x = pos[i], y = pos[i + 1], z = pos[i + 2];
    if (y < MIN_FOLIAGE_Y || Math.hypot(x, z) > REACH_LIMIT) return false;
    if (!clearsPot(frame, exponent, x, y, z)) return false;
  }
  return true;
}

const dirOf = (yawDeg) => [Math.sin(yawDeg * RAD), Math.cos(yawDeg * RAD)];
const along = (base, yawDeg, dist, y) => {
  const [dx, dz] = dirOf(yawDeg);
  return [base[0] + dx * dist, y, base[2] + dz * dist];
};

function stem(points, r0, r1, sides, segs, col, parent) {
  return { k: 'stem', points: points.map(v3), r0, r1, sides, segs, col, parent };
}

function leaf(o) {
  return {
    k: 'leaf', base: v3(o.base), yaw: d1(o.yaw), pitch: d1(o.pitch), roll: d1(o.roll ?? 0), length: m4(o.length), width: m4(o.width), outline: o.outline, rows: o.rows ?? 4,
    fold: d1(o.fold ?? 0), curl: d1(o.curl ?? 0), twist: d1(o.twist ?? 0), lobes: o.lobes ?? 0, thickness: m4(o.thickness ?? 0), col: o.col, col2: o.col2 ?? 'leaf2',
    edge: o.edge ?? false, bands: o.bands ?? false, splash: o.splash ?? false, splashSeed: o.splashSeed ?? 0, parent: o.parent,
  };
}

function body(o) {
  return { k: 'body', base: v3(o.base), yaw: d1(o.yaw ?? 0), tilt: d1(o.tilt ?? 0), height: m4(o.height), radius: m4(o.radius), ribs: o.ribs ?? 8, shape: o.shape, col: o.col, parent: o.parent };
}

function unit(make, fixed = false) {
  return { make, fixed, scale: 1, lift: 0, records: [], bounds: null, tris: 0 };
}

const LIFTS = [0, 8, 16, 24, 32];
const SCALES = [1, 0.85, 0.72];

function place(ctx, u) {
  for (const scale of SCALES) {
    for (const lift of LIFTS) {
      const records = u.make(scale, lift);
      const sink = probe(records);
      if (fitsFrame(ctx.frame, ctx.p.sectionExponent, sink)) {
        Object.assign(u, { scale, lift, records, bounds: boundsOf(sink), tris: sink.triangles });
        return true;
      }
    }
  }
  return false;
}

function replace(ctx, u, scale) {
  const records = u.make(scale, u.lift);
  const sink = probe(records);
  if (!fitsFrame(ctx.frame, ctx.p.sectionExponent, sink)) return false;
  Object.assign(u, { scale, records, bounds: boundsOf(sink), tris: sink.triangles });
  return true;
}

function monstera(ctx) {
  const { p, frame, soilY } = ctx;
  const units = [];
  const n = Math.round(5 + p.density * 9);
  const half = p.spread / 2;
  if (p.form === 'pole') {
    const u = ctx.draws();
    units.push(unit(() => [body({ shape: 'pole', base: [0, soilY - SOIL_SINK, 0], height: p.plantHeight * lerp([0.55, 0.75], u[0]), radius: lerp([0.03, 0.04], u[1]), col: 'moss', parent: 'soil' })], true));
  }
  for (let i = 0; i < n; i++) {
    const u = ctx.draws();
    units.push(unit((scale, lift) => {
      const yaw = ctx.azimuth(i, u[6]);
      const b = frame.mouthRadius * 0.5 * u[0];
      const base = along([0, 0, 0], yaw, b, soilY - SOIL_SINK);
      const nominal = clamp(0.14 + 0.2 * p.plantHeight, 0.16, 0.45) * p.leafScale * lerp([0.85, 1.15], u[4]);
      const reachMax = Math.max(0.08, Math.min(half, REACH_LIMIT - 0.04) - 0.75 * nominal) * (p.form === 'pole' ? 0.75 : 1);
      const open = p.form === 'open';
      const inner = open && i % 3 === 0;
      const outer = open && !inner;
      const d = reachMax * (outer ? lerp([0.8, 1], u[1]) : inner ? lerp([0.3, 0.6], u[1]) : lerp([0.55, 1], u[1])) * scale;
      const hFrac = outer ? lerp([0.28, 0.55], u[2]) : inner ? lerp([0.65, 1], u[2]) : clamp(lerp([0.5, 1], u[2]) - 0.3 * p.droop * (d / reachMax - 0.5), 0.3, 1);
      const top = soilY + p.plantHeight * hFrac * (p.form === 'pole' ? 0.9 : 1);
      const rise = top - soilY;
      const arch = open ? 0.3 : 0.12;
      const points = [
        base,
        along(base, yaw, Math.min(arch * d, (open ? 0.6 : 0.25) * frame.mouthRadius), Math.max(frame.rimY + 0.05, soilY + 0.4 * rise)),
        along(base, yaw, (open ? 0.75 : 0.6) * d, soilY + rise * (0.95 + 0.1 * (1 - p.droop))),
        along(base, yaw, d, top),
      ];
      const petiole = stem(points, 0.008, 0.005, 4, 6, 'stem', 'soil');
      const length = clamp(0.14 + 0.2 * p.plantHeight, 0.16, 0.45) * p.leafScale * lerp([0.85, 1.15], u[4]) * scale;
      const mature = d > 0.7 * reachMax;
      const blade = leaf({
        base: points[3], yaw, pitch: clamp((outer ? lerp([28, 52], u[3]) : inner ? lerp([35, 60], u[3]) : lerp([-5, 30], u[3]) - 25 * p.droop) + lift, -35, 75), roll: lerp(open ? [-40, 40] : [-15, 15], u[5]), length, width: length * 0.85, outline: 'split', rows: 7,
        fold: 8, curl: lerp([5, 25], p.droop), lobes: mature ? p.lobes : 0, col: mature ? 'leaf' : 'leaf2', col2: 'leaf2', splash: p.variegation === 'splash', splashSeed: p.foliageSeed + i, parent: petiole,
      });
      return [petiole, blade];
    }));
  }
  return units;
}

function trunkPoints(base, tipOffset, yaw, y0, height, bend) {
  const steps = [0, 1 / 3, 2 / 3, 1];
  const bumps = [0, bend, -bend, 0];
  const side = dirOf(yaw + 90);
  return steps.map((t, k) => {
    const [x, , z] = along(base, yaw, tipOffset * t, 0);
    return [x + side[0] * bumps[k], k === 0 ? y0 - SOIL_SINK : y0 + height * t, z + side[1] * bumps[k]];
  });
}

function fiddle(ctx) {
  const { p, frame, soilY } = ctx;
  const units = [];
  const half = p.spread / 2;
  const stems = p.form === 'bush' ? 2 + (ctx.r.next() < 0.5 ? 0 : 1) : 1;
  const trunks = [];
  for (let s = 0; s < stems; s++) {
    const u = ctx.draws();
    const height = p.plantHeight * (p.form === 'standard' ? lerp([0.55, 0.7], u[0]) : lerp([0.82, 0.93], u[0]));
    const yaw = d1(ctx.off + (s * 360) / stems);
    const base = p.form === 'bush' ? along([0, 0, 0], yaw, 0.35 * frame.mouthRadius, 0) : [0, 0, 0];
    const offset = p.form === 'bush' ? lerp([0.04, 0.1], u[1]) : 0;
    units.push(unit(() => {
      const trunk = stem(trunkPoints(base, offset, yaw, soilY, height, 0.012), 0.012, 0.007, 6, 8, 'trunk', 'soil');
      trunks[s] = trunk;
      return [trunk];
    }, true));
  }
  if (p.form === 'standard') {
    const k = 3 + Math.round(p.density * 2);
    const n = Math.round(24 + p.density * 24);
    const per = Math.ceil(n / k);
    const branchLength = 0.5 * Math.max(0.1, Math.min(half, 0.45) - 0.1);
    const branches = [];
    for (let b = 0; b < k; b++) {
      const u = ctx.draws();
      units.push(unit(() => {
        const trunk = trunks[0];
        const t = lerp([0.75, 1], b / k);
        const start = pathPoint(trunk.points, t);
        const yaw = ctx.off + (b * 360) / k + lerp([-15, 15], u[0]);
        const len = branchLength * lerp([0.9, 1.1], u[1]);
        const out = along(start, yaw, len * 0.4, start[1] + len * 0.35);
        const tip = along(start, yaw, len, start[1] + len * lerp([0.5, 1.1], u[2]));
        const branch = stem([start, out, tip], 0.007, 0.004, 4, 3, 'trunk', trunk);
        branches[b] = branch;
        return [branch];
      }, true));
    }
    for (let i = 0; i < n; i++) {
      const u = ctx.draws();
      units.push(unit((scale, lift) => {
        const b = i % k;
        const branch = branches[b];
        const t = 0.25 + 0.75 * ((Math.floor(i / k) + 0.5) / per);
        const base = pathPoint(branch.points, t);
        const length = lerp([0.18, 0.26], u[0]) * p.leafScale * scale;
        const pitch = clamp(lerp([10, 55], u[1]) + (t > 0.8 ? 20 : 0) + lift, -10, 80);
        return [leaf({ base, yaw: ctx.azimuth(i, u[2]), pitch, roll: lerp([-10, 10], u[3]), length, width: length * 0.7, outline: 'fiddle', rows: 4, fold: 12, curl: 8, col: 'leaf', parent: branch })];
      }));
    }
    return units;
  }
  const n = Math.round(12 + p.density * 28);
  const per = Math.ceil(n / stems);
  const tStart = p.form === 'bush' ? 0.15 : 0.3;
  for (let i = 0; i < n; i++) {
    const u = ctx.draws();
    units.push(unit((scale, lift) => {
      const s = i % stems;
      const trunk = trunks[s];
      const t = tStart + (1 - tStart) * ((Math.floor(i / stems) + 0.5) / per);
      const base = pathPoint(trunk.points, t);
      const length = Math.min(clamp(0.16 + 0.1 * p.plantHeight, 0.18, 0.34) * p.leafScale * lerp([0.85, 1.15], u[0]), half * 1.1) * scale;
      return [leaf({ base, yaw: ctx.azimuth(i, u[1]), pitch: lerp([30, 60], u[2]) + lift, roll: lerp([-8, 8], u[3]), length, width: length * 0.7, outline: 'fiddle', rows: 4, fold: 12, curl: 8, col: 'leaf', parent: trunk })];
    }));
  }
  return units;
}

function sword(ctx) {
  const { p, frame, soilY } = ctx;
  const n = Math.round(5 + p.density * 11);
  const clumps = p.form === 'clumps' ? 2 + (ctx.r.next() < 0.5 ? 0 : 1) : 1;
  const centres = Array.from({ length: clumps }, (_, c) => (clumps === 1 ? { x: 0, z: 0, yaw: 0 } : { x: Math.sin((ctx.off + (c * 360) / clumps) * RAD) * 0.3 * frame.mouthRadius, z: Math.cos((ctx.off + (c * 360) / clumps) * RAD) * 0.3 * frame.mouthRadius, yaw: ctx.off + (c * 360) / clumps }));
  const units = [];
  for (let i = 0; i < n; i++) {
    const u = ctx.draws();
    units.push(unit((scale, lift) => {
      const c = centres[i % clumps];
      const ring = ctx.azimuth(i, u[5]);
      const [rx, rz] = dirOf(ring);
      const tilt = lerp([0, 25], u[0]);
      const yaw = clumps === 1 ? ring : c.yaw + lerp([-40, 40], u[1]);
      const factor = i === 0 ? 1 : lerp([0.55, 1], u[2]);
      const length = ((p.plantHeight / Math.cos(tilt * RAD)) * factor) * scale;
      const width = Math.min(lerp([0.05, 0.085], u[3]) * p.leafScale, 0.9 * frame.mouthRadius);
      const base = [c.x + rx * 0.015, soilY - SOIL_SINK, c.z + rz * 0.015];
      return [leaf({
        base, yaw, pitch: 90 - tilt - lift * 0.5, roll: 0, length, width, outline: 'strap', rows: 5, curl: lerp([0, 12], u[4]), twist: lerp([-10, 10], u[6]), thickness: 0.006,
        col: 'leaf', col2: 'leaf2', edge: p.variegation === 'edge', bands: p.variegation === 'bands', parent: 'soil',
      })];
    }));
  }
  return units;
}

function frondRise(pitch, curl) {
  let rise = 0, best = 0;
  for (let k = 1; k <= 12; k++) {
    rise += Math.sin((pitch - curl * ((k - 0.5) / 12)) * RAD) / 12;
    best = Math.max(best, rise);
  }
  return Math.max(best, 0.2);
}

function frondRun(pitch, curl) {
  let run = 0;
  for (let k = 1; k <= 12; k++) run += Math.cos((pitch - curl * ((k - 0.5) / 12)) * RAD) / 12;
  return Math.max(run, 0.05);
}

const frondLength = (height, pitch, curl, reach) => Math.min(height / frondRise(pitch, curl), reach / (frondRun(pitch, curl) + 0.2));

function frond(ctx, base, yaw, pitch, curl, length, pairs, u, parent) {
  const { p } = ctx;
  return {
    k: 'frond', base: v3(base), yaw: d1(yaw), pitch: d1(pitch), length: m4(length), rachisWidth: 0.012, pairs, leafletLength: m4(length * 0.24 * p.leafScale),
    leafletWidth: m4(length * 0.028), curl: d1(curl), droop: m4(lerp([0.45, 1], p.droop)), col: 'leaf', col2: 'leaf2', parent,
  };
}

function palm(ctx) {
  const { p, frame, soilY } = ctx;
  const units = [];
  if (p.form === 'fountain') {
    const n = Math.round(6 + p.density * 8);
    for (let i = 0; i < n; i++) {
      const u = ctx.draws();
      units.push(unit((scale, lift) => {
        const yaw = ctx.azimuth(i, u[2]);
        const pitch = clamp(lerp([68, 85], u[0]) + lift, 30, 88);
        const curl = i % 2 === 1 ? lerp([45, 70], p.droop) : lerp([20, 45], p.droop);
        const crown = p.plantHeight * lerp([0.12, 0.25], u[3]);
        const root = along([0, 0, 0], yaw, 0.06 * frame.mouthRadius, soilY - SOIL_SINK);
        const top = along([0, 0, 0], yaw, 0.15 * frame.mouthRadius, soilY + crown);
        const sheath = stem([root, top], 0.01, 0.008, 4, 2, 'stem', 'soil');
        const length = frondLength((p.plantHeight - crown) * lerp([0.85, 1], u[1]), pitch, curl, REACH_LIMIT - 0.03) * scale;
        return [sheath, frond(ctx, sheath.points[1], yaw, pitch, curl, length, 15, u, sheath)];
      }));
    }
    return units;
  }
  const canes = 3 + Math.round(p.density * 2);
  for (let c = 0; c < canes; c++) {
    const u = ctx.draws();
    const yaw = d1(ctx.off + (c * 360) / canes + lerp([-20, 20], u[3]));
    const spreadR = 0.45 * frame.mouthRadius;
    const base = along([0, 0, 0], yaw, spreadR, 0);
    const caneHeight = p.plantHeight * lerp([0.3, 0.6], u[0]);
    const lean = lerp([0.02, 0.09], u[1]);
    units.push(unit((scale, lift) => {
      const cane = stem(trunkPoints(base, lean, yaw, soilY, caneHeight, 0.008), 0.008, 0.005, 5, 4, 'stem', 'soil');
      const top = cane.points[cane.points.length - 1];
      const count = 3 + Math.round(u[2]);
      const rest = p.plantHeight - caneHeight;
      const records = [cane];
      const reach = REACH_LIMIT - 0.03 - spreadR - lean;
      for (let f = 0; f < count; f++) {
        const fy = yaw + (f * 360) / count + 40 * (u[4] - 0.5);
        const pitch = clamp(lerp([50, 70], u[5]) + lift, 25, 85);
        const curl = lerp([25, 50], p.droop);
        const length = frondLength(rest + 0.05, pitch, curl, reach) * scale;
        records.push(frond(ctx, top, fy, pitch, curl, Math.max(0.2, length), 12, u, cane));
      }
      const mid = pathPoint(cane.points, lerp([0.6, 0.8], u[6]));
      for (const side of [-1, 1]) {
        const pitch = clamp(lerp([40, 60], u[7]) + lift, 25, 85);
        const length = Math.max(0.15, 0.55 * frondLength(rest + 0.1, pitch, 45, reach)) * scale;
        records.push(frond(ctx, mid, yaw + 90 * side, pitch, 45, length, 10, u, cane));
      }
      return records;
    }));
  }
  const basal = 2 + Math.round(p.density);
  for (let b = 0; b < basal; b++) {
    const u = ctx.draws();
    units.push(unit((scale, lift) => {
      const yaw = ctx.azimuth(b, u[0]);
      const base = along([0, 0, 0], yaw, 0.1 * frame.mouthRadius, soilY - SOIL_SINK);
      const pitch = clamp(lerp([55, 72], u[1]) + lift, 30, 88);
      const length = Math.max(0.2, frondLength(p.plantHeight * 0.4, pitch, 40, REACH_LIMIT - 0.05)) * scale;
      return [frond(ctx, base, yaw, pitch, 40, length, 10, u, 'soil')];
    }));
  }
  return units;
}

function axisPoint(rec) {
  const tilt = rec.tilt * RAD, yaw = rec.yaw * RAD;
  return [rec.base[0] + Math.sin(tilt) * Math.sin(yaw) * rec.height, rec.base[1] + Math.cos(tilt) * rec.height, rec.base[2] + Math.sin(tilt) * Math.cos(yaw) * rec.height];
}

const ribsFor = (radius) => clamp(Math.round(5 + radius * 50), 6, 10);

const MIN_COLUMN_RADIUS = 0.02;
const SCREEN_ROW_YAW = 126.6;

function columnBodies(ctx, u) {
  const { p, frame, soilY } = ctx;
  const wanted = Math.round(1 + p.density * 2);
  for (let count = wanted; count >= 1; count--) {
    const fractions = { 1: [1], 2: [1, 0.72], 3: [0.72, 1, 0.55] }[count];
    const heights = fractions.map((f, i) => p.plantHeight * f * lerp([0.92, 1], u[i % u.length]));
    let radii = heights.map((h) => clamp(0.022 + 0.05 * h, 0.03, 0.11));
    const outward = { 1: [0], 2: [-1, 1], 3: [-1, 0, 1] }[count];
    const arrange = (list) => {
      const gap = 1.1 * Math.min(...list);
      let x = -(list.reduce((sum, r) => sum + 2 * r, 0) + gap * (count - 1)) / 2;
      return list.map((radius, i) => {
        const cx = x + radius;
        x += 2 * radius + gap;
        return { cx, cz: (i % 2 === 0 ? -1 : 1) * 0.7 * radius * (count > 1 ? 1 : 0), radius };
      });
    };
    const reach = (list) => Math.max(...arrange(list).map((s) => Math.hypot(s.cx, s.cz) + s.radius));
    const limit = 0.9 * frame.mouthRadius;
    if (reach(radii) > limit) radii = radii.map((r) => r * (limit / reach(radii)));
    if (count > 1 && Math.min(...radii) < MIN_COLUMN_RADIUS) continue;
    return arrange(radii).map((s, i) => ({ ...s, height: heights[i], soilY, outward: outward[i] }));
  }
  return [];
}

const COLUMN_LEAN = [6, 10];

function columnFrame(ctx, slot, lean) {
  const [dx, dz] = dirOf(ctx.rowYaw);
  const run = Math.tan(lean * RAD) * (ctx.frame.rimY - ctx.soilY + 0.02);
  const shifted = slot.cx - slot.outward * run;
  return { dx, dz, lean, base: [dx * shifted + dz * slot.cz, ctx.soilY - SOIL_SINK, dz * shifted - dx * slot.cz] };
}

function distanceToAxis(point, from, to) {
  const d = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const w = [point[0] - from[0], point[1] - from[1], point[2] - from[2]];
  const t = clamp((w[0] * d[0] + w[1] * d[1] + w[2] * d[2]) / (d[0] * d[0] + d[1] * d[1] + d[2] * d[2]), 0, 1);
  return Math.hypot(w[0] - d[0] * t, w[1] - d[1] * t, w[2] - d[2] * t);
}

function slotAxis(ctx, slot, lean) {
  const { dx, dz, base } = columnFrame(ctx, slot, lean);
  const offset = slot.outward * Math.sin(lean * RAD) * slot.height;
  return [base, [base[0] + dx * offset, base[1] + Math.cos(lean * RAD) * slot.height, base[2] + dz * offset]];
}

function armClear(axes, slots, self, path, ra) {
  const margin = Math.max(0.025, ra);
  return slots.every((other, k) => k === self || path.every((point) => distanceToAxis(point, axes[k][0], axes[k][1]) >= ra + other.radius + margin));
}

function armPath(stubBase, end, top) {
  const points = [];
  for (let s = 0; s <= 5; s++) points.push([0, 1, 2].map((k) => stubBase[k] + (end[k] - stubBase[k]) * (s / 5)));
  for (let s = 1; s <= 6; s++) points.push([end[0], end[1] + (top - end[1]) * (s / 6), end[2]]);
  return points;
}

function cactusColumn(ctx) {
  const { p, soilY } = ctx;
  const units = [];
  ctx.rowYaw = SCREEN_ROW_YAW + 70 * ((ctx.off % 180) / 180 - 0.5);
  const slots = columnBodies(ctx, ctx.draws());
  const draws = slots.map(() => ctx.draws());
  const tallest = Math.max(...slots.map((slot) => slot.height));
  const sharedLean = Math.max(2, Math.min(lerp(COLUMN_LEAN, draws[0][7]), Math.atan((0.65 * ctx.frame.mouthRadius) / tallest) / RAD));
  const leans = slots.map((slot) => (slot.outward === 0 ? 0 : sharedLean));
  const axes = slots.map((slot, k) => slotAxis(ctx, slot, leans[k]));
  slots.forEach((slot, i) => {
    const u = draws[i];
    units.push(unit((scale) => {
      const { dx, dz, base } = columnFrame(ctx, slot, leans[i]);
      const lean = slot.outward * leans[i];
      const leanYaw = lean < 0 ? ctx.rowYaw + 180 : ctx.rowYaw;
      const height = slot.height * scale;
      const radius = slot.radius * (0.7 + 0.3 * scale);
      const main = body({ shape: 'column', base, height: height + SOIL_SINK, radius, ribs: ribsFor(radius), col: 'leaf', yaw: leanYaw, tilt: Math.abs(lean), parent: 'soil' });
      const records = [main];
      const arms = slots.length === 1 && slot.height >= 0.45 ? 1 + Math.floor(u[0] * 2) : slot.height >= 0.6 ? Math.floor(u[0] * 3) : 0;
      let yaw = slots.length === 1 ? SCREEN_ROW_YAW + (u[1] < 0.5 ? 0 : 180) + lerp([-50, 50], (u[1] * 2) % 1) : ctx.off + 360 * u[1];
      for (let a = 0; a < arms; a++) {
        const ya = soilY + height * lerp([0.35, 0.7], a === 0 ? u[2] : u[3]);
        const ra = radius * 0.62;
        const along1 = (ya - base[1]) / Math.cos(Math.abs(lean) * RAD);
        const axis = [base[0] + Math.sin(lean * RAD) * along1 * dx, ya, base[2] + Math.sin(lean * RAD) * along1 * dz];
        const stubLen = Math.max(0.6 * radius + lerp([0.1, 0.18], u[4]) * slot.height * scale, 0.6 * radius + 2.2 * ra);
        let chosen = null;
        for (let t = 0; t < 12 && !chosen; t++) {
          const tryYaw = yaw + 30 * t;
          const [armX, armZ] = dirOf(tryYaw);
          const towardNeighbour = armX * dx + armZ * dz;
          if (slots.length > 1 && (slot.outward === 0 ? Math.abs(towardNeighbour) > 0.55 : slot.outward * towardNeighbour < 0.3)) continue;
          const stubBase = along(axis, tryYaw, 0.4 * radius, ya);
          const stub = body({ shape: 'column', base: stubBase, yaw: tryYaw, tilt: 82, height: stubLen, radius: ra, ribs: ribsFor(ra), col: 'leaf', parent: main });
          const end = axisPoint(stub);
          const elbow = Math.min(lerp([0.18, 0.4], u[5]) * slot.height * scale, 0.85 * (soilY + height - end[1]));
          if (elbow < Math.max(0.04, 2 * ra)) continue;
          if (armClear(axes, slots, i, armPath(stubBase, end, end[1] + elbow), ra)) chosen = { stub, end, yaw: tryYaw, elbow };
        }
        if (!chosen) continue;
        records.push(chosen.stub, body({ shape: 'column', base: chosen.end, height: chosen.elbow, radius: ra, ribs: ribsFor(ra), col: 'leaf', parent: chosen.stub }));
        yaw = chosen.yaw + 120 + 100 * u[6 + (a % 2)] * 0.5;
      }
      return records;
    }));
  });
  return units;
}

function clusterSlots(ctx) {
  const { p, frame } = ctx;
  const count = Math.round(3 + p.density * 4);
  const draws = Array.from({ length: count }, () => ctx.draws());
  const bodies = draws.map((u) => ({ radius: Math.max(0.02, lerp([0.17, 0.4], u[0]) * frame.mouthRadius), u })).sort((a, b) => b.radius - a.radius);
  const limit = 0.9 * frame.mouthRadius;
  const placed = [];
  for (const b of bodies) {
    let radius = b.radius;
    let done = false;
    for (let shrink = 0; shrink < 4 && !done; shrink++) {
      for (let t = 0; t < 6 && !done; t++) {
        const angle = (ctx.off + 360 * b.u[1 + (t % 3)] + t * 61) * RAD;
        const dist = Math.max(0, limit - radius) * (placed.length === 0 ? 0 : Math.sqrt(b.u[(t + 3) % 8]));
        const x = Math.sin(angle) * dist, z = Math.cos(angle) * dist;
        if (placed.every((o) => Math.hypot(o.x - x, o.z - z) >= o.radius + radius + 0.005)) {
          placed.push({ x, z, radius, u: b.u });
          done = true;
        }
      }
      radius *= 0.8;
    }
  }
  if (placed.length) {
    const x0 = Math.min(...placed.map((o) => o.x - o.radius)), x1 = Math.max(...placed.map((o) => o.x + o.radius));
    const z0 = Math.min(...placed.map((o) => o.z - o.radius)), z1 = Math.max(...placed.map((o) => o.z + o.radius));
    const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2;
    if (placed.every((o) => Math.hypot(o.x - cx, o.z - cz) + o.radius <= limit)) placed.forEach((o) => { o.x -= cx; o.z -= cz; });
  }
  return placed;
}

function cactusCluster(ctx) {
  const { p, soilY } = ctx;
  const slots = clusterSlots(ctx);
  const flowerSlots = p.hasFlowers ? Math.min(slots.length, 1 + Math.floor(ctx.r.next() * 3)) : 0;
  return slots.map((slot, i) => unit((scale) => {
    const u = slot.u;
    const radius = slot.radius * (0.7 + 0.3 * scale);
    const height = Math.min(Math.max(2 * radius * 1.2, p.plantHeight * lerp([0.55, 1], u[2])), p.plantHeight) * scale + 0.02;
    const shape = height / (2 * radius) < 1.25 ? 'globe' : 'column';
    const main = body({ shape, base: [slot.x, soilY - SOIL_SINK, slot.z], height: height + SOIL_SINK, radius, ribs: ribsFor(radius), col: 'leaf', parent: 'soil' });
    const records = [main];
    if (i < flowerSlots) {
      const top = axisPoint(main);
      const fr = lerp([0.02, 0.032], u[4]);
      records.push(body({ shape: 'flower', base: [top[0], top[1] - 0.004, top[2]], height: 0.03, radius: fr, ribs: 6, col: 'flower', parent: main }));
    }
    return records;
  }));
}

function cactusRosette(ctx) {
  const { p, soilY } = ctx;
  const n = Math.round(10 + p.density * 14);
  const units = [];
  const splayMax = lerp([60, 80], p.droop);
  const reach = Math.max(p.plantHeight, p.spread / 2) * 0.95;
  for (let i = 0; i < n; i++) {
    const u = ctx.draws();
    const t = n === 1 ? 0 : i / (n - 1);
    units.push(unit((scale, lift) => {
      const splay = lerp([8, splayMax], t ** 0.8) + lerp([-4, 4], u[0]);
      const pitch = clamp(90 - splay + lift, 5, 88);
      const raw = reach * lerp([0.72, 1], t);
      const length = Math.min(raw, (p.plantHeight * 1.02) / Math.max(Math.sin(pitch * RAD), 0.4)) * scale;
      const width = length * lerp([0.2, 0.26], u[1]);
      const ring = ctx.azimuth(i, u[2]);
      const [rx, rz] = dirOf(ring);
      return [leaf({
        base: [rx * 0.015, soilY - SOIL_SINK, rz * 0.015], yaw: ring, pitch, length, width, outline: 'lance', rows: 5, curl: splay * 0.15, thickness: width * 0.2, col: 'leaf', col2: 'leaf2',
        edge: p.variegation === 'edge', parent: 'soil',
      })];
    }));
  }
  return units;
}

function cactus(ctx) {
  if (ctx.p.form === 'column') return cactusColumn(ctx);
  if (ctx.p.form === 'cluster') return cactusCluster(ctx);
  return cactusRosette(ctx);
}

function legAzimuths(frame) {
  return frame.lines.map((l) => (Math.atan2(l.top.x, l.top.z) / RAD + 360) % 360);
}

function azimuthGap(a, b) {
  const d = Math.abs(a - b) % 360;
  return Math.min(d, 360 - d);
}

function trailing(ctx) {
  const { p, frame, soilY } = ctx;
  const units = [];
  const n = Math.round(8 + p.density * 12);
  const lowMound = p.standKind === 'none' || p.standKind === 'saucer';
  for (let i = 0; i < n; i++) {
    const u = ctx.draws();
    units.push(unit((scale, lift) => {
      const yaw = ctx.azimuth(i, u[6]);
      const base = along([0, 0, 0], yaw, 0.5 * frame.mouthRadius * u[0], soilY - SOIL_SINK);
      const rise = p.plantHeight * lerp(lowMound ? [0.15, 0.35] : [0.25, 0.55], u[1]);
      const out = lerp([0.02, 0.07], u[2]) * scale;
      const top = along(base, yaw, out, soilY + Math.max(rise, 0.04));
      const mid = along(base, yaw, out * 0.3, soilY + Math.max(rise, 0.04) * 0.55);
      const petiole = stem([base, mid, top], 0.003, 0.002, 4, 2, 'stem', 'soil');
      if (p.vineLeaf === 'pearl') {
        const radius = m4(lerp([0.009, 0.012], u[4]) * Math.max(scale, 0.8));
        const beads = [0.45, 0.65, 0.85, 1].map((t) => ({ k: 'pearl', base: v3(pathPoint(petiole.points, t)), radius, col: 'leaf', parent: petiole }));
        return [petiole, ...beads];
      }
      const length = lerp([0.07, 0.1], u[3]) * p.leafScale * scale;
      return [petiole, leaf({ base: top, yaw, pitch: lerp([10, 35], u[4]) + lift, roll: lerp([-10, 10], u[5]), length, width: length * 0.85, outline: 'heart', rows: 3, fold: 6, curl: 8, col: 'leaf', parent: petiole })];
    }));
  }
  const rimY = frame.rimY;
  const legAz = legAzimuths(frame);
  const strands = p.vineCount;
  for (let i = 0; i < strands; i++) {
    const u = ctx.draws();
    units.push(unit((scale, lift) => {
      let yaw = d1(ctx.off + (i * 360) / strands + lerp([-10, 10], u[0]));
      for (let tries = 0; tries < 12 && legAz.some((a) => azimuthGap(a, yaw) < 25); tries++) yaw = d1(yaw + 8);
      const drop = Math.min(Math.max(0.06, p.vineLength * (i === 0 ? 1 : lerp([0.5, 1], u[1])) * scale), Math.max(0.04, frame.rimY - frame.floorClearance - 0.005));
      const wide = lerp([0.01, 0.03], p.droop);
      const ringMin = frame.ring ? frame.ring.radius + 0.012 : 0;
      const hang = (y, frac) => Math.max(frame.outerExtentAt(y) + 0.02, ringMin) + wide * frac;
      const rimR = frame.outerExtentAt(rimY - 0.001) + 0.02;
      const wallY = rimY - 0.025;
      const pts = [
        along([0, 0, 0], yaw, 0.6 * frame.mouthRadius, soilY - SOIL_SINK),
        along([0, 0, 0], yaw, 0.85 * frame.mouthRadius, rimY + 0.03),
        along([0, 0, 0], yaw, rimR, rimY + 0.012),
        along([0, 0, 0], yaw, hang(wallY, 0), wallY),
        ...[1, 2, 3].map((k) => along([0, 0, 0], yaw, hang(wallY - ((drop - 0.025) * k) / 3, k / 3), wallY - ((drop - 0.025) * k) / 3)),
      ];
      const vine = stem(pts, 0.004, 0.003, 4, clamp(Math.ceil(drop / 0.08) + 2, 5, 12), 'stem', 'soil');
      const records = [vine];
      const lowPot = p.standKind === 'none' || p.standKind === 'saucer';
      const pearls = p.vineLeaf === 'pearl';
      const spacing = pearls ? lerp([0.014, 0.02], u[2]) : lowPot ? lerp([0.025, 0.035], u[2]) : lerp([0.05, 0.09], u[2]);
      const tRim = 3 / (pts.length - 1);
      const count = Math.floor(drop / spacing);
      const size = lerp([0.05, 0.08], u[3]) * p.leafScale * scale * (lowPot ? 0.7 : 0.85);
      for (let k = 0; k < count; k++) {
        const t = tRim + ((1 - tRim) * (k + 0.5)) / count;
        const at = pathPoint(vine.points, t);
        const clear = frame.lines.every((line) => {
          if (at[1] > line.top.y || at[1] < 0) return true;
          const y = at[1];
          const f = (y - line.bottom.y) / (line.top.y - line.bottom.y);
          const lx = line.bottom.x + (line.top.x - line.bottom.x) * f, lz = line.bottom.z + (line.top.z - line.bottom.z) * f;
          return Math.hypot(at[0] - lx, at[2] - lz) >= size / 2 + line.rTop + 0.005;
        });
        if (!clear) break;
        if (pearls) {
          records.push({ k: 'pearl', base: v3(at), radius: m4(lerp([0.009, 0.012], u[4]) * Math.max(scale, 0.8)), col: 'leaf', parent: vine });
        } else {
          records.push(leaf({ base: at, yaw: yaw + lerp([-40, 40], (u[5] + k * 0.37) % 1), pitch: -lerp([30, 70], (u[4] + k * 0.23) % 1) + lift * 0.3, length: size, width: size * 0.85, outline: 'heart', rows: 3, fold: 6, curl: 6, col: 'leaf', parent: vine }));
        }
      }
      return records;
    }));
  }
  return units;
}

const STYLES = { monstera, fiddle, sword, palm, cactus, trailing };

function combined(units, frame) {
  const items = units.filter((u) => u.records.length);
  const bounds = { x0: Infinity, x1: -Infinity, z0: Infinity, z1: -Infinity, y0: Infinity, y1: -Infinity };
  for (const u of items) {
    bounds.x0 = Math.min(bounds.x0, u.bounds.x0); bounds.x1 = Math.max(bounds.x1, u.bounds.x1);
    bounds.z0 = Math.min(bounds.z0, u.bounds.z0); bounds.z1 = Math.max(bounds.z1, u.bounds.z1);
    bounds.y0 = Math.min(bounds.y0, u.bounds.y0); bounds.y1 = Math.max(bounds.y1, u.bounds.y1);
  }
  const e = frame.extent;
  const cx = (Math.max(bounds.x1, e) + Math.min(bounds.x0, -e)) / 2;
  const cz = (Math.max(bounds.z1, e) + Math.min(bounds.z0, -e)) / 2;
  return { bounds, cx, cz };
}

function balance(ctx, units) {
  const limit = 0.7 * ctx.frame.contactRadius;
  for (let pass = 0; pass < 80; pass++) {
    const { cx, cz } = combined(units, ctx.frame);
    if (Math.max(Math.abs(cx), Math.abs(cz)) <= limit) return;
    const axis = Math.abs(cx) >= Math.abs(cz) ? 'x' : 'z';
    const sign = Math.sign(axis === 'x' ? cx : cz);
    const movable = units.filter((u) => !u.fixed && u.records.length);
    if (!movable.length) return;
    const extent = (u) => (sign > 0 ? u.bounds[`${axis}1`] : -u.bounds[`${axis}0`]);
    const heavy = movable.reduce((a, b) => (extent(b) > extent(a) ? b : a));
    heavy.shrinks = (heavy.shrinks ?? 0) + 1;
    if (movable.length === 1) {
      if (heavy.shrinks > 6) return;
      replace(ctx, heavy, heavy.scale * 0.85);
    } else if (heavy.shrinks > 4 || !replace(ctx, heavy, heavy.scale * 0.85)) heavy.records = [];
  }
}

export function layoutFoliage(p) {
  const frame = potFrame(p);
  frame.extent = Math.max(p.potDiameter / 2 * (p.sectionExponent > 2 ? 1 : 1), p.standKind === 'saucer' ? p.saucerDiameter / 2 : 0, p.standKind === 'pedestal' ? p.pedestalRadius : 0, frame.ring ? frame.ring.radius : 0);
  const r = createRng(String(p.foliageSeed));
  const ctx = {
    p, frame, r, soilY: frame.soilY, off: d1(r.next() * 360),
    draws: () => Array.from({ length: 8 }, () => r.next()),
    azimuth: (i, u) => d1(ctx.off + i * 137.5 + (u - 0.5) * 30),
  };
  const soil = soilRecord(p, frame);
  const budget = FOLIAGE_BUDGET - potTris(p) - standTris(p);
  const units = STYLES[p.style](ctx);
  let tris = recordTris(soil);
  const placed = [];
  for (const u of units) {
    if (!place(ctx, u) && !u.fixed) continue;
    if (!u.records.length) {
      u.records = u.make(1, 0);
      const sink = probe(u.records);
      Object.assign(u, { bounds: boundsOf(sink), tris: sink.triangles });
    }
    if (tris + u.tris > budget) break;
    tris += u.tris;
    placed.push(u);
  }
  balance(ctx, placed);
  const records = [soil, ...placed.flatMap((u) => u.records)];
  const soilSink = probe([soil]);
  const bounds = boundsOf(soilSink);
  let total = soilSink.triangles;
  for (const u of placed.filter((unit) => unit.records.length)) {
    total += u.tris;
    bounds.x0 = Math.min(bounds.x0, u.bounds.x0); bounds.x1 = Math.max(bounds.x1, u.bounds.x1);
    bounds.y0 = Math.min(bounds.y0, u.bounds.y0); bounds.y1 = Math.max(bounds.y1, u.bounds.y1);
    bounds.z0 = Math.min(bounds.z0, u.bounds.z0); bounds.z1 = Math.max(bounds.z1, u.bounds.z1);
  }
  const counts = { leaf: 0, frond: 0, stem: 0, body: 0, pearl: 0 };
  for (const rec of records) if (rec.k in counts) counts[rec.k]++;
  return { records, tris: total, bounds, counts, frame };
}

import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { paintVertices } from '../../core/fill.js';
import { extrudeProfile } from '../../core/geometry.js';
import { hexToHsl } from '../../core/palette.js';
import { weightedPick } from '../../core/rng.js';

export const HOOK_DROP = 0.07;
export const HOOK_RADIUS = 0.003;
export const HOOK_OVER = 0.004;
export const FLOOR_MARGIN = 0.03;
export const EDGE_MARGIN = 0.03;
export const PITCH_MARGIN = 0.003;
export const MAX_YAW = 3;
export const ACCENT_INDEX = 5;
const TALL_RAIL = 1.2;
const NARROW_BAY = 0.7;
const LONG_ONLY = 0.9;

export const GARMENT_KINDS = {
  shirt: { width: [0.4, 0.44], length: [0.7, 0.8], thickness: [0.015, 0.025] },
  knit: { width: [0.42, 0.46], length: [0.58, 0.68], thickness: [0.03, 0.045] },
  dress: { width: [0.34, 0.38], hem: [0.5, 0.56], length: [0.95, 1.3], thickness: [0.015, 0.025] },
  coat: { width: [0.46, 0.5], length: [0.95, 1.15], thickness: [0.045, 0.065] },
  trousers: { width: [0.3, 0.36], length: [0.55, 0.65], thickness: [0.025, 0.035] },
};

export const MOOD_KINDS = {
  capsule: { shirt: 0.35, knit: 0.2, dress: 0.15, coat: 0.15, trousers: 0.15 },
  boutique: { shirt: 0.3, knit: 0.15, dress: 0.25, coat: 0.15, trousers: 0.15 },
  lived: { shirt: 0.3, knit: 0.2, dress: 0.15, coat: 0.2, trousers: 0.15 },
};

const r3 = (v) => Math.round(v * 1000) / 1000;
const f3 = (v) => Math.floor(v * 1000 + 1e-6) / 1000;
const rad = THREE.MathUtils.degToRad;
const v2 = (z, y) => new THREE.Vector2(z, y);

export function garmentOutline(kind, w, h) {
  const hw = w / 2;
  if (kind === 'trousers') return [v2(-0.39 * w, 0), v2(0.39 * w, 0), v2(hw, h - 0.012), v2(-hw, h - 0.012)];
  if (kind === 'dress') {
    const waist = 0.19 * Math.min(1, w / 0.5) + 0.02;
    const shoulder = Math.min(0.185, hw);
    return [v2(-hw, 0), v2(hw, 0), v2(waist, 0.55 * h), v2(shoulder, h - 0.1), v2(0.05, h), v2(-0.05, h), v2(-shoulder, h - 0.1), v2(-waist, 0.55 * h)];
  }
  const body = (kind === 'knit' ? 0.92 : 0.88) * hw;
  const neck = kind === 'coat' ? 0.06 : 0.075;
  const points = [v2(-body, 0), v2(body, 0), v2(body, h - 0.2), v2(hw, h - 0.1), v2(neck, h)];
  if (kind === 'coat') points.push(v2(0, h - 0.04));
  points.push(v2(-neck, h), v2(-hw, h - 0.1), v2(-body, h - 0.2));
  return points;
}

function garmentGeometry(kind, w, h, t) {
  const parts = [paintVertices(extrudeProfile(garmentOutline(kind, w, h), t, Math.min(0.003, 0.3 * t), 'side'), '#ffffff')];
  if (kind === 'trousers') {
    const bar = new THREE.BoxGeometry(0.012, 0.012, w + 0.01);
    bar.translate(0, h - 0.006, 0);
    parts.push(paintVertices(bar, '#ffffff'));
  }
  return parts;
}

const trisCache = new Map();

export function garmentTris(kind) {
  if (!trisCache.has(kind)) {
    const spec = GARMENT_KINDS[kind];
    const geometries = garmentGeometry(kind, spec.width[1], spec.length[0], spec.thickness[1]);
    const tris = geometries.reduce((sum, geometry) => sum + geometry.attributes.position.count / 3, 0) + 8;
    geometries.forEach((geometry) => geometry.dispose());
    trisCache.set(kind, tris);
  }
  return trisCache.get(kind);
}

const sine = (record) => Math.sin(rad(Math.abs(record.yaw)));
const reach = (record) => record.w * sine(record);
const pitch = (a, b) => (a.t + b.t) / 2 + (reach(a) + reach(b)) / 2 + PITCH_MARGIN;

export function maxLength(rail) {
  return rail.y - HOOK_DROP - rail.floor - FLOOR_MARGIN;
}

function drawGarment(r, kind, rail, colourCount) {
  const spec = GARMENT_KINDS[kind];
  const range = ([lo, hi]) => r.range(lo, hi);
  const length = range(spec.length);
  const width = range(spec.width);
  const hem = spec.hem ? range(spec.hem) : width;
  const t = range(spec.thickness);
  const colour = r.int(0, colourCount - 1);
  const yaw = r.range(-MAX_YAW, MAX_YAW);
  const limit = rail.depth - 0.03;
  const fit = Math.min(1, limit / Math.max(width, hem));
  return {
    k: 'garment',
    kind,
    x: 0,
    z: 0,
    w: f3(Math.max(width, hem) * fit),
    h: f3(Math.min(length, maxLength(rail))),
    t: f3(t),
    c: colour,
    yaw: r3(yaw),
    hook: HOOK_DROP,
  };
}

function order(records, sortBy, lightness) {
  const indexed = records.map((record, i) => ({ record, i }));
  if (sortBy === 'length') indexed.sort((a, b) => b.record.h - a.record.h || a.i - b.i);
  else if (sortBy === 'colour') indexed.sort((a, b) => lightness[b.record.c] - lightness[a.record.c] || a.i - b.i);
  return indexed.map((entry) => entry.record);
}

export function layoutRail(r, rails, { mood = 'lived', density = 0.7, sortBy = 'none', colours, budget = Infinity, kinds = null }) {
  const lightness = colours.map((hex) => hexToHsl(hex).l);
  const weights = kinds ?? MOOD_KINDS[mood];
  let used = 0;
  return rails.map((rail) => {
    const span = rail.to - rail.from - 2 * EDGE_MARGIN;
    const roomy = maxLength(rail) >= TALL_RAIL;
    const longOnly = roomy && span < NARROW_BAY;
    const fits = Object.fromEntries(Object.entries(weights).filter(([kind, w]) => w > 0 && GARMENT_KINDS[kind].length[0] <= maxLength(rail) && !(longOnly && GARMENT_KINDS[kind].length[0] < LONG_ONLY)).map(([kind, w]) => [kind, roomy && (kind === 'dress' || kind === 'coat') ? w * 3 : w]));
    if (span < 0.05 || Object.keys(fits).length === 0) return [];
    const target = density * span;
    let extent = 0;
    let records = [];
    for (let guard = 0; guard < 120 && extent < target; guard++) {
      const record = drawGarment(r, weightedPick(r, fits), rail, colours.length - 1);
      const added = record.t + reach(record) + PITCH_MARGIN;
      if (records.length && extent + added > span) break;
      if (!records.length && added > span) break;
      if (used + garmentTris(record.kind) > budget) break;
      used += garmentTris(record.kind);
      records.push(record);
      extent += added;
    }
    const accents = Math.min(records.length >> 2, r.int(0, 2));
    for (let i = 0; i < accents; i++) records[r.int(0, records.length - 1)].c = ACCENT_INDEX;
    records = order(records, sortBy, lightness);
    const extra = records.length > 1 ? Math.min(0.06, Math.max(0, span - extent) / (records.length - 1)) : 0;
    const total = extent - PITCH_MARGIN + extra * (records.length - 1);
    let cursor = rail.from + EDGE_MARGIN + Math.max(0, (span - total) / 2);
    return records.map((record, i) => {
      if (i === 0) cursor += (record.t + reach(record)) / 2;
      else cursor += pitch(records[i - 1], record) + extra;
      return { ...record, x: r3(cursor) };
    });
  });
}

export function recordTris(records) {
  return records.reduce((sum, record) => sum + garmentTris(record.kind), 0);
}

export function kindsSummary(records) {
  const counts = {};
  for (const record of records.flat()) counts[record.kind] = (counts[record.kind] ?? 0) + 1;
  return counts;
}

export function buildGarments(records, rail, { garments, hanger }, mat) {
  const geometries = [];
  const ranges = [];
  let start = 0;
  for (const record of records) {
    const hemY = rail.y - record.hook - record.h;
    const turn = new THREE.Matrix4().makeRotationY(rad(record.yaw)).setPosition(record.x, hemY, rail.z + record.z);
    const pieces = garmentGeometry(record.kind, record.w, record.h, record.t).map((geometry) => paintVertices(geometry, garments[record.c]));
    const hookLength = record.hook + rail.radius + HOOK_OVER;
    const hook = new THREE.CylinderGeometry(HOOK_RADIUS, HOOK_RADIUS, hookLength, 4, 1, true);
    hook.translate(0, record.h + hookLength / 2, 0);
    pieces.push(paintVertices(hook, hanger));
    let count = 0;
    for (const piece of pieces) {
      piece.deleteAttribute('uv');
      piece.applyMatrix4(turn);
      count += piece.attributes.position.count;
      geometries.push(piece);
    }
    ranges.push({ k: 'garment', kind: record.kind, start, count });
    start += count;
  }
  const mesh = new THREE.Mesh(mergeGeometries(geometries), mat);
  geometries.forEach((geometry) => geometry.dispose());
  mesh.name = 'garments';
  mesh.userData.rail = rail.id;
  mesh.userData.garments = ranges;
  return mesh;
}

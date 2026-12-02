import * as THREE from 'three';
import { pileNoise } from './hash.js';

const COS45 = Math.SQRT1_2;
const MIN_CROSS_SQUARED = 1e-14;
const FOCUS_FADE = 0.9;
const SPREAD_FULL = 0.7;
const SPREAD_NONE = 0.25;
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];

function createSink() {
  const buckets = new Map();
  const emit = (id, a, b, c, hint) => {
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const vx = c[0] - a[0];
    const vy = c[1] - a[1];
    const vz = c[2] - a[2];
    const cx = uy * vz - uz * vy;
    const cy = uz * vx - ux * vz;
    const cz = ux * vy - uy * vx;
    if (cx * cx + cy * cy + cz * cz < MIN_CROSS_SQUARED) return;
    if (!buckets.has(id)) buckets.set(id, []);
    const list = buckets.get(id);
    const flip = cx * hint[0] + cy * hint[1] + cz * hint[2] < 0;
    list.push(...a, ...(flip ? c : b), ...(flip ? b : c));
  };
  const geometries = () => {
    const out = {};
    for (const [id, list] of buckets) {
      const geometry = new THREE.BufferGeometry();
      geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(list), 3));
      geometry.computeVertexNormals();
      out[id] = geometry;
    }
    return out;
  };
  return { emit, geometries };
}

export function ringSlab({ outline, thickness, edgeRadius, zones, cap, profile = null, rimId = null }) {
  const count = outline.points.length;
  const sink = createSink();
  const normalAt = (i) => outline.normals[i];
  const heightAt = (zone, d) => thickness + zone.lift + (profile ? profile(d) : 0);
  const ringCache = new Map();
  const planAt = (d) => {
    if (!ringCache.has(d)) ringCache.set(d, d === 0 ? outline.points : outline.inset(d).points);
    return ringCache.get(d);
  };
  const ringAt = (d, y, jitter = null) => planAt(d).map(([x, z], i) => [x, y + (jitter ? jitter(x, z, i) : 0), z]);
  const gap = (ring, i) => Math.hypot(ring[(i + 1) % count][0] - ring[i][0], ring[(i + 1) % count][1] - ring[i][1]);
  const spreadAt = (d, i) => {
    const base = gap(outline.points, i);
    if (base < 1e-9) return 1;
    const ratio = Math.min(gap(planAt(d), i), gap(planAt(d), (i + count - 1) % count)) / base;
    const t = Math.max(0, Math.min(1, (ratio - SPREAD_NONE) / (SPREAD_FULL - SPREAD_NONE)));
    return t * t * (3 - 2 * t);
  };

  const first = zones[0];
  const topAtRim = heightAt(first, edgeRadius);
  const er = Math.min(edgeRadius, 0.95 * first.to, 0.9 * topAtRim);
  const firstId = rimId ?? first.id;

  const strip = (id, a, b, hintAt) => {
    for (let i = 0; i < count; i++) {
      const j = (i + 1) % count;
      const hint = hintAt(i);
      sink.emit(id, a[i], a[j], b[j], hint);
      sink.emit(id, a[i], b[j], b[i], hint);
    }
  };
  const fan = (id, ring, centreY, hint) => {
    const centre = [0, centreY, 0];
    for (let i = 0; i < count; i++) sink.emit(id, centre, ring[i], ring[(i + 1) % count], hint);
  };
  const horizontal = (i) => [normalAt(i)[0], 0, normalAt(i)[1]];
  const sloped = (i) => [normalAt(i)[0] * 0.7, 0.7, normalAt(i)[1] * 0.7];
  const inward = (i) => [-normalAt(i)[0], 0, -normalAt(i)[1]];
  const up = () => UP;

  const segments = zones.map((zone, k) => {
    const from = k === 0 ? er : zones[k - 1].to;
    const distances = [from];
    if (zone.mid) distances.push((from + zone.to) / 2);
    if (zone.jitter) {
      const ramp = zone.jitter.ramp ?? 0;
      if (ramp > 0 && from + ramp < zone.to - 0.5 * zone.jitter.step) distances.push(from + ramp);
      for (let d = from + ramp + zone.jitter.step; d < zone.to - 0.5 * zone.jitter.step; d += zone.jitter.step) distances.push(d);
    }
    distances.push(zone.to);
    const stations = distances.map((d, index) => {
      const fade = zone.jitter ? 1 - FOCUS_FADE * ((d - from) / (zone.to - from)) ** 2 : 1;
      const jitter = zone.jitter && index > 0 && index < distances.length - 1 ? (x, z, i) => fade * spreadAt(d, i) * zone.jitter.amp * Math.max(-0.5, Math.min(0.5, (pileNoise(zone.jitter.seed, x, z) - 0.5) * 2)) : null;
      return { d, y: heightAt(zone, d), verts: ringAt(d, heightAt(zone, d), jitter) };
    });
    return { zone, stations };
  });

  const bottom = ringAt(0, 0);
  fan(firstId, bottom, 0, DOWN);
  const topRing = segments[0].stations[0].verts;
  const topY = segments[0].stations[0].y;
  const wallTop = ringAt(0, topY - er);
  const bevelMid = ringAt(er * (1 - COS45), topY - er + er * COS45);
  strip(firstId, bottom, wallTop, horizontal);
  strip(firstId, wallTop, bevelMid, sloped);
  strip(firstId, bevelMid, topRing, sloped);

  const averageY = (ring) => ring.reduce((sum, v) => sum + v[1], 0) / ring.length;
  const stepWall = (outerId, innerId, outerRing, innerRing) => {
    if (averageY(outerRing) > averageY(innerRing)) strip(outerId, outerRing, innerRing, inward);
    else strip(innerId, outerRing, innerRing, horizontal);
  };

  segments.forEach(({ zone, stations }, k) => {
    for (let s = 0; s + 1 < stations.length; s++) strip(zone.id, stations[s].verts, stations[s + 1].verts, up);
    const last = stations[stations.length - 1];
    if (k + 1 < segments.length) stepWall(zone.id, segments[k + 1].zone.id, last.verts, segments[k + 1].stations[0].verts);
  });

  const lastSegment = segments[segments.length - 1];
  const lastStation = lastSegment.stations[lastSegment.stations.length - 1];
  const capLift = cap.lift ?? 0;
  const capRing = lastSegment.zone.lift === capLift ? lastStation.verts : ringAt(lastStation.d, thickness + capLift + (profile ? profile(lastStation.d) : 0));
  stepWall(lastSegment.zone.id, cap.id, lastStation.verts, capRing);
  fan(cap.id, capRing, averageY(capRing), UP);

  return sink.geometries();
}

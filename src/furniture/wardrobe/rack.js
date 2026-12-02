import * as THREE from 'three';
import { beam, puffy, roundedDiscGeometry, strut, tube } from '../../core/geometry.js';
import { buildFeet, turnedPost } from '../../core/supports.js';

export const RACK_SHELF_CLEAR = 0.34;
export const RACK_FLOOR_CLEAR = 0.06;
export const TOP_SHELF_RAISE = 0.27;
export const POST_FINIAL = 0.05;
export const POST_EXTRA = 0.05;

const FOOT_INSET = 0.04;
const FOOT_RADIUS = 0.014;
const CASTER_RADIUS = 0.025;
const CASTER_WIDTH = 0.018;
const FRAME_BEAM_THICKNESS = 0.025;
const AFRAME_RAIL_RADIUS = 0.0175;
const TURNED_RAIL_RADIUS = 0.0125;
const PLANK_THICKNESS = 0.03;
const SHELF_THICKNESS = 0.018;
const SLAT_WIDTH = 0.055;
const SLAT_THICKNESS = 0.014;
const SLAT_PITCH = 0.07;
const CLEAT_THICKNESS = 0.02;

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

export function railRadius(p) {
  if (p.rackFrame === 'aframe') return AFRAME_RAIL_RADIUS;
  if (p.rackFrame === 'posts') return TURNED_RAIL_RADIUS;
  return p.rackTube / 2;
}

export function railY(p) {
  return p.height - railRadius(p);
}

export function innerHalfWidth(p) {
  return p.width / 2 - p.rackTube;
}

export function rackRail(p) {
  const half = innerHalfWidth(p);
  return {
    id: 'rack',
    x0: -half,
    x1: half,
    y: railY(p),
    z: 0,
    radius: railRadius(p),
    depth: p.depth,
    floor: p.rackShelf ? p.rackShelfHeight + RACK_SHELF_CLEAR : RACK_FLOOR_CLEAR,
    from: -half,
    to: half,
  };
}

function aframeGeometry(p) {
  const bw = p.rackTube;
  const zFoot = p.depth / 2 - 0.015;
  const apexY = p.height - railRadius(p) - 0.015;
  const sin = zFoot / Math.hypot(zFoot, apexY);
  const footY = (FRAME_BEAM_THICKNESS / 2) * sin;
  const legZ = (y) => zFoot * (1 - (y - footY) / (apexY - footY));
  return { bw, zFoot, apexY, footY, legZ };
}

export function rackShelf(p) {
  if (!p.rackShelf) return null;
  const top = p.rackShelfHeight;
  if (p.rackFrame === 'utube') {
    const zf = p.depth / 2 - FOOT_INSET;
    const half = p.width / 2 - 0.75 * p.rackTube;
    return { x0: -half, x1: half, zHalf: zf - p.rackTube / 2 - 0.01, top };
  }
  if (p.rackFrame === 'aframe') {
    const a = aframeGeometry(p);
    const half = p.width / 2 - a.bw;
    return { x0: -half, x1: half, zHalf: a.legZ(top) - 0.03, top };
  }
  if (p.rackFrame === 'pipe') {
    if (p.rackFoot === 'plank') return { x0: -p.width / 2 - 0.03, x1: p.width / 2 + 0.03, zHalf: p.depth / 2 - 0.01, top };
    const half = p.width / 2 - p.rackTube;
    return { x0: -half, x1: half, zHalf: p.depth / 2 - 0.06, top };
  }
  const half = p.width / 2 - p.rackTube;
  return { x0: -half, x1: half, zHalf: p.depth / 2 - 0.05, top };
}

function board(x0, x1, zHalf, top, thickness, mat) {
  const mesh = puffy(x1 - x0, thickness, 2 * zHalf, 0.004, mat, 2);
  mesh.position.set((x0 + x1) / 2, top - thickness / 2, 0);
  return mesh;
}

function cornerArc(centre, radius, from, to, steps, x) {
  return Array.from({ length: steps + 1 }, (_, k) => {
    const a = from + ((to - from) * k) / steps;
    return v3(x, centre.y + radius * Math.sin(a), centre.z + radius * Math.cos(a));
  });
}

function buildUTube(p, mats) {
  const parts = [];
  const r = p.rackTube / 2;
  const zf = p.depth / 2 - FOOT_INSET;
  const casters = p.rackFoot === 'casters';
  const barY = casters ? 2 * CASTER_RADIUS + FOOT_RADIUS : FOOT_RADIUS;
  const topY = p.height - r;
  const bend = Math.min(0.07, zf * 0.5);
  const xEnd = p.width / 2 - r;
  for (const sx of [-1, 1]) {
    const x = sx * xEnd;
    const path = [
      v3(x, barY, -zf),
      ...cornerArc({ y: topY - bend, z: -zf + bend }, bend, Math.PI, Math.PI / 2, 3, x),
      ...cornerArc({ y: topY - bend, z: zf - bend }, bend, Math.PI / 2, 0, 3, x),
      v3(x, barY, zf),
    ];
    parts.push(tube(path, r, 6, mats.frame, false, 18));
    parts.push(strut(v3(x, barY, -p.depth / 2 + FOOT_RADIUS), v3(x, barY, p.depth / 2 - FOOT_RADIUS), FOOT_RADIUS, FOOT_RADIUS, 6, mats.frame));
    if (casters) {
      for (const sz of [-1, 1]) {
        const caster = new THREE.Mesh(roundedDiscGeometry(CASTER_RADIUS, CASTER_WIDTH, 0.005, 8), mats.frame);
        caster.rotation.z = Math.PI / 2;
        caster.position.set(x, CASTER_RADIUS, sz * (p.depth / 2 - 0.03));
        parts.push(caster);
      }
    }
  }
  parts.push(strut(v3(-xEnd, topY, 0), v3(xEnd, topY, 0), r, r, 8, mats.rail));
  const shelf = rackShelf(p);
  if (shelf) parts.push(board(shelf.x0, shelf.x1, shelf.zHalf + p.rackTube / 2 + 0.01, shelf.top, SHELF_THICKNESS, mats.shelf));
  return parts;
}

function buildAFrame(p, mats) {
  const parts = [];
  const a = aframeGeometry(p);
  const rr = railRadius(p);
  const xEnd = p.width / 2 - a.bw / 2;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      parts.push(beam(v3(sx * xEnd, a.footY, sz * a.zFoot), v3(sx * xEnd, a.apexY, 0), a.bw, FRAME_BEAM_THICKNESS, 0.004, mats.frame));
    }
  }
  parts.push(strut(v3(-xEnd, p.height - rr, 0), v3(xEnd, p.height - rr, 0), rr, rr, 8, mats.rail));
  const shelf = rackShelf(p);
  if (shelf) {
    const zc = a.legZ(shelf.top - SLAT_THICKNESS - CLEAT_THICKNESS / 2);
    const cleatY = shelf.top - SLAT_THICKNESS - CLEAT_THICKNESS / 2;
    for (const sz of [-1, 1]) parts.push(beam(v3(-xEnd, cleatY, sz * zc), v3(xEnd, cleatY, sz * zc), 0.03, CLEAT_THICKNESS, 0.003, mats.shelf));
    const span = 2 * (p.width / 2 - a.bw);
    const count = Math.max(2, Math.floor(span / SLAT_PITCH));
    const pitch = span / count;
    for (let i = 0; i < count; i++) {
      const x = -span / 2 + pitch * (i + 0.5);
      parts.push(beam(v3(x, shelf.top - SLAT_THICKNESS / 2, -zc - 0.015), v3(x, shelf.top - SLAT_THICKNESS / 2, zc + 0.015), SLAT_WIDTH, SLAT_THICKNESS, 0.003, mats.shelf));
    }
  }
  return parts;
}

function buildPipe(p, mats) {
  const parts = [];
  const r = p.rackTube / 2;
  const zf = p.depth / 2 - 0.05;
  const xEnd = p.width / 2 - r;
  const plank = p.rackFoot === 'plank';
  const baseTop = plank ? p.rackShelfHeight : 0.01;
  const topY = p.height - r;
  const upTop = p.rackTopShelf ? p.height + TOP_SHELF_RAISE : topY;
  if (plank) {
    parts.push(board(-p.width / 2 - 0.03, p.width / 2 + 0.03, p.depth / 2 - 0.01, p.rackShelfHeight, PLANK_THICKNESS, mats.shelf));
    const anchors = [-1, 1].flatMap((sx) => [-1, 1].map((sz) => [sx * (p.width / 2 + 0.005), sz * (p.depth / 2 - 0.035)]));
    parts.push(...buildFeet(anchors, { kind: 'block', height: p.rackShelfHeight - PLANK_THICKNESS, radius: 0.02 }, mats.shelf));
  } else {
    const shelf = rackShelf(p);
    if (shelf) parts.push(board(shelf.x0, shelf.x1, shelf.zHalf, shelf.top, SHELF_THICKNESS, mats.shelf));
  }
  for (const sx of [-1, 1]) {
    const x = sx * xEnd;
    for (const sz of [-1, 1]) {
      parts.push(strut(v3(x, baseTop - 0.002, sz * zf), v3(x, upTop, sz * zf), r, r, 8, mats.frame));
      parts.push(strut(v3(x, topY - 0.035, sz * zf), v3(x, topY + 0.035, sz * zf), r * 1.4, r * 1.4, 8, mats.frame));
      if (!plank) {
        const flange = new THREE.Mesh(roundedDiscGeometry(0.045, 0.01, 0.003, 8), mats.frame);
        flange.position.set(x, 0.005, sz * zf);
        parts.push(flange);
      }
    }
    parts.push(strut(v3(x, topY, -zf), v3(x, topY, zf), r, r, 8, mats.frame));
    parts.push(strut(v3(x - 0.03, topY, 0), v3(x + 0.03, topY, 0), r * 1.4, r * 1.4, 8, mats.frame));
  }
  parts.push(strut(v3(-xEnd, topY, 0), v3(xEnd, topY, 0), r, r, 8, mats.rail));
  if (p.rackTopShelf) parts.push(board(-p.width / 2 - 0.02, p.width / 2 + 0.02, p.depth / 2 - 0.02, p.height + TOP_SHELF_RAISE + 0.025, 0.03, mats.shelf));
  return parts;
}

function buildPosts(p, mats) {
  const parts = [];
  const t = p.rackTube;
  const xEnd = p.width / 2 - t / 2;
  const rr = railRadius(p);
  for (const sx of [-1, 1]) {
    const post = turnedPost({ height: p.height + POST_EXTRA, thickness: t, blocks: [[0, 0.08]], finial: POST_FINIAL }, mats.frame);
    post.position.x = sx * xEnd;
    parts.push(post);
    parts.push(beam(v3(sx * xEnd, 0.02, -p.depth / 2), v3(sx * xEnd, 0.02, p.depth / 2), 0.04, 0.04, 0.006, mats.frame));
    parts.push(beam(v3(sx * xEnd - 0.22, 0.02, 0), v3(sx * xEnd + 0.22, 0.02, 0), 0.04, 0.04, 0.006, mats.frame));
  }
  parts.push(strut(v3(-xEnd, p.height - rr, 0), v3(xEnd, p.height - rr, 0), rr, rr, 8, mats.rail));
  const shelf = rackShelf(p);
  if (shelf) parts.push(board(shelf.x0, shelf.x1, shelf.zHalf, shelf.top, SHELF_THICKNESS, mats.shelf));
  return parts;
}

const FRAMES = { utube: buildUTube, aframe: buildAFrame, pipe: buildPipe, posts: buildPosts };

export function buildRackFrame(p, mats) {
  return FRAMES[p.rackFrame](p, mats);
}

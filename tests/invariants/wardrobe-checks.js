import * as THREE from 'three';
import { planHandles } from '../../src/core/fronts.js';
import { rails, slidingLayout, wardrobeLayout } from '../../src/furniture/wardrobe/layout.js';

const E = 1e-6;
const THICKNESS_LIMIT = 0.024;
const OVERLAP_LIMIT = 0.06;
const HAND_RANGE = [0.9, 1.2];
const HOOK_OVER = 0.012;

const layoutOf = (params) => (params.style === 'sliding' ? slidingLayout(params) : wardrobeLayout(params));

export function wardrobeFrontsInField({ params }) {
  if (!params.hasFronts) return [];
  const { layout, field } = layoutOf(params);
  const failures = [];
  layout.fronts.forEach((a, i) => {
    if (a.x0 < field.x0 - E || a.x1 > field.x1 + E || a.y0 < field.y0 - E || a.y1 > field.y1 + E) failures.push(`frontsInField: front ${i} outside the face field`);
    for (let j = i + 1; j < layout.fronts.length; j++) {
      const b = layout.fronts[j];
      const sameTrack = a.track === undefined || a.track === b.track;
      if (sameTrack && a.x0 < b.x1 - E && b.x0 < a.x1 - E && a.y0 < b.y1 - E && b.y0 < a.y1 - E) failures.push(`frontsInField: fronts ${i} and ${j} overlap`);
    }
  });
  return failures;
}

export function wardrobeHandlesOnFronts({ params }) {
  if (!params.hasFronts || params.look === 'shoji') return [];
  const { layout, hw } = layoutOf(params);
  const failures = [];
  for (const slot of planHandles(layout, hw)) {
    if (slot.kind === 'groove' || slot.kind === 'cutout') continue;
    const front = layout.fronts[slot.front];
    const horizontal = slot.axis === 'x';
    const halfX = (horizontal ? slot.length : slot.size) / 2;
    const halfY = (horizontal ? slot.size : slot.length) / 2;
    if (slot.x - halfX < front.x0 - E || slot.x + halfX > front.x1 + E || slot.y - halfY < front.y0 - E || slot.y + halfY > front.y1 + E) {
      failures.push(`handlesOnFronts: ${slot.kind} on front ${slot.front} hangs over its edge`);
    }
  }
  return failures;
}

export function wardrobeHandleHeight({ params }) {
  if (!params.hasFronts || params.doorHandle === 'none') return [];
  const { layout, hw } = layoutOf(params);
  const failures = [];
  for (const slot of planHandles(layout, hw)) {
    const front = layout.fronts[slot.front];
    if (slot.kind === 'groove' || front.kind !== 'door' || front.y0 > params.handleY || front.y1 < params.handleY) continue;
    if (params.look === 'shoji') continue;
    if (slot.y < HAND_RANGE[0] - E || slot.y > HAND_RANGE[1] + E) failures.push(`handleHeight: ${slot.kind} centre ${slot.y.toFixed(3)} m outside ${HAND_RANGE}`);
  }
  return failures;
}

export function wardrobeSlidersDisjoint({ params }) {
  if (params.style !== 'sliding') return [];
  const { layout } = slidingLayout(params);
  const failures = [];
  layout.fronts.forEach((a, i) => {
    if (a.z1 - a.z0 > THICKNESS_LIMIT + E) failures.push(`slidersDisjoint: panel ${i} is ${(a.z1 - a.z0).toFixed(4)} m thick`);
    for (let j = i + 1; j < layout.fronts.length; j++) {
      const b = layout.fronts[j];
      if (a.track === b.track && a.x0 < b.x1 - E && b.x0 < a.x1 - E) failures.push(`slidersDisjoint: panels ${i} and ${j} share a track and overlap`);
    }
  });
  if (layout.stats.overlap > OVERLAP_LIMIT + E) failures.push(`slidersDisjoint: overlap ${layout.stats.overlap}`);
  return failures;
}

function garmentRanges(partMeshes) {
  return partMeshes.filter((mesh) => mesh.name === 'garments');
}

function* rangeVertices(mesh, range) {
  const position = mesh.geometry.attributes.position;
  const v = new THREE.Vector3();
  for (let i = range.start; i < range.start + range.count; i++) yield v.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld).clone();
}

export function wardrobeGarmentHung({ params, partMeshes }) {
  const failures = [];
  const byId = new Map(rails(params).map((rail) => [rail.id, rail]));
  for (const mesh of garmentRanges(partMeshes)) {
    const rail = byId.get(mesh.userData.rail);
    if (!rail) {
      failures.push(`garmentHung: garments on unknown rail ${mesh.userData.rail}`);
      continue;
    }
    for (const range of mesh.userData.garments) {
      let top = null;
      for (const v of rangeVertices(mesh, range)) if (!top || v.y > top.y) top = v;
      const dz = Math.abs(top.z - rail.z);
      const hung = top.y >= rail.y - E && top.y <= rail.y + rail.radius + HOOK_OVER && dz <= rail.radius && top.x >= rail.x0 - E && top.x <= rail.x1 + E;
      if (!hung) failures.push(`garmentHung: ${range.kind} hook top (${top.x.toFixed(3)}, ${top.y.toFixed(3)}, ${top.z.toFixed(3)}) misses rail ${rail.id}`);
    }
  }
  return failures;
}

export function wardrobeGarmentInside({ params, partMeshes }) {
  const failures = [];
  const byId = new Map(rails(params).map((rail) => [rail.id, rail]));
  for (const mesh of garmentRanges(partMeshes)) {
    const rail = byId.get(mesh.userData.rail);
    if (!rail) continue;
    const box = new THREE.Box3(
      new THREE.Vector3(rail.from - E, rail.floor - E, rail.z - rail.depth / 2 - E),
      new THREE.Vector3(rail.to + E, rail.y + rail.radius + HOOK_OVER, rail.z + rail.depth / 2 + E),
    );
    for (const range of mesh.userData.garments) {
      for (const v of rangeVertices(mesh, range)) {
        if (!box.containsPoint(v)) {
          failures.push(`garmentInside: ${range.kind} vertex (${v.x.toFixed(3)}, ${v.y.toFixed(3)}, ${v.z.toFixed(3)}) outside rail ${rail.id}`);
          break;
        }
      }
    }
  }
  return failures;
}

export function wardrobeBaseUnderTop({ params, mergedMeshes }) {
  if (params.style === 'rack') return [];
  const hx = params.width / 2 + Math.max(params.topOverhang, params.crownProjection) + 0.002;
  const underside = params.height - Math.max(params.topThickness, params.crownHeight) - 0.002;
  const backZ = -params.depth / 2 - 0.002;
  const frontZ = params.depth / 2 + Math.max(params.topOverhang, params.crownProjection, 0.04) + 0.002;
  const v = new THREE.Vector3();
  for (const mesh of mergedMeshes) {
    const position = mesh.geometry.attributes.position;
    mesh.updateMatrixWorld(true);
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld);
      if (v.y < underside && (Math.abs(v.x) > hx || v.z < backZ || v.z > frontZ)) {
        return [`baseUnderTop: vertex (${v.x.toFixed(3)}, ${v.y.toFixed(3)}, ${v.z.toFixed(3)}) outside the top plan`];
      }
    }
  }
  return [];
}

export function wardrobeRailsHaveClothes({ params }) {
  const list = rails(params);
  const failures = [];
  if (params.style === 'hinged' || params.style === 'armoire') {
    const open = wardrobeLayout(params).layout.open.length;
    if (list.length !== open) failures.push(`railsHaveClothes: ${open} open bays but ${list.length} rails`);
  }
  if (params.interiorVisible && params.garmentCount < 1) failures.push('railsHaveClothes: visible interior without garments');
  return failures;
}

export const WARDROBE_CHECKS = [
  wardrobeFrontsInField,
  wardrobeHandlesOnFronts,
  wardrobeHandleHeight,
  wardrobeSlidersDisjoint,
  wardrobeGarmentHung,
  wardrobeGarmentInside,
  wardrobeBaseUnderTop,
  wardrobeRailsHaveClothes,
];

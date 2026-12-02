import * as THREE from 'three';
import { endPanelShape, extrudeProfile, puffy } from './geometry.js';
import { grainAlong } from './patterns.js';
import { buildApron, buildFeet, buildLegs, legLines, rowAnchors } from './supports.js';

export const CASE_BASE_KINDS = ['legs', 'frameLegs', 'plinth', 'skirt', 'bun', 'panelEnds'];

const SKIRT_THICKNESS = 0.02;
const APRON_THICKNESS = 0.02;
const FOOT_SINK = 0.002;

function sidePanel(shape, thickness, x, mat) {
  const mesh = new THREE.Mesh(extrudeProfile(shape, thickness, Math.min(0.003, thickness * 0.3), 'side'), mat);
  mesh.position.x = x;
  return grainAlong(mesh, 'z');
}

function frontPanel(shape, thickness, z, mat) {
  const mesh = new THREE.Mesh(extrudeProfile(shape, thickness, Math.min(0.003, thickness * 0.3), 'front'), mat);
  mesh.position.z = z;
  return grainAlong(mesh, 'x');
}

function legObject(legs) {
  return { legCount: legs.count, legThickness: legs.thickness, legSides: legs.sides, legTaper: legs.taper, legSplay: legs.splay };
}

function legged(o, mat, withApron) {
  const anchors = rowAnchors(o.width, o.depth, o.legs.count / 2, o.legs.insetX, o.legs.insetZ);
  const leg = legObject(o.legs);
  const fp = { width: o.width, depth: o.depth, top: o.legHeight, anchors };
  const parts = [buildLegs(leg, { frame: mat }, fp)];
  if (withApron) {
    const setback = -Math.max(0, o.legs.thickness / 2 - 0.012);
    parts.push(buildApron(legLines(leg, fp), { top: o.legHeight, height: o.apronHeight, thickness: APRON_THICKNESS, setback }, mat));
  }
  return parts;
}

function plinth(o, mat) {
  const front = o.frontZ - o.plinthInset;
  const depth = front + o.depth / 2;
  const height = o.legHeight + FOOT_SINK;
  const mesh = puffy(o.width - 2 * o.plinthInset, height, depth, 0.006, mat, 2);
  mesh.position.set(0, height / 2, (front - o.depth / 2) / 2);
  return [grainAlong(mesh, 'x')];
}

function skirt(o, mat) {
  const t = SKIRT_THICKNESS;
  const length = o.frontZ + o.depth / 2;
  const cut = { cut: o.skirtCut, cutHeight: o.skirtCutHeight };
  const front = frontPanel(endPanelShape(o.width, o.legHeight, { ...cut, cutWidth: o.width - 2 * o.skirtFoot }), t, o.frontZ - t / 2, mat);
  const sides = [-1, 1].map((s) => {
    const shape = endPanelShape(length, o.legHeight, { ...cut, cutWidth: length - 2 * o.skirtFoot });
    const panel = sidePanel(shape, t, s * (o.width / 2 - t / 2), mat);
    panel.position.z = (o.frontZ - o.depth / 2) / 2;
    return panel;
  });
  return [front, ...sides];
}

function bun(o, mat) {
  const anchors = rowAnchors(o.width, o.depth, 2, o.legs.insetX, o.legs.insetZ);
  return buildFeet(anchors, { kind: 'bun', height: o.legHeight + FOOT_SINK, radius: o.bunRadius }, mat);
}

function panelEnds(o, mat) {
  const t = o.endThickness;
  const shape = endPanelShape(o.depth, o.bodyTop, { cut: o.endCut, cutWidth: 0.5 * o.depth, cutHeight: o.legHeight });
  return [-1, 1].map((s) => sidePanel(shape, t, s * (o.width / 2 - t / 2), mat));
}

const BUILDERS = {
  legs: (o, mat) => legged(o, mat, false),
  frameLegs: (o, mat) => legged(o, mat, true),
  plinth,
  skirt,
  bun,
  panelEnds,
};

export function buildCaseBase(kind, opts, mat) {
  const builder = BUILDERS[kind];
  if (!builder) throw new Error(`buildCaseBase: unknown kind '${kind}'`);
  return builder(opts, mat).flat();
}

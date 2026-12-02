import * as THREE from 'three';
import { beam } from '../../core/geometry.js';
import { frontPanel, planHandles } from '../../core/fronts.js';
import { buildHandle, HANDLE_KINDS } from '../../core/handles.js';
import { TRACK_BOTTOM, TRACK_TOP } from './layout.js';

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const SLAB = { style: 'slab', frameWidth: 0.02 };
const PANE_GAP = 0.006;
const PANEL_EDGE = 0.012;
const PLANK_WIDTH = 0.15;
const PLANK_GAP = 0.003;
const BRACE_WIDTH = 0.07;
const BRACE_THICKNESS = 0.016;
const STRAP_WIDTH = 0.035;
const STRAP_THICKNESS = 0.005;
const STRAP_DROP = 0.15;
const RAIL_STAND = 0.012;
const RAIL_THICKNESS = 0.02;
const RAIL_HEIGHT = 0.04;
const LATTICE_BAR = 0.012;
const PAPER_THICKNESS = 0.008;
const PULL_SLOT_WIDTH = 0.03;

const thickness = (front) => front.z1 - front.z0;
const middleZ = (front) => (front.z0 + front.z1) / 2;

function paneRects(front, fractions) {
  const total = front.y1 - front.y0 - 2 * PANEL_EDGE - (fractions.length - 1) * PANE_GAP;
  let top = front.y1 - PANEL_EDGE;
  return fractions.map((share) => {
    const height = total * share;
    const rect = { ...front, x0: front.x0 + PANEL_EDGE, x1: front.x1 - PANEL_EDGE, y0: top - height, y1: top };
    top -= height + PANE_GAP;
    return rect;
  });
}

function fitSlot(slot, rect) {
  const halfW = slot.size / 2;
  const halfH = Math.min(slot.length / 2, (rect.y1 - rect.y0) / 2 - 0.015);
  const x = Math.min(rect.x1 - halfW - 0.012, Math.max(rect.x0 + halfW + 0.012, slot.x));
  const y = Math.min(rect.y1 - halfH - 0.012, Math.max(rect.y0 + halfH + 0.012, slot.y));
  return halfH > 0.02 ? { kind: 'slot', x, y, width: slot.size, height: 2 * halfH } : null;
}

function flushPanel(front, p, mats, cutSlot) {
  const parts = [];
  const t = thickness(front);
  const zc = middleZ(front);
  const frame = mats.hardware ?? mats.front;
  const bar = (a, b, width, thick) => parts.push(beam(a, b, width, thick, Math.min(0.002, 0.3 * Math.min(width, thick)), frame));
  for (const x of [front.x0 + PANEL_EDGE / 2, front.x1 - PANEL_EDGE / 2]) bar(v3(x, front.y0, zc), v3(x, front.y1, zc), PANEL_EDGE, t);
  const panes = paneRects(front, p.paneSplit);
  const rows = [front.y1 - PANEL_EDGE / 2, front.y0 + PANEL_EDGE / 2, ...panes.slice(1).map((rect, j) => (rect.y1 + panes[j].y0) / 2)];
  for (const y of rows) {
    const height = y === front.y1 - PANEL_EDGE / 2 || y === front.y0 + PANEL_EDGE / 2 ? PANEL_EDGE : PANE_GAP;
    bar(v3(front.x0 + PANEL_EDGE, y, zc), v3(front.x1 - PANEL_EDGE, y, zc), t, height);
  }
  const target = cutSlot ? panes.find((rect) => cutSlot.y >= rect.y0 && cutSlot.y <= rect.y1) : null;
  panes.forEach((rect, j) => {
    const insert = p.paneMaterials[j] === 'insert' && mats.insert;
    const cut = rect === target ? fitSlot(cutSlot, rect) : null;
    parts.push(frontPanel(rect, { thickness: t, bevel: p.frontBevel, style: 'slab', cut }, { front: insert ? mats.insert : mats.front }));
  });
  return parts;
}

function shojiPanel(front, p, mats) {
  const parts = [];
  const t = thickness(front);
  const zc = middleZ(front);
  const stile = p.doorFrameWidth;
  const w = front.x1 - front.x0;
  const h = front.y1 - front.y0;
  const xc = (front.x0 + front.x1) / 2;
  const radius = Math.min(0.003, stile * 0.1);
  const frame = (a, b, width, thick) => parts.push(beam(a, b, width, thick, radius, mats.front));
  for (const x of [front.x0 + stile / 2, front.x1 - stile / 2]) frame(v3(x, front.y0, zc), v3(x, front.y1, zc), stile, t);
  for (const y of [front.y0 + stile / 2, front.y1 - stile / 2]) frame(v3(front.x0 + stile, y, zc), v3(front.x1 - stile, y, zc), t, stile);
  for (let i = 1; i < p.latticeCols; i++) {
    const x = front.x0 + (w * i) / p.latticeCols;
    frame(v3(x, front.y0 + stile, zc), v3(x, front.y1 - stile, zc), LATTICE_BAR, t * 0.6);
  }
  for (let j = 1; j < p.latticeRows; j++) {
    const y = front.y0 + (h * j) / p.latticeRows;
    frame(v3(front.x0 + stile, y, zc), v3(front.x1 - stile, y, zc), t * 0.6, LATTICE_BAR);
  }
  const leading = front.hinge === 'right' ? front.x0 : front.x1;
  const side = front.hinge === 'right' ? 1 : -1;
  const pull = {
    kind: 'slot', x: leading + side * (stile + 0.02 + PULL_SLOT_WIDTH / 2), y: p.handleY, width: PULL_SLOT_WIDTH, height: p.cutoutWidth || 0.12,
  };
  const paper = { ...front, y0: front.y0 + stile / 2, y1: front.y1 - stile / 2, x0: front.x0 + stile / 2, x1: front.x1 - stile / 2, z1: zc + PAPER_THICKNESS / 2, z0: zc - PAPER_THICKNESS / 2 };
  parts.push(frontPanel(paper, { thickness: PAPER_THICKNESS, bevel: 0.002, style: 'slab', cut: pull }, { front: mats.insert ?? mats.front }));
  return parts;
}

function barnPanel(front, p, mats) {
  const parts = [];
  const t = thickness(front);
  const zc = middleZ(front);
  const w = front.x1 - front.x0;
  const count = Math.max(2, Math.round(w / PLANK_WIDTH));
  const plank = (w - (count - 1) * PLANK_GAP) / count;
  for (let i = 0; i < count; i++) {
    const x = front.x0 + plank / 2 + i * (plank + PLANK_GAP);
    parts.push(beam(v3(x, front.y0, zc), v3(x, front.y1, zc), plank, t, 0.003, mats.front));
  }
  if (p.braceKind !== 'none') {
    const zb = front.z1 + BRACE_THICKNESS / 2 - 0.002;
    const low = front.y0 + 0.12;
    const high = front.y1 - 0.12;
    const x0 = front.x0 + 0.03;
    const x1 = front.x1 - 0.03;
    const brace = (a, b) => parts.push(beam(a, b, BRACE_THICKNESS, BRACE_WIDTH, 0.003, mats.body ?? mats.front));
    brace(v3(x0, low, zb), v3(x1, low, zb));
    brace(v3(x0, high, zb), v3(x1, high, zb));
    brace(v3(x0, low, zb), v3(x1, high, zb));
    if (p.braceKind === 'x') brace(v3(x0, high, zb), v3(x1, low, zb));
  }
  return parts;
}

function barnHardware(layout, field, p, mats) {
  const parts = [];
  const railY = field.y1 + 0.025;
  const material = mats.hardware ?? mats.body;
  const planes = new Map();
  for (const front of layout.fronts) planes.set(front.z1, front);
  for (const [z1] of planes) {
    parts.push(beam(v3(field.x0, railY, z1 + RAIL_STAND), v3(field.x1, railY, z1 + RAIL_STAND), RAIL_THICKNESS, RAIL_HEIGHT, 0.003, material));
  }
  const frontRail = Math.max(...planes.keys()) + RAIL_STAND;
  const carcassFront = Math.min(...layout.fronts.map((front) => front.z0));
  for (const x of [field.x0 + 0.04, field.x1 - 0.04]) {
    parts.push(beam(v3(x, railY, carcassFront), v3(x, railY, frontRail), 0.02, RAIL_HEIGHT * 0.5, 0.002, material));
  }
  for (const front of layout.fronts) {
    for (const x of [front.x0 + 0.12, front.x1 - 0.12]) {
      parts.push(beam(v3(x, front.y1 - STRAP_DROP, front.z1 + 0.0015), v3(x, railY, front.z1 + 0.0015), STRAP_WIDTH, STRAP_THICKNESS, 0.001, material));
    }
  }
  return parts;
}

function tracks(layout, field, p, mats) {
  const zFront = field.z - 0.002;
  const zBack = layout.fronts[0].z0;
  const material = p.trackKind === 'metal' ? mats.hardware ?? mats.body : mats.body;
  const z = (zFront + zBack) / 2;
  const depth = zFront - zBack;
  const bar = (y0, y1) => beam(v3(field.x0, (y0 + y1) / 2, z), v3(field.x1, (y0 + y1) / 2, z), depth, y1 - y0, 0.002, material);
  return [bar(field.y1, field.y1 + TRACK_TOP), bar(field.y0 - TRACK_BOTTOM, field.y0)];
}

export function buildSlidingFronts(p, mats, sliding) {
  const { layout, field, hw } = sliding;
  const parts = [];
  const barn = p.look === 'barn';
  if (!barn) parts.push(...tracks(layout, field, p, mats));
  const slots = planHandles(layout, hw, () => SLAB);
  const handleMat = mats.hardware ?? mats.front;
  layout.fronts.forEach((front, i) => {
    const own = slots.filter((slot) => slot.front === i);
    if (p.look === 'shoji') parts.push(...shojiPanel(front, p, mats));
    else if (barn) parts.push(...barnPanel(front, p, mats));
    else parts.push(...flushPanel(front, p, mats, own.find((slot) => slot.kind === 'cutout' && slot.axis === 'y')));
    if (p.look === 'shoji') return;
    for (const slot of own) if (hasPart(slot)) parts.push(buildHandle(slot, hw, handleMat));
  });
  if (barn) parts.push(...barnHardware(layout, field, p, mats));
  return parts;
}

function hasPart(slot) {
  return Boolean(HANDLE_KINDS[slot.kind]?.part);
}

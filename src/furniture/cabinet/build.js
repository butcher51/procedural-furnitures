import * as THREE from 'three';
import { beam, puffy, strut } from '../../core/geometry.js';
import { buildCaseBase } from '../../core/casework.js';
import { buildCarcass, buildFronts } from '../../core/fronts.js';
import { grainAlong } from '../../core/patterns.js';
import { harmoniousSecondary, shade, swatch } from '../../core/palette.js';
import { rowAnchors } from '../../core/supports.js';
import { cabinetLayout, carcassSpec, endThickness } from './layout.js';

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);

function stoneMaterial(p, hex, m) {
  if (p.stoneName === 'grey terrazzo') return m.pattern({ kind: 'terrazzo', colors: [hex], seed: p.seed }, { roughness: 0.4 });
  const base = swatch(hex);
  const dir = base.l > 0.5 ? -1 : 1;
  return m.pattern({
    kind: 'terrazzo', colors: [hex, shade(base, 0.05 * dir).hex, shade(base, 0.08 * dir).hex], size: 0.006, density: 0.22, seed: p.seed,
  }, { roughness: 0.4 });
}

function makeMaterial(key, p, m) {
  const [kind, hex] = key.split(':');
  if (kind === 'wood') return m.wood(hex, { grain: p.grain, seed: p.seed });
  if (kind === 'solid') return m.solid(hex, p.paintSheen);
  if (kind === 'black') return m.frame(hex, 'black');
  if (kind === 'metal' || kind === 'brass') return m.frame(hex, 'metal');
  if (kind === 'white') return m.solid(hex, 0.45);
  if (kind === 'leather') return m.solid(hex, 0.8);
  if (kind === 'stone') return stoneMaterial(p, hex, m);
  if (kind === 'cane') {
    const holes = harmoniousSecondary(swatch(hex), 'dark').hex;
    return m.pattern({ kind: 'dots', layout: 'offset', spacing: 0.022, size: 0.3, colors: [hex, holes], seed: p.seed }, { roughness: 0.85 });
  }
  if (kind === 'shadow') return m.solid(hex, 0.95);
  const holes = shade(swatch(hex), -0.25).hex;
  return m.pattern({ kind: 'dots', layout: 'grid', spacing: 0.01, size: 0.25, colors: [hex, holes], seed: p.seed }, { roughness: 0.4, metalness: 0.6 });
}

function createMats(p, m) {
  const made = new Map();
  for (const key of new Set(Object.values(p.roles).filter(Boolean))) made.set(key, makeMaterial(key, p, m));
  const role = (name) => made.get(p.roles[name]) ?? made.get(p.roles.body);
  return { top: role('top'), body: role('body'), front: role('front'), hardware: role('hardware'), base: role('base'), insert: role('insert'), backer: made.get(p.roles.backer) };
}

function buildTop(p, mats) {
  const top = puffy(p.width + 2 * p.topOverhang, p.topThickness, p.depth + p.topOverhang, p.topEdge, mats.top, 3);
  top.position.set(0, p.height - p.topThickness / 2, p.topOverhang / 2);
  return grainAlong(top, 'x');
}

function caseBaseOptions(p) {
  return {
    width: p.width,
    depth: p.depth,
    frontZ: carcassFront(p),
    legHeight: p.legHeight,
    plinthInset: p.plinthInset,
    skirtCut: p.skirtCut,
    skirtCutHeight: p.skirtCutHeight,
    skirtFoot: p.skirtFoot,
    bunRadius: p.bunRadius,
    legs: { count: p.legCount, thickness: p.legThickness, sides: p.legSides, taper: p.legTaper, splay: p.legSplay, insetX: p.legInsetX, insetZ: p.legInsetZ },
    apronHeight: p.apronHeight,
    endThickness: endThickness(p),
    endCut: p.endCut,
    bodyTop: p.height - p.topThickness,
  };
}

function carcassFront(p) {
  return p.construction === 'inset' ? p.depth / 2 : p.depth / 2 - p.frontThickness;
}

function buildHairpin(p, mats) {
  const parts = [];
  const anchors = rowAnchors(p.width, p.depth, p.legCount / 2, p.legInsetX, p.legInsetZ);
  const r = p.legThickness / 2;
  const half = 0.035;
  for (const [x, z] of anchors) {
    const plate = beam(v3(x - half - r, p.legHeight - 0.002, z), v3(x + half + r, p.legHeight - 0.002, z), 0.05, 0.004, 0.0015, mats.base);
    parts.push(plate);
    for (const s of [-1, 1]) {
      parts.push(strut(v3(x, 0, z), v3(x + s * half, p.legHeight - 0.002, z), r, r, 6, mats.base));
    }
  }
  return parts;
}

function buildMetalFrame(p, mats) {
  const parts = [];
  const s = p.postSize;
  const top = p.height - p.topThickness;
  const px = p.width / 2 - s / 2;
  const pz = p.depth / 2 - s / 2;
  const radius = Math.min(0.003, s * 0.2);
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) parts.push(beam(v3(sx * px, 0, sz * pz), v3(sx * px, top, sz * pz), s, s, radius, mats.base));
    const rail = (y, h) => beam(v3(sx * px, y, -pz), v3(sx * px, y, pz), s * 0.8, h, radius, mats.base);
    parts.push(rail(p.legHeight - s * 0.4, s * 0.8));
    if (p.sideBrace === 'x') {
      const lo = Math.max(0.03, s);
      const hi = p.legHeight - Math.max(0.03, s);
      const brace = s * 0.5;
      parts.push(beam(v3(sx * px, lo, -pz), v3(sx * px, hi, pz), brace, brace, 0.002, mats.base));
      parts.push(beam(v3(sx * px, lo, pz), v3(sx * px, hi, -pz), brace, brace, 0.002, mats.base));
    }
  }
  if (p.bottomShelf) {
    const inner = p.width / 2 - s;
    parts.push(beam(v3(-inner, p.bottomShelfHeight, 0), v3(inner, p.bottomShelfHeight, 0), p.depth - 2 * s, 0.02, 0.003, mats.base));
  }
  return parts;
}

const LOCAL_BASES = {
  hairpin: buildHairpin,
  metalFrame: buildMetalFrame,
};

function buildBase(p, mats) {
  const local = LOCAL_BASES[p.baseKind];
  return local ? local(p, mats) : buildCaseBase(p.baseKind, caseBaseOptions(p), mats.base);
}

export function buildCabinet(p, kit) {
  const mats = createMats(p, kit.materials);
  const { layout, drawerStyle, hw } = cabinetLayout(p);
  const spec = carcassSpec(p);
  const carcass = buildCarcass({
    width: spec.width, depth: p.depth, y0: p.legHeight, y1: p.height - p.topThickness, panel: p.panel, sides: spec.sides,
    construction: p.construction, frontThickness: p.frontThickness, edge: p.edge,
  }, mats.body);
  const parts = [buildTop(p, mats), ...carcass.parts, ...buildBase(p, mats)];
  if (p.hasFronts || layout.open.length) {
    const fronts = buildFronts(layout, {
      thickness: p.frontThickness,
      bevel: p.frontBevel,
      drawerStyle,
      doorStyle: p.doorStyle,
      frameWidth: p.doorFrameWidth * 0.7,
      doorFrameWidth: p.doorFrameWidth,
      fullDepth: carcass.innerDepth,
      opening: carcass.opening,
    }, hw, { front: mats.front, insert: mats.insert, hardware: mats.hardware, carcass: mats.body, backer: mats.backer });
    parts.push(...fronts);
  }
  return parts;
}

import * as THREE from 'three';
import { buildCaseBase } from '../../core/casework.js';
import { buildDecor } from '../../core/fill.js';
import { beam, strut } from '../../core/geometry.js';
import { buildCarcass, buildFronts } from '../../core/fronts.js';
import { materialFromKey, keyKind, keyColor, usedRoleKeys } from '../../core/roles.js';
import { buildCornice, buildPediment, buildSlabTop } from './crown.js';
import { buildGarments } from './garments.js';
import {
  barnOffset, bodyTop, carcassDepth, carcassOptions, clothesLayout, endThickness, HAT_SHELF_THICKNESS, interiorDepth, isBarn, isSliding, mirrorIndex,
  slidingLayout, wardrobeLayout,
} from './layout.js';
import { buildRackFrame } from './rack.js';
import { buildSlidingFronts } from './sliding.js';

const v3 = (x, y, z) => new THREE.Vector3(x, y, z);
const PAGE = '#efe8da';

function paperMaterial(hex, m, seed) {
  return m.pattern({ kind: 'linen', colors: [hex], thread: 0.006, strength: 0.35, seed }, { roughness: 0.9 });
}

function createMats(p, m) {
  const made = new Map();
  for (const k of usedRoleKeys(p.roles)) {
    const kind = keyKind(k);
    if (kind === 'decor' || made.has(k)) continue;
    if (kind === 'mirror') made.set(k, m.mirror({ color: keyColor(k), roughness: 0.2, metalness: 0.03, sheen: 1, seed: p.seed }));
    else made.set(k, kind === 'paper' ? paperMaterial(keyColor(k), m, p.seed) : materialFromKey(k, m, { grain: p.grain === 'none' ? 'plain' : p.grain, seed: p.seed, paintSheen: p.paintSheen }));
  }
  const role = (name) => (p.roles[name] ? made.get(p.roles[name]) : null);
  const body = role('body');
  const front = role('front') ?? body;
  return {
    body,
    front,
    hardware: role('hardware'),
    crown: role('crown') ?? body,
    base: role('base') ?? body,
    insert: role('insert') ?? (role('mirror') && p.insertKind === 'mirror' ? role('mirror') : null),
    mirror: role('mirror'),
    frame: role('frame'),
    rail: role('rail'),
    shelf: role('shelf'),
    decor: p.roles.decor ? m.vertexColor() : null,
  };
}

function caseBaseOptions(p) {
  const depth = carcassDepth(p);
  return {
    width: p.width,
    depth,
    frontZ: p.construction === 'inset' ? depth / 2 : depth / 2 - p.frontThickness,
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
    bodyTop: bodyTop(p),
  };
}

function shifted(parts, dz) {
  if (!dz) return parts;
  const group = new THREE.Group();
  group.position.z = dz;
  group.add(...parts);
  return [group];
}

function buildTop(p, mats) {
  const depth = carcassDepth(p);
  if (p.topKind === 'flush' || p.topKind === 'overhang') {
    return [buildSlabTop(p, -p.depth / 2, -p.depth / 2 + depth + p.topOverhang, mats.crown)];
  }
  const parts = [buildCornice(p, p.depth, mats.crown)];
  if (p.topKind === 'pediment') parts.push(buildPediment(p, p.depth, mats.crown));
  return parts;
}

function railPart(rail, mats) {
  return strut(v3(rail.x0, rail.y, rail.z), v3(rail.x1, rail.y, rail.z), rail.radius, rail.radius, 8, mats.hardware ?? mats.body);
}

function clothesParts(p, mats, railMat) {
  const parts = [];
  const clothes = clothesLayout(p);
  const colours = [...p.garmentColors, p.accentGarment];
  clothes.rails.forEach((rail, i) => {
    parts.push(railMat(rail));
    if (clothes.garments[i].length) parts.push(buildGarments(clothes.garments[i], rail, { garments: colours, hanger: p.hangerColor }, mats.decor));
  });
  const objects = [p.garmentColors[1] ?? PAGE, p.accentGarment ?? PAGE];
  clothes.shelves.forEach((surface, i) => {
    if (clothes.contents[i].length) parts.push(buildDecor(clothes.contents[i], surface, { covers: [], pages: PAGE, objects }, mats.decor));
  });
  return parts;
}

function hatShelves(p, mats) {
  const { layout } = wardrobeLayout(p);
  const room = interiorDepth(p, p.depth / 2 - p.frontThickness - 0.001);
  return layout.open.map((cell) => {
    const y = cell.y1 - p.hatShelfDrop;
    return beam(v3(cell.x0, y, room.z), v3(cell.x1, y, room.z), room.depth, HAT_SHELF_THICKNESS, 0.003, mats.body);
  });
}

function buildCase(p, mats) {
  const carcass = buildCarcass(carcassOptions(p), mats.body);
  const dz = isSliding(p) && isBarn(p) ? -barnOffset(p) / 2 : 0;
  const parts = [...buildTop(p, mats), ...shifted([...carcass.parts, ...buildCaseBase(p.baseKind, caseBaseOptions(p), mats.base)], dz)];
  if (isSliding(p)) {
    const sliding = slidingLayout(p);
    parts.push(...buildSlidingFronts(p, mats, sliding));
    if (p.interiorVisible) parts.push(...clothesParts(p, mats, (rail) => railPart(rail, mats)));
    return parts;
  }
  const { layout, field, drawerStyle, hw } = wardrobeLayout(p);
  const mirrorAt = mirrorIndex(p, layout, field);
  const frontMats = mirrorAt < 0 ? null : (front, i) => (i === mirrorAt ? (p.doorStyle === 'insert' ? { insert: mats.mirror } : { front: mats.mirror }) : null);
  parts.push(...buildFronts(layout, {
    thickness: p.frontThickness,
    bevel: p.frontBevel,
    drawerStyle,
    doorStyle: p.doorStyle,
    frameWidth: p.doorFrameWidth * 0.7,
    doorFrameWidth: p.doorFrameWidth,
    fullDepth: carcass.innerDepth,
    opening: carcass.opening,
    frontMats,
  }, hw, { front: mats.front, insert: mats.insert, hardware: mats.hardware, carcass: mats.body, backer: mats.body }));
  if (p.hatShelf) parts.push(...hatShelves(p, mats));
  if (p.interiorVisible) parts.push(...clothesParts(p, mats, (rail) => railPart(rail, mats)));
  return parts;
}

function buildRack(p, mats) {
  const frame = mats.frame;
  const parts = buildRackFrame(p, { frame, rail: mats.rail ?? frame, shelf: mats.shelf ?? frame });
  parts.push(...clothesParts(p, mats, () => null));
  return parts.filter(Boolean);
}

export function buildWardrobe(p, kit) {
  const mats = createMats(p, kit.materials);
  return p.style === 'rack' ? buildRack(p, mats) : buildCase(p, mats);
}

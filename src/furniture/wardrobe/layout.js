import { layoutShelfContents } from '../../core/fill.js';
import { carcassField, handleFromParams, solveFronts, solveSliding } from '../../core/fronts.js';
import { createRng } from '../../core/rng.js';
import { layoutRail } from './garments.js';
import { rackRail, rackShelf, RACK_SHELF_CLEAR } from './rack.js';
import { WARDROBE_TEMPLATES } from './templates.js';

export const BACK_PANEL = 0.01;
export const RAIL_DROP = 0.06;
export const RAIL_RADIUS = 0.014;
export const HAT_SHELF_THICKNESS = 0.018;
export const TRACK_TOP = 0.022;
export const TRACK_BOTTOM = 0.012;
export const BARN_RAIL_DROP = 0.02;
export const FRAMED_DRAWER_MAX_FRONTS = 8;
export const GARMENT_BUDGET = 2600;
export const CONTENT_BUDGET = 700;
export const RAIL_STAND = 0.12;

export const isSliding = (p) => p.style === 'sliding';
export const isBarn = (p) => p.look === 'barn';
export const endThickness = (p) => Math.max(p.panel, 0.02);
export const barnOffset = (p) => 2 * p.frontThickness + p.trackGap;

export function bodyTop(p) {
  return p.topKind === 'cornice' || p.topKind === 'pediment' ? p.height - p.crownHeight : p.height - p.topThickness;
}

export function carcassSpec(p) {
  if (p.baseKind === 'panelEnds') return { width: p.width - 2 * endThickness(p), sides: false };
  return { width: p.width, sides: true };
}

export function carcassDepth(p) {
  return isSliding(p) && isBarn(p) ? p.depth - barnOffset(p) : p.depth;
}

export function carcassOptions(p) {
  const spec = carcassSpec(p);
  return {
    width: spec.width,
    depth: carcassDepth(p),
    y0: p.legHeight,
    y1: bodyTop(p),
    panel: p.panel,
    sides: spec.sides,
    construction: p.construction,
    frontThickness: p.frontThickness,
    edge: p.edge,
  };
}

export function faceField(p) {
  return carcassField(carcassOptions(p)).field;
}

export function frontOptions(p) {
  return {
    construction: p.construction,
    gap: p.gap,
    frameWidth: p.frameWidth,
    reveal: p.reveal || 0.0025,
    thickness: p.frontThickness,
    grainMode: p.grainMode,
    minOpenW: 0.35,
    minOpenH: 0.3,
    maxDoorW: 0.6,
    maxWideDoorW: 0.6,
    maxDrawerW: WARDROBE_TEMPLATES[p.template]?.maxDrawerW ?? 1.2,
    fallback: { leaf: 'doors', hinge: 'auto' },
  };
}

export function wardrobeHandles(p) {
  return {
    ...handleFromParams(p),
    barLength: p.barLength || undefined,
    ringDiameter: p.ringDiameter || undefined,
    doorY: p.handleY || null,
    barMax: 0.64,
  };
}

export function slidingField(p) {
  if (isBarn(p)) {
    return { x0: -p.width / 2 + 0.005, x1: p.width / 2 - 0.005, y0: p.legHeight + 0.01, y1: bodyTop(p) - 0.045, z: p.depth / 2 };
  }
  const { opening } = carcassField({ ...carcassOptions(p), construction: 'inset' });
  return { x0: opening.x0, x1: opening.x1, y0: opening.y0 + TRACK_BOTTOM, y1: opening.y1 - TRACK_TOP, z: p.depth / 2 - 0.002 };
}

export function slidingLayout(p) {
  const field = slidingField(p);
  const layout = solveSliding(field, {
    count: p.leafCount,
    overlap: p.overlap,
    trackGap: p.trackGap,
    thickness: p.frontThickness,
    open: p.slideOpen,
    openIndex: p.slidePanel,
    openDir: p.slideDir,
  });
  return { layout, field, hw: wardrobeHandles(p) };
}

export function wardrobeLayout(p) {
  const field = faceField(p);
  const layout = solveFronts(p.plan, field, frontOptions(p));
  const drawerStyle = layout.fronts.length <= FRAMED_DRAWER_MAX_FRONTS ? p.drawerStyle : 'slab';
  return { layout, field, drawerStyle, hw: wardrobeHandles(p) };
}

export function mirrorIndex(p, layout, field) {
  if (p.mirrorDoors !== 'one' && p.mirrorDoors !== 'centre') return -1;
  const tall = layout.fronts.filter((f) => f.kind === 'door' && f.y1 - f.y0 > 0.6 * (field.y1 - field.y0));
  if (!tall.length) return -1;
  const drawersRight = layout.fronts.some((f) => f.kind === 'drawer' && f.x0 + f.x1 > 0);
  const pick = p.mirrorDoors === 'centre'
    ? tall.reduce((best, f) => (Math.abs(f.x0 + f.x1) < Math.abs(best.x0 + best.x1) ? f : best))
    : tall.reduce((best, f) => ((drawersRight ? f.x0 < best.x0 : f.x1 > best.x1) ? f : best));
  return pick.index;
}

export function interiorDepth(p, zFrontLimit) {
  const zBack = -p.depth / 2 + BACK_PANEL;
  return { zBack, zFront: zFrontLimit, z: (zBack + zFrontLimit) / 2, depth: zFrontLimit - zBack };
}

export function hatShelfTop(p, cell) {
  return cell.y1 - p.hatShelfDrop + HAT_SHELF_THICKNESS / 2;
}

function bayRails(p) {
  const { layout } = wardrobeLayout(p);
  const room = interiorDepth(p, p.depth / 2 - p.frontThickness - 0.001);
  return layout.open.map((cell, i) => ({
    id: `bay${i}`,
    x0: cell.x0,
    x1: cell.x1,
    y: cell.y1 - (p.hatShelf ? p.hatShelfDrop + RAIL_DROP : RAIL_DROP),
    z: room.z,
    radius: RAIL_RADIUS,
    depth: room.depth,
    floor: p.legHeight + p.panel,
    from: cell.x0,
    to: cell.x1,
  }));
}

function slideRails(p) {
  const { layout, field } = slidingLayout(p);
  if (!layout.reveal) return [];
  const room = interiorDepth(p, layout.fronts[0].z0 - 0.004);
  return [{
    id: 'slide',
    x0: field.x0,
    x1: field.x1,
    y: field.y1 - 0.05,
    z: room.z,
    radius: RAIL_RADIUS,
    depth: room.depth,
    floor: field.y0 + 0.004,
    from: Math.max(field.x0, layout.reveal.x0 - 0.15),
    to: Math.min(field.x1, layout.reveal.x1 + 0.15),
  }];
}

export function rails(p) {
  if (!p.interiorVisible) return [];
  if (p.style === 'rack') return [rackRail(p)];
  if (isSliding(p)) return slideRails(p);
  return bayRails(p);
}

export function surfaces(p) {
  const list = [];
  if (p.topKind === 'flush' || p.topKind === 'overhang') {
    list.push({
      id: 'top', x0: -p.width / 2, x1: p.width / 2, y: p.height, clear: 0.5, zBack: -p.depth / 2, zFront: p.depth / 2 + p.topOverhang, back: false, top: true,
    });
  }
  if (p.style === 'rack') {
    const shelf = rackShelf(p);
    if (shelf) {
      list.push({ id: 'rackShelf', x0: shelf.x0, x1: shelf.x1, y: shelf.top, clear: RACK_SHELF_CLEAR, zBack: -shelf.zHalf, zFront: shelf.zHalf, back: false });
    }
    return list;
  }
  if (p.hasFronts && !isSliding(p) && p.hatShelf) {
    const { layout } = wardrobeLayout(p);
    const room = interiorDepth(p, p.depth / 2 - p.frontThickness - 0.001);
    layout.open.forEach((cell, i) => {
      const top = hatShelfTop(p, cell);
      list.push({ id: `hat${i}`, x0: cell.x0, x1: cell.x1, y: top, clear: cell.y1 - top, zBack: room.zBack, zFront: room.zFront, back: true });
    });
  }
  return list;
}

const isShelf = (surface) => surface.id.startsWith('hat') || surface.id === 'rackShelf';

export function clothesLayout(p) {
  const railList = rails(p);
  const shelves = surfaces(p).filter(isShelf);
  if (!p.interiorVisible || (railList.length === 0 && shelves.length === 0)) {
    return { rails: railList, garments: railList.map(() => []), shelves, contents: shelves.map(() => []) };
  }
  const r = createRng(String(p.fillSeed));
  const colours = [...p.garmentColors, p.accentGarment];
  const garments = layoutRail(r, railList, { mood: p.clothesMood, density: p.density, sortBy: p.sortBy, colours, budget: GARMENT_BUDGET });
  const contents = shelves.length && p.shelfMood !== 'empty'
    ? layoutShelfContents(r, shelves, {
      mood: 'closet', objectCount: 2, allowBins: p.shelfMood === 'baskets', allowFrames: false, budget: CONTENT_BUDGET, inset: 0.01,
    })
    : shelves.map(() => []);
  return { rails: railList, garments, shelves, contents };
}

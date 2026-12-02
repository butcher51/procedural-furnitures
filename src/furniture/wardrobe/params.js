import { FRAME_COLORS, hsl, pickLeather, pickWood } from '../../core/color.js';
import { accentColor, capSaturation, fabricColor, harmoniousSecondary, oklch, paintColor, shade, swatch } from '../../core/palette.js';
import { lerp } from '../../core/math.js';
import { rollCycle, rollStyle, weightedPickAt as pickU } from '../../core/rng.js';
import { foldRoles, keyColor, keyKind, roleKey as key, usedRoleKeys } from '../../core/roles.js';
import { kindsSummary } from './garments.js';
import { clothesLayout, wardrobeLayout } from './layout.js';
import { TEMPLATE_WEIGHTS, topRowPlan, WARDROBE_TEMPLATES } from './templates.js';

export const STYLE_WEIGHTS = { hinged: 0.32, sliding: 0.24, armoire: 0.22, rack: 0.22 };

export const LOOKS = {
  hinged: { modern: 0.4, midcentury: 0.3, shaker: 0.3 },
  sliding: { flush: 0.45, shoji: 0.3, barn: 0.25 },
  armoire: { classic: 0.4, provincial: 0.35, cottage: 0.25 },
  rack: { tube: 0.35, aframe: 0.25, pipe: 0.2, turned: 0.2 },
};

const draws = (r, n) => Array.from({ length: n }, () => r.next());
const between = (u, lo, hi) => lo + u * (hi - lo);
const isRack = (style) => style === 'rack';

const LEAF_WEIGHTS = {
  hinged: [[2, 0.45], [3, 0.25], [4, 0.3]],
  sliding: [[2, 0.6], [3, 0.4]],
  armoire: [[2, 0.8], [3, 0.2]],
};
const MAX_WIDTH = { hinged: 2.2, sliding: 2.2, armoire: 1.55 };
const MAX_TOTAL_HEIGHT = 2.25;
const PEDIMENT_SHOULDER = 0.012;
const SLIDING_STEP = 0.045;
const MAX_DOOR = 0.6;
const MIN_SLIDING_WIDTH = 1.2;

const HEIGHT = {
  modern: [1.85, 2.25], midcentury: [1.7, 2.0], shaker: [1.85, 2.25], flush: [1.95, 2.25], shoji: [1.95, 2.25], barn: [1.95, 2.25],
  classic: [1.8, 2.1], provincial: [1.8, 2.1], cottage: [1.8, 2.1], tube: [1.5, 1.8], aframe: [1.5, 1.8], pipe: [1.55, 1.85], turned: [1.45, 1.7],
};
const DEPTH = {
  hinged: [0.55, 0.62], sliding: [0.6, 0.68], armoire: [0.52, 0.62], tube: [0.4, 0.55], aframe: [0.4, 0.55], pipe: [0.4, 0.55], turned: [0.42, 0.5],
};
const UNIT = { hinged: [0.4, 0.55], sliding: [0.61, 0.85], armoire: [0.45, 0.6] };

const TOP_KIND = {
  modern: { flush: 0.7, overhang: 0.3 },
  midcentury: { overhang: 1 },
  shaker: { cornice: 1 },
  flush: { flush: 1 },
  shoji: { flush: 1 },
  barn: { flush: 1 },
  classic: { cornice: 1 },
  provincial: { pediment: 0.65, cornice: 0.35 },
  cottage: { overhang: 0.7, cornice: 0.3 },
};

function generateShape(g, style, look) {
  return g.roll('shape', (r) => {
    const [uCount, uUnit, uHeight, uDepth, uPanel, uTopT, uTopOver, uCrownH, uCrownP, uRise, uCrownKind] = draws(r, 11);
    const height = lerp(HEIGHT[look], uHeight);
    const depth = lerp(DEPTH[isRack(style) ? look : style], uDepth);
    if (isRack(style)) {
      return {
        leafCount: 0, unitWidth: 0, width: lerp([0.8, 1.6], uUnit), height, depth, panel: 0, topKind: 'none', topThickness: 0, topOverhang: 0,
        crownHeight: 0, crownProjection: 0, pedimentRise: 0,
      };
    }
    const leafCount = pickU(uCount, LEAF_WEIGHTS[style]);
    const panel = lerp([0.018, 0.025], uPanel);
    const range = style === 'armoire' && leafCount === 3 ? [0.42, 0.5] : UNIT[style];
    const steps = style === 'sliding' ? (leafCount - 1) * SLIDING_STEP : 0;
    let unitWidth = style === 'sliding' ? Math.max(lerp(range, uUnit), (MIN_SLIDING_WIDTH - 2 * panel + steps) / leafCount) : Math.min(lerp(range, uUnit), MAX_DOOR - panel);
    let width = leafCount * unitWidth - steps + 2 * panel;
    if (width > MAX_WIDTH[style]) {
      unitWidth = (MAX_WIDTH[style] - 2 * panel + steps) / leafCount;
      width = MAX_WIDTH[style];
    }
    const topKind = pickU(uCrownKind, TOP_KIND[look]);
    const slab = topKind === 'flush' || topKind === 'overhang';
    const crowned = topKind === 'cornice' || topKind === 'pediment';
    const armoire = style === 'armoire';
    const pedimentRise = topKind === 'pediment' ? Math.min(lerp([0.1, 0.18], uRise), MAX_TOTAL_HEIGHT - PEDIMENT_SHOULDER - height) : 0;
    return {
      leafCount,
      unitWidth,
      width,
      height,
      depth,
      panel,
      topKind,
      topThickness: slab ? lerp([0.018, 0.03], uTopT) : 0,
      topOverhang: topKind === 'overhang' ? lerp([0.008, 0.02], uTopOver) : 0,
      crownHeight: crowned ? lerp(armoire ? [0.08, 0.14] : [0.05, 0.08], uCrownH) : 0,
      crownProjection: crowned ? lerp(armoire ? [0.025, 0.06] : [0.015, 0.03], uCrownP) : 0,
      pedimentRise,
    };
  });
}

const BASE_WEIGHTS = {
  modern: { plinth: 0.6, panelEnds: 0.25, legs: 0.15 },
  midcentury: { legs: 0.7, frameLegs: 0.3 },
  shaker: { plinth: 0.45, skirt: 0.3, bun: 0.25 },
  flush: { plinth: 0.8, panelEnds: 0.2 },
  shoji: { plinth: 0.8, panelEnds: 0.2 },
  barn: { plinth: 0.7, legs: 0.3 },
  classic: { bun: 0.45, skirt: 0.35, plinth: 0.2 },
  provincial: { skirt: 0.7, bun: 0.3 },
  cottage: { skirt: 0.5, plinth: 0.3, legs: 0.2 },
};
const LEG_HEIGHT = { legs: { midcentury: [0.12, 0.22], modern: [0.1, 0.15], cottage: [0.08, 0.14], barn: [0.08, 0.14] }, frameLegs: [0.12, 0.2] };
const LEG_RANGE = { plinth: [0.06, 0.1], skirt: [0.08, 0.15], bun: [0.06, 0.1], panelEnds: [0.06, 0.12] };
const LEG_THICKNESS = { midcentury: [0.035, 0.05], modern: [0.025, 0.035], cottage: [0.04, 0.05], barn: [0.03, 0.04] };
const LEG_TAPER = { midcentury: [0.55, 0.75], modern: [0.8, 1], cottage: [0.7, 0.85], barn: [1, 1] };
const LEG_INSET = { legs: [0.04, 0.1], frameLegs: [0.06, 0.12], bun: [0.04, 0.08] };
const MAX_LEG_SHARE = 0.11;

const RACK_FRAME = { tube: 'utube', aframe: 'aframe', pipe: 'pipe', turned: 'posts' };
const RACK_TUBE = { tube: [0.022, 0.032], aframe: [0.035, 0.045], pipe: [0.027, 0.034], turned: [0.045, 0.06] };
const RACK_SHELF_CHANCE = { tube: 0.5, aframe: 0.7, turned: 0.3 };

const NEUTRAL_BASE = {
  legCount: 0, legHeight: 0, legThickness: 0, legSides: 0, legTaper: 1, legSplay: 0, legInsetX: 0, legInsetZ: 0, apronHeight: 0,
  plinthInset: 0, skirtCut: 'none', skirtCutHeight: 0, skirtFoot: 0, bunRadius: 0, endCut: 'none', rackFrame: 'none', rackFoot: 'none',
  rackTube: 0, rackShelf: false, rackShelfHeight: 0, rackTopShelf: false,
};

function generateBase(g, style, look, shape) {
  return g.roll('base', (r) => {
    const [uKind, uLegH, uLegT, uSides, uTaper, uSplay, uInX, uInZ, uApron, uPlinth, uCut, uCutH, uFoot, uBun, uEndCut, uRackFoot, uRackTube, uRackShelf, uShelfH, uTopShelf] = draws(r, 20);
    const base = { ...NEUTRAL_BASE };
    if (isRack(style)) {
      const rackFoot = { tube: pickU(uRackFoot, { bar: 0.6, casters: 0.4 }), aframe: 'splay', pipe: pickU(uRackFoot, { plank: 0.6, flange: 0.4 }), turned: 'cross' }[look];
      const plank = rackFoot === 'plank';
      const rackShelf = plank || uRackShelf < (look === 'pipe' ? 0.5 : RACK_SHELF_CHANCE[look]);
      const lowest = rackFoot === 'casters' ? 0.12 : 0.06;
      return {
        ...base,
        baseKind: 'rackFrame',
        rackFrame: RACK_FRAME[look],
        rackFoot,
        rackTube: lerp(RACK_TUBE[look], uRackTube),
        rackShelf,
        rackShelfHeight: rackShelf ? (plank ? lerp([0.05, 0.08], uShelfH) : lerp([lowest, 0.22], uShelfH)) : 0,
        rackTopShelf: look === 'pipe' && uTopShelf < 0.4,
      };
    }
    const { width, height } = shape;
    const baseKind = pickU(uKind, BASE_WEIGHTS[look]);
    const heightRange = baseKind === 'legs' ? LEG_HEIGHT.legs[look] : baseKind === 'frameLegs' ? LEG_HEIGHT.frameLegs : LEG_RANGE[baseKind];
    base.baseKind = baseKind;
    base.legHeight = Math.min(lerp(heightRange, uLegH), MAX_LEG_SHARE * height);
    const footed = baseKind === 'legs' || baseKind === 'frameLegs';
    if (footed) base.legCount = width > 1.5 ? 6 : 4;
    if (footed || baseKind === 'bun') {
      base.legInsetX = lerp(LEG_INSET[baseKind], uInX);
      base.legInsetZ = baseKind === 'bun' ? lerp([0.04, 0.06], uInZ) : lerp([0.03, 0.05], uInZ);
    }
    if (footed) {
      base.legThickness = lerp(LEG_THICKNESS[look], uLegT);
      base.legSides = look === 'midcentury' ? pickU(uSides, [[8, 0.5], [6, 0.3], [4, 0.2]]) : look === 'modern' ? 8 : 4;
      base.legTaper = lerp(LEG_TAPER[look], uTaper);
      if (look === 'midcentury') {
        const room = Math.max(0, base.legInsetX - base.legThickness / 2 - 0.004);
        base.legSplay = Math.min(lerp([0.008, 0.025], uSplay), 0.15 * base.legHeight, room);
      }
      base.legInsetZ = Math.max(base.legInsetZ, base.legThickness / 2 + base.legSplay + 0.004);
    }
    if (baseKind === 'frameLegs') base.apronHeight = Math.min(lerp([0.035, 0.055], uApron), 0.4 * base.legHeight);
    if (baseKind === 'plinth') base.plinthInset = look === 'modern' ? lerp([0.035, 0.06], uPlinth) : lerp([0.02, 0.05], uPlinth);
    if (baseKind === 'skirt') {
      base.skirtCut = { provincial: 'arch', classic: 'notch' }[look] ?? pickU(uCut, { arch: 0.5, notch: 0.5 });
      base.skirtCutHeight = lerp([0.6, 0.85], uCutH) * base.legHeight;
      base.skirtFoot = lerp([0.08, 0.14], uFoot);
    }
    if (baseKind === 'bun') {
      base.bunRadius = Math.min(lerp([0.035, 0.05], uBun), base.legInsetX - 0.005);
      base.legInsetZ = Math.max(base.legInsetZ, base.bunRadius + 0.004);
    }
    if (baseKind === 'panelEnds') base.endCut = look === 'modern' ? pickU(uEndCut, { none: 0.6, notch: 0.4 }) : 'none';
    return base;
  });
}

const CONSTRUCTION = { shaker: { inset: 0.7, overlay: 0.3 }, classic: { inset: 0.5, overlay: 0.5 }, provincial: { inset: 0.5, overlay: 0.5 } };
const DOOR_STYLE = {
  modern: { slab: 1 }, midcentury: { slab: 0.7, insert: 0.3 }, shaker: { framed: 1 }, classic: { framed: 0.8, insert: 0.2 }, provincial: { framed: 1 },
  cottage: { insert: 0.6, framed: 0.4 }, flush: { slab: 0.55, insert: 0.45 }, shoji: { insert: 1 }, barn: { slab: 1 },
};
const INSERT_KIND = {
  midcentury: { cane: 1 }, classic: { mirror: 1 }, cottage: { cane: 0.5, accent: 0.5 }, flush: { mirror: 0.55, accent: 0.25, paint: 0.2 }, shoji: { paper: 1 },
};
const TRACK_KIND = { flush: { metal: 0.6, body: 0.4 }, shoji: { body: 1 }, barn: { barn: 1 } };
const PANE_SPLIT = [[[1], 0.45], [[0.62, 0.38], 0.2], [[0.38, 0.62], 0.1], [[1 / 3, 1 / 3, 1 / 3], 0.25]];
const TOP_ROW_CHANCE = { modern: 0.35, shaker: 0.25, midcentury: 0 };
const SLIDE_CHANCE = 0.35;

const NEUTRAL_FRONTS = {
  template: 'none', plan: null, topRow: 0, construction: 'none', gap: 0, edge: 0, reveal: 0, frameWidth: 0, frontThickness: 0, frontBevel: 0,
  doorStyle: 'none', insertKind: 'none', mirrorDoors: 'none', drawerStyle: 'none', doorFrameWidth: 0, grainMode: 'classic', openBay: false,
  hatShelf: false, hatShelfDrop: 0, slideOpen: 0, slidePanel: 0, slideDir: 'left', overlap: 0, trackGap: 0, trackKind: 'none', paneSplit: [1],
  paneMaterials: ['front'], latticeCols: 0, latticeRows: 0, braceKind: 'none', interiorVisible: true, hasFronts: false,
};

function generateFronts(g, style, look, shape, base) {
  return g.roll('fronts', (r) => {
    const [uTemplate, uConstruction, uGap, uEdge, uFrame, uThick, uBevel, uDoorStyle, uDrawerStyle, uInsert, uMirror, uGrainMode, uA, uB, uC, uD, uOpen, uSlide, uPaneSplit, uOverlap, uTrack, uBrace, uHat, uHatDrop, uTopRow, uRowH, uReveal, uDoorFrame, uSlideDir, uColumns, uRows, uPaneMat, uTrackGap] = draws(r, 33);
    if (isRack(style)) return { ...NEUTRAL_FRONTS };
    const sliding = style === 'sliding';
    const construction = sliding ? 'inset' : pickU(uConstruction, CONSTRUCTION[look] ?? { overlay: 1 });
    const gap = look === 'modern' ? lerp([0.004, 0.008], uGap) : lerp([0.003, 0.006], uGap);
    const edge = construction === 'inset' ? 0 : lerp([0.001, 0.003], uEdge);
    const reveal = construction === 'inset' ? lerp([0.002, 0.003], uReveal) : 0;
    const frontThickness = lerp([0.018, 0.024], uThick);
    const doorFrameRange = look === 'flush' ? [0.018, 0.03] : look === 'shoji' ? [0.035, 0.045] : [0.05, 0.08];
    let doorStyle = pickU(uDoorStyle, DOOR_STYLE[look]);
    const rolledInsert = doorStyle === 'insert' ? pickU(uInsert, INSERT_KIND[look] ?? { none: 1 }) : 'none';
    const insertKind = rolledInsert;
    const drawerStyle = ['shaker', 'classic', 'provincial'].includes(look) ? pickU(uDrawerStyle, { framed: 0.6, slab: 0.4 }) : 'slab';
    const common = {
      construction, gap, edge, reveal, frameWidth: Math.max(lerp([0.018, 0.025], uFrame), shape.panel), frontThickness, frontBevel: lerp([0.003, 0.005], uBevel),
      insertKind, drawerStyle, doorFrameWidth: lerp(doorFrameRange, uDoorFrame), grainMode: 'classic',
    };
    if (sliding) {
      const mirrored = look === 'flush' && rolledInsert === 'mirror';
      const slideOpen = look !== 'barn' && !mirrored && uSlide < SLIDE_CHANCE ? lerp([0.35, 0.8], uOpen) : 0;
      const split = look === 'flush' ? pickU(uPaneSplit, PANE_SPLIT) : [1];
      const latticeCols = look === 'shoji' ? 2 + Math.min(1, Math.floor(uColumns * 2)) : 0;
      const latticeRows = look === 'shoji' ? 4 + Math.min(2, Math.floor(uRows * 3)) : 0;
      const shown = slideOpen > 0 && rolledInsert !== 'paper' ? 'none' : rolledInsert;
      let paneMaterials = split.map(() => 'front');
      if (shown !== 'none' && look === 'flush') {
        if (split.length === 1) paneMaterials = ['insert'];
        else if (split.length === 2) paneMaterials = split[0] >= split[1] ? ['front', 'insert'] : ['insert', 'front'];
        else paneMaterials = ['front', 'insert', 'front'];
      }
      const trackKind = pickU(uTrack, TRACK_KIND[look]);
      return {
        ...NEUTRAL_FRONTS,
        ...common,
        insertKind: shown,
        template: 'SL',
        doorStyle,
        mirrorDoors: mirrored ? 'panes' : 'none',
        slideOpen,
        slidePanel: 1,
        slideDir: shape.leafCount === 3 ? pickU(uSlideDir, { left: 0.5, right: 0.5 }) : 'left',
        overlap: lerp([0.03, 0.06], uOverlap),
        trackGap: lerp([0.006, 0.01], uTrackGap),
        trackKind,
        paneSplit: split,
        paneMaterials,
        latticeCols,
        latticeRows,
        braceKind: look === 'barn' ? pickU(uBrace, { z: 0.5, x: 0.2, none: 0.3 }) : 'none',
        interiorVisible: slideOpen > 0,
        hasFronts: true,
      };
    }
    const template = pickU(uTemplate, TEMPLATE_WEIGHTS[style][shape.leafCount][look]);
    const topRowChance = style === 'hinged' && shape.height >= 2.1 ? TOP_ROW_CHANCE[look] : 0;
    const topRow = uTopRow < topRowChance ? lerp([0.35, 0.45], uRowH) : 0;
    const basePlan = WARDROBE_TEMPLATES[template].plan([uA, uB, uC, uD], shape.width);
    const plan = topRow ? topRowPlan(basePlan, topRow) : basePlan;
    let mirrorDoors = 'none';
    if (style === 'hinged' && look === 'modern' && shape.leafCount >= 3 && uMirror < 0.25) mirrorDoors = 'one';
    if (style === 'armoire' && shape.leafCount === 3 && insertKind !== 'mirror') mirrorDoors = 'centre';
    if (mirrorDoors === 'centre') doorStyle = 'insert';
    const partial = { ...shape, ...base, ...common, style, look, template, plan, doorStyle };
    const openBay = wardrobeLayout(partial).layout.open.length > 0;
    if (openBay) mirrorDoors = 'none';
    const hiddenInsert = (openBay && insertKind !== 'paper') || (mirrorDoors === 'centre' && insertKind !== 'mirror');
    const hatShelf = openBay && uHat < 0.5;
    return {
      ...common,
      insertKind: hiddenInsert ? 'none' : insertKind,
      template,
      plan,
      topRow,
      doorStyle,
      mirrorDoors,
      openBay,
      hatShelf,
      hatShelfDrop: hatShelf ? lerp([0.22, 0.3], uHatDrop) : 0,
      slideOpen: 0,
      slidePanel: 0,
      slideDir: 'left',
      overlap: 0,
      trackGap: 0,
      trackKind: 'none',
      paneSplit: [1],
      paneMaterials: ['front'],
      latticeCols: 0,
      latticeRows: 0,
      braceKind: 'none',
      interiorVisible: openBay,
      hasFronts: true,
    };
  });
}

const HANDLE_WEIGHTS = {
  modern: { bar: 0.55, groove: 0.15, cutout: 0.25, none: 0.05 },
  midcentury: { lip: 0.35, bar: 0.3, knob: 0.2, tab: 0.15 },
  shaker: { knob: 0.6, bar: 0.2, ring: 0.2 },
  classic: { knob: 0.4, ring: 0.3, bar: 0.3 },
  provincial: { ring: 0.55, knob: 0.45 },
  cottage: { knob: 0.75, bar: 0.25 },
  flush: { lip: 0.5, cutout: 0.25, bar: 0.25 },
  shoji: { cutout: 0.6, groove: 0.4 },
  barn: { bar: 0.7, ring: 0.3 },
};
const PROJECTION = { knob: [0.022, 0.03], bar: [0.025, 0.035], cup: [0.02, 0.026], tab: [0.01, 0.014], lip: [0.012, 0.02] };

const NEUTRAL_HARDWARE = {
  doorHandle: 'none', drawerHandle: 'none', handleY: 0, barLength: 0, barProfile: 'round', knobDiameter: 0, ringDiameter: 0, projection: 0, cupWidth: 0,
  cutoutWidth: 0, cutoutHeight: 0, lipFraction: 0, tabLength: 0, doorInset: 0, vPos: 'centre',
};

function generateHardware(g, style, look, hasFronts) {
  return g.roll('hardware', (r) => {
    const [uKind, uHeight, uBar, uProfile, uKnob, uRing, uProj, uCutW, uCutH, uTab, uInset, uVPos, uCup, uCupWidth] = draws(r, 14);
    if (!hasFronts) return { ...NEUTRAL_HARDWARE };
    const doorHandle = pickU(uKind, HANDLE_WEIGHTS[look]);
    const cupped = (look === 'shaker' || look === 'cottage') && (doorHandle === 'knob' || doorHandle === 'bar') && uCup < 0.3;
    const drawerHandle = cupped ? 'cup' : doorHandle;
    const longBars = look === 'modern' || look === 'barn';
    const projectionRange = PROJECTION[drawerHandle];
    return {
      doorHandle,
      drawerHandle,
      handleY: lerp([0.95, 1.15], uHeight),
      barLength: lerp(longBars ? [0.29, 0.61] : [0.16, 0.29], uBar),
      barProfile: longBars ? pickU(uProfile, { square: 0.4, round: 0.6 }) : 'round',
      knobDiameter: lerp([0.032, 0.042], uKnob),
      ringDiameter: lerp([0.05, 0.065], uRing),
      projection: projectionRange ? lerp(projectionRange, uProj) : 0,
      cupWidth: lerp([0.076, 0.096], uCupWidth),
      cutoutWidth: lerp([0.14, 0.2], uCutW),
      cutoutHeight: lerp([0.035, 0.045], uCutH),
      lipFraction: 1,
      tabLength: lerp([0.05, 0.075], uTab),
      doorInset: lerp([0.035, 0.06], uInset),
      vPos: ['cutout', 'groove', 'lip'].includes(drawerHandle) ? 'top' : pickU(uVPos, { centre: 0.8, top: 0.2 }),
    };
  });
}

function generatePalette(g) {
  return g.roll('palette', (r) => {
    const paint = paintColor(r);
    const accent = accentColor(r, paint);
    return { paint: paint.hex, accent: accent.hex };
  });
}

export const WOOD_BIAS = {
  modern: { oak: 0.35, birch: 0.35, walnut: 0.2, honey: 0.1 },
  midcentury: { walnut: 0.45, honey: 0.25, oak: 0.15, cherry: 0.15 },
  shaker: { oak: 0.35, cherry: 0.3, walnut: 0.15, mahogany: 0.1, honey: 0.1 },
  classic: { oak: 0.35, cherry: 0.3, walnut: 0.15, mahogany: 0.1, honey: 0.1 },
  provincial: { oak: 0.4, honey: 0.3, cherry: 0.2, walnut: 0.1 },
  cottage: { birch: 0.4, oak: 0.3, honey: 0.3 },
  flush: { birch: 0.35, honey: 0.3, oak: 0.25, walnut: 0.1 },
  shoji: { birch: 0.35, honey: 0.3, oak: 0.25, walnut: 0.1 },
  barn: { oak: 0.35, walnut: 0.3, honey: 0.2, mahogany: 0.15 },
  aframe: { oak: 0.35, honey: 0.35, birch: 0.3 },
  turned: { walnut: 0.35, mahogany: 0.25, cherry: 0.25, oak: 0.15 },
  tube: { oak: 0.5, walnut: 0.5 },
  pipe: { oak: 0.5, walnut: 0.5 },
};
const BODY_FINISH = {
  modern: { wood: 0.45, painted: 0.55 }, midcentury: { wood: 0.85, painted: 0.15 }, shaker: { wood: 0.45, painted: 0.55 },
  flush: { wood: 0.4, painted: 0.6 }, shoji: { wood: 0.85, painted: 0.15 }, barn: { wood: 0.8, painted: 0.2 },
  classic: { wood: 0.85, painted: 0.15 }, provincial: { wood: 0.6, painted: 0.4 }, cottage: { wood: 0.15, painted: 0.85 },
};
const HARDWARE_WEIGHTS = {
  modern: { metal: 0.35, black: 0.35, brass: 0.2, white: 0.1 },
  midcentury: { brass: 0.35, wood: 0.25, black: 0.2, metal: 0.2 },
  shaker: { wood: 0.55, black: 0.2, brass: 0.15, white: 0.1 },
  classic: { brass: 0.4, black: 0.3, wood: 0.2, metal: 0.1 },
  provincial: { brass: 0.45, black: 0.3, metal: 0.15, white: 0.1 },
  cottage: { wood: 0.35, black: 0.3, brass: 0.2, white: 0.15 },
  flush: { metal: 0.5, black: 0.5 },
  shoji: { black: 0.5, metal: 0.5 },
  barn: { black: 1 },
};
const CONTRAST_SWAP = { black: ['metal', 'white', 'brass'], metal: ['black', 'brass', 'white'], brass: ['black', 'white', 'metal'], white: ['black', 'metal', 'brass'], wood: ['brass', 'black', 'white', 'metal'], leather: ['brass', 'black', 'white', 'metal'] };
const MIN_HARDWARE_CONTRAST = 0.3;
const PALE_BODY = 0.75;
const MIN_FRONT_LIGHTNESS = 0.35;
const MIN_FRONT_GAP = 0.1;
const DARK_WOOD = 0.46;
const BARN_LIFT = 0.26;
const DARK_PAINT = 0.35;
const DARK_FRONT = 0.45;
const FRONT_LIFT = 0.07;
const GRAIN_WEIGHTS = { fine: 0.3, plain: 0.7 };

function frontFinishWeights(look, bodyFinish) {
  const wood = bodyFinish === 'wood';
  if (look === 'modern') return wood ? { match: 0.5, accent: 0.3, painted: 0.2 } : { match: 0.7, accent: 0.3 };
  if (look === 'midcentury') return wood ? { match: 0.75, painted: 0.25 } : { match: 1 };
  if (look === 'flush') return wood ? { match: 0.55, accent: 0.25, painted: 0.2 } : { match: 0.7, accent: 0.3 };
  if (look === 'shoji') return { match: 1 };
  if (look === 'barn') return { match: 0.5, metal: 0.5 };
  return { match: 0.85, accent: 0.15 };
}

function baseFinishWeights(look, baseKind) {
  if (baseKind === 'legs' || baseKind === 'frameLegs') {
    return { midcentury: { body: 0.7, black: 0.3 }, modern: { black: 0.5, body: 0.5 }, cottage: { body: 0.6, paint: 0.2, black: 0.2 }, barn: { black: 0.6, metal: 0.4 } }[look];
  }
  return { body: 1 };
}

const FOLD_ORDER = [
  ['base', (roles) => (roles.hardware && ['black', 'metal'].includes(keyKind(roles.hardware)) && keyKind(roles.body) !== 'wood' ? roles.hardware : roles.body)],
  ['crown', 'body'],
  ['insert', 'front'],
];

function lightnessOf(k) {
  return oklch(keyColor(k)).L;
}

function chooseHardware(first, keys, frontKey) {
  const frontL = lightnessOf(frontKey);
  const contrast = (name) => Math.abs(lightnessOf(keys[name]) - frontL);
  if (contrast(first) >= MIN_HARDWARE_CONTRAST) return first;
  const options = [...CONTRAST_SWAP[first], ...Object.keys(keys)].filter((name) => keys[name]);
  if (frontL < DARK_FRONT) options.sort((x, y) => (x === 'metal') - (y === 'metal'));
  const fit = options.find((name) => contrast(name) >= MIN_HARDWARE_CONTRAST);
  return fit ?? options.reduce((best, name) => (contrast(name) > contrast(best) ? name : best), options[0]);
}

function generateFinish(g, ctx) {
  const { style, look, base, fronts, hardware, palette } = ctx;
  const f = g.roll('finish', (r) => {
    const [uBody, uFront, uCrown] = draws(r, 3);
    const wood = pickWood(r, { weights: WOOD_BIAS[look] });
    const uGrain = r.next();
    const [uHw, uHwJitter] = draws(r, 2);
    const leather = pickLeather(r);
    const [uBase, uSheen, uFrame, uRail, uShelf, uMirror, uInsert, uMetal] = draws(r, 8);
    return { uBody, uFront, uCrown, wood, uGrain, uHw, uHwJitter, leather, uBase, uSheen, uFrame, uRail, uShelf, uMirror, uInsert, uMetal };
  });
  const woodHex = hsl(f.wood.h, f.wood.s, f.wood.l);
  const brass = capSaturation(0.11, 0.42 + (f.uHwJitter - 0.5) * 0.08, 0.5 + (f.uHwJitter - 0.5) * 0.06).hex;
  const black = key('black', FRAME_COLORS.black);
  const metal = key('metal', FRAME_COLORS.metal);
  const decor = fronts.interiorVisible ? key('decor', '#ffffff') : null;
  const paintSheen = 0.45 + f.uSheen * 0.35;
  const mirrorHex = shade(swatch(FRAME_COLORS.metal), 0.22 + (f.uMirror - 0.5) * 0.06).hex;
  const empty = {
    bodyFinish: 'none', frontFinish: 'none', crownFinish: 'match', hardwareFinish: 'none', baseFinish: 'none', rackFrameFinish: 'none', railFinish: 'none',
    rackShelfFinish: 'none', mirrorColor: null, bodyColor: null, frontColor: null, crownColor: null, hardwareColor: null, baseColor: null, insertColor: null,
    frameColor: null, railColor: null,
  };
  const colourOf = (roles, name) => (roles[name] ? keyColor(roles[name]) : null);
  const finishOf = (roles, extra) => {
    const used = usedRoleKeys(roles);
    const woodUsed = used.some((k) => keyKind(k) === 'wood');
    return {
      ...empty,
      ...extra,
      woodName: woodUsed ? f.wood.name : null,
      leatherName: f.leather.name,
      grain: woodUsed ? (f.wood.l < DARK_WOOD ? 'fine' : pickU(f.uGrain, GRAIN_WEIGHTS)) : 'none',
      paintSheen,
      bodyColor: colourOf(roles, 'body'),
      frontColor: colourOf(roles, 'front'),
      crownColor: colourOf(roles, 'crown'),
      hardwareColor: colourOf(roles, 'hardware'),
      baseColor: colourOf(roles, 'base'),
      insertColor: colourOf(roles, 'insert'),
      frameColor: colourOf(roles, 'frame'),
      railColor: colourOf(roles, 'rail'),
      roles,
    };
  };
  if (isRack(style)) {
    const frameKind = { tube: pickU(f.uFrame, { black: 0.45, metal: 0.35, brass: 0.2 }), pipe: 'black', aframe: 'wood', turned: 'wood' }[look];
    const keyOf = { black, metal, brass: key('brass', brass), wood: key('wood', woodHex) };
    const railKind = { tube: frameKind, pipe: frameKind, aframe: pickU(f.uRail, { wood: 0.5, brass: 0.5 }), turned: pickU(f.uRail, { wood: 0.6, brass: 0.4 }) }[look];
    const shelfKind = look === 'tube' ? pickU(f.uShelf, { wood: 0.7, frame: 0.3 }) : 'wood';
    const frame = keyOf[frameKind];
    const roles = {
      body: null, front: null, hardware: null, crown: null, base: null, insert: null, mirror: null, frame, rail: keyOf[railKind],
      shelf: shelfKind === 'frame' ? frame : keyOf.wood, decor,
    };
    return finishOf(roles, {
      bodyFinish: frameKind === 'wood' ? 'wood' : 'metal', rackFrameFinish: frameKind, railFinish: railKind, rackShelfFinish: shelfKind,
    });
  }
  const bodyFinish = pickU(f.uBody, BODY_FINISH[look]);
  const frontFinish = pickU(f.uFront, frontFinishWeights(look, bodyFinish));
  let crownFinish = bodyFinish === 'painted' ? pickU(f.uCrown, { wood: 0.4, match: 0.6 }) : 'match';
  const bodyKey = bodyFinish === 'wood' ? key('wood', woodHex) : key('solid', palette.paint);
  const bodyL = oklch(keyColor(bodyKey)).L;
  const apartFromBody = (c) => Math.abs(oklch(c.hex).L - bodyL) >= MIN_FRONT_GAP;
  const legible = (hex, apart) => {
    let c = swatch(hex);
    if (c.l < MIN_FRONT_LIGHTNESS) c = swatch(shade(c, MIN_FRONT_LIGHTNESS - c.l).hex);
    if (!apart || apartFromBody(c)) return c.hex;
    const sign = bodyL >= 0.6 ? -1 : 1;
    for (const direction of [sign, -sign]) {
      for (let step = 1; step <= 8; step++) {
        const moved = swatch(shade(c, direction * 0.05 * step).hex);
        if (moved.l >= MIN_FRONT_LIGHTNESS && apartFromBody(moved)) return moved.hex;
      }
    }
    return c.hex;
  };
  const accentHex = legible(bodyFinish === 'painted' ? shade(swatch(palette.paint), bodyL < 0.45 ? 0.2 : -0.18).hex : palette.accent, true);
  const barnFront = key('solid', shade(swatch(FRAME_COLORS.black), BARN_LIFT).hex);
  const plainFrontKey = { match: bodyKey, painted: key('solid', legible(palette.paint, bodyFinish === 'painted')), accent: key('solid', accentHex), metal: barnFront }[frontFinish];
  const darkPaintMatch = frontFinish === 'match' && bodyFinish === 'painted' && bodyL < DARK_PAINT;
  const frontKey = darkPaintMatch ? key('solid', shade(swatch(palette.paint), FRONT_LIFT).hex) : plainFrontKey;
  const crownKey = crownFinish === 'wood' ? key('wood', woodHex) : bodyKey;
  const hardwareKinds = fronts.hasFronts && hardware.drawerHandle !== 'none' && hardware.drawerHandle !== 'cutout' && hardware.drawerHandle !== 'groove';
  const leatherBase = swatch(f.leather.hex);
  const frontL = swatch(keyColor(frontKey)).l;
  const leatherHex = Math.abs(leatherBase.l - frontL) < 0.2 ? shade(leatherBase, frontL < 0.45 ? 0.22 : -0.12).hex : f.leather.hex;
  const keys = {
    brass: key('brass', brass), black, metal, white: key('white', FRAME_COLORS.white), leather: key('leather', leatherHex),
    wood: keyKind(frontKey) === 'wood' ? frontKey : key('wood', woodHex),
  };
  let hardwareFinish = 'none';
  if (hardwareKinds) {
    const picked = pickU(f.uHw, HARDWARE_WEIGHTS[look]);
    const handle = hardware.drawerHandle;
    let first = picked;
    if (handle === 'lip') first = look === 'flush' ? 'metal' : keyKind(frontKey) === 'wood' ? 'wood' : 'brass';
    if (handle === 'tab') first = 'leather';
    if (first === 'metal' && lightnessOf(frontKey) < DARK_FRONT) first = 'brass';
    hardwareFinish = chooseHardware(first, keys, frontKey);
  } else if (fronts.hasFronts && hardware.drawerHandle !== 'none') hardwareFinish = 'front';
  const hardwareKey = hardwareKinds ? keys[hardwareFinish] : null;
  const baseFinish = pickU(f.uBase, baseFinishWeights(look, base.baseKind));
  const bodySwatch = swatch(keyColor(bodyKey));
  const paleBody = baseFinish === 'body' && bodyFinish === 'painted' && bodySwatch.l > PALE_BODY;
  const baseKey = { body: paleBody ? key('solid', shade(bodySwatch, -0.22).hex) : bodyKey, black, metal, paint: key('solid', palette.paint) }[baseFinish];
  const cane = capSaturation(0.11, 0.32, 0.7 + (f.uInsert - 0.5) * 0.08).hex;
  const paper = shade(swatch(FRAME_COLORS.white), -0.04).hex;
  const insertKey = {
    cane: key('cane', cane), accent: key('solid', harmoniousSecondary(swatch(palette.paint), 'analogous').hex), paint: key('solid', palette.paint), paper: key('paper', paper), mirror: key('mirror', mirrorHex), none: null,
  }[fronts.insertKind];
  const mirrorKey = fronts.mirrorDoors !== 'none' ? key('mirror', mirrorHex) : null;
  const rolled = { body: bodyKey, front: frontKey, hardware: hardwareKey, crown: crownKey, base: baseKey, insert: insertKey, mirror: mirrorKey, frame: null, rail: null, shelf: null, decor };
  const { roles, folded } = foldRoles(rolled, FOLD_ORDER);
  if (folded.includes('crown')) crownFinish = 'match';
  return finishOf(roles, {
    bodyFinish, frontFinish, crownFinish, hardwareFinish, baseFinish, mirrorColor: fronts.mirrorDoors !== 'none' || fronts.insertKind === 'mirror' ? mirrorHex : null,
  });
}

const CLOTHES_MOOD = { capsule: 0.3, boutique: 0.3, lived: 0.4 };
const CLOTHES_MOOD_RACK = { capsule: 0.275, boutique: 0.45, lived: 0.275 };
const DENSITY = { capsule: [0.35, 0.55], boutique: [0.5, 0.7], lived: [0.7, 0.95] };
const SORT = { capsule: { colour: 0.6, length: 0.4 }, boutique: { colour: 0.7, length: 0.3 }, lived: { none: 0.6, length: 0.4 } };
const HANGER = { wood: 0.4, black: 0.25, chrome: 0.2, white: 0.15 };
const SHELF_MOOD = { boxes: 0.35, baskets: 0.25, folded: 0.25, empty: 0.15 };
const FABRIC_COUNT = 5;

const NEUTRAL_CLOTHES = {
  clothesMood: 'none', fillSeed: 0, density: 0, sortBy: 'none', hangerKind: 'none', hangerColor: null, garmentColors: [], accentGarment: null,
  shelfMood: 'empty', garmentCount: 0, kindsSummary: {},
};

function generateClothes(g, style, look, hasShelf, interiorVisible) {
  return g.roll('clothes', (r) => {
    const uMood = r.next();
    const fillSeed = r.int(0, 2147483647);
    const [uDensity, uSort, uHanger] = draws(r, 3);
    const hangerWood = pickWood(r);
    const uFabric = r.next();
    const clothesMood = pickU(uMood, isRack(style) && (look === 'tube' || look === 'pipe') ? CLOTHES_MOOD_RACK : CLOTHES_MOOD);
    const fabricMood = clothesMood === 'capsule' ? 'neutral' : clothesMood === 'boutique' ? 'muted' : uFabric < 0.7 ? 'muted' : 'bold';
    const colours = Array.from({ length: FABRIC_COUNT }, () => fabricColor(r, { mood: fabricMood }));
    const accent = accentColor(r, colours[0]);
    const uShelfMood = r.next();
    if (!interiorVisible) return { ...NEUTRAL_CLOTHES };
    const hangerKind = pickU(uHanger, HANGER);
    const hangerColor = { wood: hsl(hangerWood.h, hangerWood.s, hangerWood.l), black: FRAME_COLORS.black, chrome: FRAME_COLORS.metal, white: FRAME_COLORS.white }[hangerKind];
    return {
      clothesMood,
      fillSeed,
      density: lerp(DENSITY[clothesMood], uDensity),
      sortBy: pickU(uSort, SORT[clothesMood]),
      hangerKind,
      hangerColor,
      garmentColors: colours.map((c) => c.hex),
      accentGarment: accent.hex,
      shelfMood: hasShelf ? pickU(uShelfMood, SHELF_MOOD) : 'empty',
      garmentCount: 0,
      kindsSummary: {},
    };
  });
}

export function generateWardrobeParams(g) {
  const style = rollStyle(g, STYLE_WEIGHTS);
  const look = rollCycle(g, 'look', LOOKS[style]);
  const shape = generateShape(g, style, look);
  const base = generateBase(g, style, look, shape);
  const fronts = generateFronts(g, style, look, shape, base);
  const hardware = generateHardware(g, style, look, fronts.hasFronts);
  const palette = generatePalette(g);
  const finish = generateFinish(g, { style, look, shape, base, fronts, hardware, palette });
  const hasShelf = fronts.hatShelf || base.rackShelf;
  const clothes = generateClothes(g, style, look, hasShelf, fronts.interiorVisible);
  const params = { seed: g.seed, type: 'wardrobe', style, look, ...shape, ...base, ...fronts, ...hardware, ...palette, ...finish, ...clothes };
  const { garments } = clothesLayout(params);
  const records = garments.flat();
  params.garmentCount = records.length;
  params.kindsSummary = kindsSummary(garments);
  return params;
}

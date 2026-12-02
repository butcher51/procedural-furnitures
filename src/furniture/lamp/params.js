import { hsl, pickWood, STONE_TONES, FRAME_COLORS } from '../../core/color.js';
import { accentColor, capSaturation, fabricColor, harmoniousSecondary, hexToHsl, paintColor, shade, swatch, warmWhite } from '../../core/palette.js';
import { rollStyle, weightedPick } from '../../core/rng.js';
import { clamp, lerp } from '../../core/math.js';
import { ARC_HANG, BARE_HEIGHT, CAP_R, solveArmPose, mm } from './layout.js';

const PALE_BODY = 0.6;
const DARK_PLINTH = 0.3;
export const STYLE_WEIGHTS = { table: 0.28, floor: 0.22, task: 0.16, arc: 0.14, pendant: 0.2 };

const at = (u) => ({ next: () => u });
const pickU = (u, weights) => weightedPick(at(u), weights);
const draws = (r, n) => Array.from({ length: n }, () => r.next());
const U = (u, range) => mm(lerp(range, u));

const FORM_WEIGHTS = {
  table: { classic: 0.65, mushroom: 0.15, globe: 0.2 },
  floor: { pole: 0.4, tripod: 0.25, column: 0.15, torchiere: 0.2 },
};

const FIXED_FORM = { task: 'balanced', arc: 'arc', pendant: 'hanging' };

const SHADE_KIND_WEIGHTS = {
  classic: { drum: 0.32, empire: 0.3, bell: 0.22, coolie: 0.16 },
  floorShade: { drum: 0.45, empire: 0.35, bell: 0.2 },
  arc: { dome: 0.55, globe: 0.2, drum: 0.25 },
  pendant: { dome: 0.28, cone: 0.15, bell: 0.14, globe: 0.15, drum: 0.13, bare: 0.15 },
};

function shadeKindFor(style, form, u) {
  if (style === 'table') return form === 'mushroom' ? 'dome' : form === 'globe' ? 'globe' : pickU(u, SHADE_KIND_WEIGHTS.classic);
  if (style === 'floor') return form === 'torchiere' ? 'bowl' : pickU(u, SHADE_KIND_WEIGHTS.floorShade);
  if (style === 'task') return 'cone';
  return pickU(u, style === 'arc' ? SHADE_KIND_WEIGHTS.arc : SHADE_KIND_WEIGHTS.pendant);
}

const HEIGHT_RANGE = {
  classic: [0.5, 0.78], mushroom: [0.4, 0.55], globe: [0.4, 0.62], pole: [1.4, 1.75], tripod: [1.4, 1.75], column: [1.4, 1.75],
  torchiere: [1.65, 1.85], balanced: [0.4, 0.7], arc: [1.9, 2.25], hanging: [1.85, 2.05],
};

const RADIUS_RANGE = {
  mushroom: [0.17, 0.24], globe: [0.11, 0.17], floor: [0.17, 0.25], bowl: [0.17, 0.23], cone: [0.065, 0.085],
  arcDome: [0.15, 0.24], arcGlobe: [0.13, 0.19], arcDrum: [0.18, 0.24],
  peDome: [0.15, 0.27], peCone: [0.1, 0.18], peBell: [0.13, 0.22], peGlobe: [0.12, 0.2], peDrum: [0.18, 0.27],
};

function shadeRadiusFor(style, form, kind, height, u) {
  if (kind === 'bare') return 0;
  if (style === 'table') {
    if (form === 'classic') return mm(clamp(0.5 * lerp([0.8, 1.25], u) * height * 0.55, 0.13, 0.24));
    return U(u, RADIUS_RANGE[form]);
  }
  if (style === 'floor') return U(u, kind === 'bowl' ? RADIUS_RANGE.bowl : RADIUS_RANGE.floor);
  if (style === 'task') return U(u, RADIUS_RANGE.cone);
  const key = (style === 'arc' ? 'arc' : 'pe') + kind[0].toUpperCase() + kind.slice(1);
  return U(u, RADIUS_RANGE[key]);
}

function shadeHeightFor(style, form, kind, height, R, u) {
  if (kind === 'bare') return 0;
  if (kind === 'globe') return mm(1.9 * R);
  if (style === 'table' && form === 'classic') {
    if (kind === 'coolie') return mm(Math.max(R * lerp([0.55, 0.75], u), 0.15));
    return mm(Math.max(height * lerp([0.3, 0.42], u), 0.6 * R));
  }
  if (style === 'table') return mm(R * lerp([0.55, 0.8], u));
  if (style === 'floor') return kind === 'bowl' ? mm(R * lerp([0.3, 0.45], u)) : U(u, [0.26, 0.38]);
  if (style === 'task') return U(u, [0.15, 0.2]);
  if (kind === 'dome') return mm(R * lerp([0.55, 0.85], u));
  if (kind === 'cone') return mm(R * lerp([0.9, 1.4], u));
  if (kind === 'bell') return mm(R * lerp([0.8, 1.2], u));
  return U(u, [0.2, 0.3]);
}

const TOP_RATIO = { drum: [0.88, 1], empire: [0.5, 0.65], bell: [0.45, 0.6], coolie: [0.18, 0.3], cone: [0.15, 0.25] };

function topRatioFor(kind, R, u) {
  if (kind === 'bare') return 0;
  if (kind === 'bowl') return 1;
  if (kind === 'dome' || kind === 'globe') return mm(CAP_R / R);
  return U(u, TOP_RATIO[kind]);
}

function generateShape(g, style, dna) {
  return g.roll('shape', (r) => {
    const [uForm, uKind, uHeight, uR, uH, uTop, uPleat, uPleatCount, uReach, uArmA, uArmB, uDrop, uStandH, uStandW, uStandD] = draws(r, 15);
    const form = FIXED_FORM[style] ?? pickU(uForm, FORM_WEIGHTS[style]);
    const shadeKind = shadeKindFor(style, form, uKind);
    const tableStandHeight = U(uStandH, [0.52, 0.66]);
    let height = U(uHeight, HEIGHT_RANGE[form]);
    if (style === 'table' && form === 'classic') height = mm(Math.min(height, 1.39 - tableStandHeight));
    const shadeBottomR = shadeRadiusFor(style, form, shadeKind, height, uR);
    const shadeHeight = shadeHeightFor(style, form, shadeKind, height, shadeBottomR, uH);
    const shadeTopRatio = topRatioFor(shadeKind, shadeBottomR, uTop);
    const pleatChance = style === 'table' && form === 'classic' ? 0.22 : style === 'floor' && form !== 'torchiere' ? 0.1 : 0;
    const pleatable = shadeKind === 'drum' || shadeKind === 'empire';
    const pleated = pleatable && pleatChance > 0 && uPleat < pleatChance;
    const pleatCount = pleated ? 12 + Math.floor(uPleatCount * 7) : 0;
    if (style === 'task') height = 0;
    if (style === 'arc') height = mm(Math.max(height, 1.4 + ARC_HANG + shadeHeight + 0.02));
    const reach = style === 'arc' ? mm(Math.min(U(uReach, [1.0, 1.45]), 1.95 - 0.22 - shadeBottomR)) : 0;
    const lowerArm = style === 'task' ? U(uArmA, [0.26, 0.34]) : 0;
    const upperArm = style === 'task' ? U(uArmB, [0.26, 0.34]) : 0;
    const standOff = dna?.stand === 'none';
    const stand = style === 'pendant' ? 'gantry' : (style === 'table' || style === 'task') && !standOff ? 'plinth' : 'none';
    let drop = 0;
    if (style === 'pendant') {
      const canopyBottom = height - 0.04 - 0.025;
      const hang = shadeKind === 'bare' ? BARE_HEIGHT : shadeHeight;
      drop = mm(clamp(U(uDrop, [0.3, 0.75]), 0.3, Math.max(0.3, canopyBottom - hang - 0.75)));
    }
    let standHeight = 0;
    let standWidth = 0;
    let standDepth = 0;
    if (stand === 'plinth' && style === 'table') {
      standHeight = tableStandHeight;
      standWidth = mm(clamp(2 * shadeBottomR + lerp([0.04, 0.12], uStandW), 0.36, 0.62));
      standDepth = standWidth;
    } else if (stand === 'plinth') {
      standHeight = U(uStandH, [0.7, 0.75]);
      standWidth = U(uStandW, [0.48, 0.62]);
      standDepth = mm(clamp(0.7 * (lowerArm + upperArm) + 0.12, 0.42, 0.6));
    } else if (stand === 'gantry') {
      standHeight = height;
      standWidth = mm(clamp(2 * Math.max(shadeBottomR, 0.12) + lerp([0.36, 0.6], uStandW), 0.8, 1.3));
      standDepth = U(uStandD, [0.42, 0.52]);
    }
    return {
      form, shadeKind, height, shadeBottomR, shadeHeight, shadeTopRatio, pleated, pleatCount, reach, lowerArm, upperArm, drop,
      stand, standHeight, standWidth, standDepth,
    };
  });
}

const BASE_KIND_WEIGHTS = {
  classic: { jar: 0.28, gourd: 0.15, column: 0.25, candlestick: 0.16, stack: 0.16 },
  globe: { column: 0.5, stack: 0.3, block: 0.2 },
  pole: { disc: 0.6, cross: 0.2, tripodFoot: 0.2 },
  torchiere: { disc: 0.7, tripodFoot: 0.3 },
  balanced: { disc: 0.6, block: 0.4 },
  arc: { block: 0.8, disc: 0.2 },
  hanging: { cord: 0.7, rod: 0.3 },
};

const BODY_RADIUS = { jar: [0.07, 0.14], gourd: [0.07, 0.14], column: [0.04, 0.08], block: [0.05, 0.08], candlestick: [0.025, 0.04], stack: [0.05, 0.1], trumpet: [0.08, 0.12] };

function baseKindFor(style, form, u) {
  if (style === 'table') return form === 'mushroom' ? 'trumpet' : pickU(u, BASE_KIND_WEIGHTS[form]);
  if (style === 'floor') {
    if (form === 'tripod') return 'legs';
    if (form === 'column') return 'turned';
    return pickU(u, BASE_KIND_WEIGHTS[form]);
  }
  return pickU(u, BASE_KIND_WEIGHTS[FIXED_FORM[style]]);
}

const NEUTRAL_BASE = {
  bodyHeight: 0, bodyRadius: 0, footRatio: 0, neckRatio: 0, bulge: 0, bodySides: 0, stemRadius: 0, baseRadius: 0, baseHeight: 0,
  legCount: 0, legHeight: 0, legThickness: 0, legSides: 0, legTaper: 0, legSplay: 0, blockWidth: 0, blockDepth: 0, blockHeight: 0,
  lowerTilt: 0, upperAngle: 0, headTilt: 0, armYaw: 0, armPose: null, canopyRadius: 0,
};

function fitterFor(p, uFitter) {
  if (p.shadeKind === 'bare') return { fitter: 'none', finialKind: 'none' };
  const standingHarp = (p.style === 'table' && p.form === 'classic') || (p.style === 'floor' && p.form !== 'torchiere');
  if (standingHarp) return { fitter: 'harp', finialKind: pickU(uFitter, { orb: 0.5, cap: 0.3, none: 0.2 }) };
  if ((p.style === 'arc' || p.style === 'pendant') && p.shadeKind === 'drum') return { fitter: 'spider', finialKind: 'none' };
  return { fitter: 'neck', finialKind: 'none' };
}

function tableBase(p, u) {
  const shadeBottom = p.height - p.shadeHeight;
  const base = { ...NEUTRAL_BASE };
  const gap = p.form === 'classic' ? lerp([-0.03, 0.04], u.neckGap) : 0;
  base.bodyHeight = mm(p.form === 'globe' ? p.height - p.shadeHeight : shadeBottom - gap);
  const kind = u.kind;
  let radius = lerp(BODY_RADIUS[kind], u.bodyR);
  if (kind === 'jar' || kind === 'gourd') radius = Math.max(radius, (p.shadeBottomR - 0.06) / 2.2);
  radius = Math.min(radius, p.shadeBottomR - 0.03);
  if (kind === 'jar') radius = Math.min(radius, 0.5 * base.bodyHeight);
  base.bodyRadius = mm(radius);
  base.footRatio = U(u.foot, [0.5, 0.8]);
  base.neckRatio = U(u.neck, [0.25, 0.45]);
  base.bulge = mm(u.bulge);
  base.bodySides = kind === 'column' ? (u.sides < 0.35 ? 4 : 10) : kind === 'candlestick' ? 8 : kind === 'block' ? 0 : 12 + Math.floor(u.sides * 3);
  base.stemRadius = U(u.stem, [0.008, 0.012]);
  return base;
}

function floorBase(p, u) {
  const base = { ...NEUTRAL_BASE };
  const shadeBottom = p.height - p.shadeHeight;
  base.stemRadius = U(u.stem, [0.01, 0.016]);
  if (u.kind === 'disc' || u.kind === 'cross' || u.kind === 'tripodFoot') {
    const range = u.kind === 'disc' ? [0.13, 0.18] : [0.16, 0.22];
    base.baseRadius = mm(Math.max(lerp(range, u.baseR), 0.6 * p.shadeBottomR));
    base.baseHeight = U(u.baseH, [0.02, 0.035]);
  } else if (u.kind === 'legs') {
    base.legCount = 3;
    base.legHeight = mm(Math.min(lerp([0.95, 1.2], u.hub), shadeBottom - 0.1));
    base.legThickness = U(u.legT, [0.024, 0.034]);
    base.legSides = 6;
    base.legTaper = U(u.foot, [0.65, 0.85]);
    base.legSplay = mm(Math.min(lerp([0.24, 0.34], u.legSplay), 0.35 * base.legHeight));
  } else {
    base.bodyRadius = U(u.bodyR, [0.03, 0.045]);
    base.baseRadius = mm(Math.max(lerp([0.13, 0.18], u.baseR), 0.6 * p.shadeBottomR));
    base.baseHeight = U(u.baseH, [0.02, 0.035]);
  }
  return base;
}

function taskBase(p, u) {
  const base = { ...NEUTRAL_BASE };
  base.stemRadius = U(u.stem, [0.005, 0.006]);
  if (u.kind === 'disc') {
    base.baseRadius = U(u.baseR, [0.08, 0.11]);
    base.baseHeight = U(u.baseH, [0.018, 0.03]);
  } else {
    base.blockWidth = U(u.blockW, [0.14, 0.18]);
    base.blockDepth = base.blockWidth;
    base.blockHeight = U(u.blockH, [0.03, 0.05]);
    base.baseHeight = base.blockHeight;
  }
  base.headTilt = U(u.head, [35, 75]);
  base.armYaw = U(u.yaw, [-25, 5]);
  const solved = solveArmPose({
    lowerArm: p.lowerArm,
    upperArm: p.upperArm,
    lowerTilt: lerp([5, 25], u.lower),
    upperAngle: lerp([20, 40], u.upper),
    headTilt: base.headTilt,
    armYaw: base.armYaw,
    shadeHeight: p.shadeHeight,
    shadeBottomR: p.shadeBottomR,
    footRadius: u.kind === 'disc' ? base.baseRadius : base.blockWidth * Math.SQRT1_2,
    footHeight: base.baseHeight,
    standWidth: p.stand === 'plinth' ? p.standWidth : 0,
    standDepth: p.stand === 'plinth' ? p.standDepth : 0,
  });
  base.lowerTilt = mm(solved.lowerTilt);
  base.upperAngle = mm(solved.upperAngle);
  base.armPose = solved.pose;
  return base;
}

function arcBase(p, u) {
  const base = { ...NEUTRAL_BASE };
  base.stemRadius = U(u.stem, [0.011, 0.016]);
  if (u.kind === 'block') {
    base.blockWidth = U(u.blockW, [0.3, 0.42]);
    base.blockDepth = U(u.blockD, [0.22, 0.32]);
    base.blockHeight = U(u.blockH, [0.2, 0.36]);
    base.baseHeight = base.blockHeight;
  } else {
    base.baseRadius = U(u.baseR, [0.18, 0.22]);
    base.baseHeight = U(u.baseH, [0.07, 0.1]);
  }
  return base;
}

function pendantBase(p, u) {
  const base = { ...NEUTRAL_BASE };
  base.stemRadius = u.kind === 'cord' ? 0.004 : U(u.stem, [0.006, 0.009]);
  base.canopyRadius = U(u.canopy, [0.045, 0.07]);
  return base;
}

function generateBase(g, p) {
  return g.roll('base', (r) => {
    const [uKind, uBodyR, uFoot, uNeck, uBulge, uSides, uStem, uBaseR, uBaseH, uLegSplay, uLegT, uHub, uBlockW, uBlockD, uBlockH, uLower, uUpper, uHead, uYaw, uSuspension, uCanopy, uFitter, uNeckGap] = draws(r, 23);
    const drawnKind = baseKindFor(p.style, p.form, p.style === 'pendant' ? uSuspension : uKind);
    const kind = p.shadeKind === 'coolie' && (drawnKind === 'column' || drawnKind === 'candlestick') ? 'jar' : drawnKind;
    const u = {
      kind, bodyR: uBodyR, foot: uFoot, neck: uNeck, bulge: uBulge, sides: uSides, stem: uStem, baseR: uBaseR, baseH: uBaseH,
      legSplay: uLegSplay, legT: uLegT, hub: uHub, blockW: uBlockW, blockD: uBlockD, blockH: uBlockH, lower: uLower, upper: uUpper,
      head: uHead, yaw: uYaw, canopy: uCanopy, neckGap: uNeckGap,
    };
    const builders = { table: tableBase, floor: floorBase, task: taskBase, arc: arcBase, pendant: pendantBase };
    const base = builders[p.style](p, u);
    return { baseKind: kind, ...base, ...fitterFor(p, uFitter) };
  });
}

function generatePalette(g) {
  return g.roll('palette', (r) => {
    const [uMood] = draws(r, 1);
    const fabricMood = pickU(uMood, { neutral: 0.55, muted: 0.35, bold: 0.1 });
    const shadeFabric = fabricColor(r, { mood: fabricMood });
    const paint = paintColor(r);
    const accent = accentColor(r, swatch(paint.hex));
    return { fabricMood, shadeFabric: shadeFabric.hex, paint: paint.hex, accent: accent.hex };
  });
}

const METAL_WEIGHTS = {
  task: { painted: 0.55, black: 0.2, white: 0.15, chrome: 0.1 },
  table: { painted: 0.6, white: 0.2, brass: 0.2 },
  arc: { chrome: 0.5, brass: 0.25, black: 0.25 },
  pendant: { painted: 0.4, black: 0.2, brass: 0.2, white: 0.1, chrome: 0.1 },
  bowl: { brass: 0.4, black: 0.4, white: 0.2 },
  floor: { black: 1 },
};

const BODY_WEIGHTS = {
  jar: { ceramic: 0.7, stone: 0.15, wood: 0.15 },
  gourd: { ceramic: 0.7, stone: 0.15, wood: 0.15 },
  stack: { ceramic: 0.7, stone: 0.15, wood: 0.15 },
  column: { wood: 0.35, ceramic: 0.25, brass: 0.2, stone: 0.2 },
  candlestick: { wood: 0.5, brass: 0.35, black: 0.15 },
  block: { wood: 0.6, stone: 0.4 },
  floorMetal: { black: 0.4, brass: 0.3, chrome: 0.2, white: 0.1 },
};

const METAL_NAMES = new Set(['brass', 'black', 'chrome', 'white', 'painted']);

function bodyFinishFor(p, u) {
  if (p.style === 'pendant') return 'none';
  if (p.style === 'task' || p.style === 'arc' || p.baseKind === 'trumpet') return 'match';
  if (p.style === 'floor') return p.baseKind === 'legs' || p.baseKind === 'turned' ? 'wood' : pickU(u, BODY_WEIGHTS.floorMetal);
  return pickU(u, BODY_WEIGHTS[p.baseKind]);
}

function shadeFinishFor(p, u) {
  const kind = p.shadeKind;
  if (kind === 'bare') return 'none';
  if (kind === 'globe') return 'opal';
  if (kind === 'bowl' || kind === 'dome' || kind === 'cone') return 'metal';
  if (kind === 'bell' && p.style === 'pendant') return 'metal';
  if (p.style === 'arc' || p.style === 'pendant' || p.pleated) return 'fabric';
  return pickU(u, { fabric: 0.75, paper: 0.25 });
}

function patternFor(p, palette, uPattern, uScale) {
  const kind = pickU(uPattern, { none: 0.62, linen: 0.18, ticking: 0.1, gingham: 0.05, dots: 0.05 });
  if (kind === 'none') return 'none';
  const base = hexToHsl(palette.shadeFabric);
  if (kind === 'linen') return { kind, texture: 'linen' };
  const spacing = { ticking: [0.012, 0.025], gingham: [0.008, 0.015], dots: [0.02, 0.04] }[kind];
  const secondary = harmoniousSecondary(base, base.l > 0.5 ? 'dark' : 'light').hex;
  return { kind, spacing: U(uScale, spacing), secondary, ...(kind === 'ticking' ? { direction: 'vertical' } : {}) };
}

function standSpec(p, finish, colours) {
  const { stoneColor } = colours;
  const white = swatch(FRAME_COLORS.white);
  const putty = shade(white, -0.18, 0.8).hex;
  switch (finish) {
    case 'putty': return { kind: 'ceramic', color: putty };
    case 'cream': return { kind: 'ceramic', color: shade(white, -0.06).hex };
    case 'charcoal': return { kind: 'ceramic', color: shade(swatch(FRAME_COLORS.black), 0.08).hex };
    case 'stone': return { kind: 'stone', color: stoneColor, terrazzo: colours.stoneName === 'grey terrazzo' };
    case 'metal': return { kind: 'metal', color: FRAME_COLORS.metal, finish: 'metal' };
    default: return null;
  }
}

function generateFinish(g, p, palette) {
  return g.roll('finish', (r) => {
    const [uShadeFinish, uPattern, uPatternScale, uBody, uGrain, uHw, uBrassS, uBrassL, uCord, uStand, uGlaze, uMetal, uStoneName, uStoneL] = draws(r, 14);
    const woodSwatch = pickWood(r, { weights: { oak: 0.3, walnut: 0.25, honey: 0.2, birch: 0.15, cherry: 0.1 } });
    const woodName = woodSwatch.name;
    const woodColor = hsl(woodSwatch.h, woodSwatch.s, woodSwatch.l);
    const grain = pickU(uGrain, { fine: 0.5, plain: 0.5 });
    const stoneWeights = p.style === 'arc'
      ? { 'white marble': 0.5, 'black marble': 0.25, travertine: 0.25 }
      : { 'white marble': 0.4, travertine: 0.35, 'grey terrazzo': 0.25 };
    const stoneName = pickU(uStoneName, stoneWeights);
    const stoneTone = STONE_TONES.find((tone) => tone.name === stoneName);
    const stoneColor = hsl(stoneTone.h, stoneTone.s, stoneTone.l + lerp([-0.03, 0.03], uStoneL));
    const brass = capSaturation(0.11, 0.42 + lerp([-0.04, 0.04], uBrassS), 0.5 + lerp([-0.03, 0.03], uBrassL)).hex;

    const shadeFinish = shadeFinishFor(p, uShadeFinish);
    const metalKey = p.shadeKind === 'bowl' ? 'bowl' : p.style;
    const matchMetal = pickU(uMetal, METAL_WEIGHTS[metalKey]);
    const shadeMetal = shadeFinish === 'metal' ? matchMetal : 'none';
    const shadePattern = shadeFinish === 'fabric' && !p.pleated ? patternFor(p, palette, uPattern, uPatternScale) : 'none';
    const bodyFinish = bodyFinishFor(p, uBody);
    const glaze = bodyFinish === 'ceramic' ? pickU(uGlaze, { paint: 0.6, accent: 0.2, cream: 0.2 }) : 'none';

    const metalHex = (name) => ({ painted: palette.paint, black: FRAME_COLORS.black, white: FRAME_COLORS.white, brass, chrome: FRAME_COLORS.metal })[name];
    const metalSpec = (name) => ({ kind: 'metal', color: metalHex(name), finish: name === 'brass' || name === 'chrome' ? 'metal' : 'plain' });
    const usedMetals = [];
    const useMetal = (name) => {
      usedMetals.push(name);
      return metalSpec(name);
    };
    const stoneSpec = { kind: 'stone', color: stoneColor, terrazzo: stoneName === 'grey terrazzo' };

    let shadeSpec = null;
    if (shadeFinish === 'fabric' || shadeFinish === 'paper') {
      const color = shadeFinish === 'paper' ? shade(swatch(palette.shadeFabric), 0.08, 0.8).hex : palette.shadeFabric;
      shadeSpec = { kind: shadeFinish, color, pattern: shadePattern === 'none' ? null : shadePattern };
    } else if (shadeFinish === 'metal') shadeSpec = useMetal(shadeMetal);

    let bodySpec = null;
    let bodyMetal = null;
    if (bodyFinish === 'match') {
      bodyMetal = matchMetal;
      bodySpec = useMetal(matchMetal);
    } else if (bodyFinish === 'ceramic') {
      const fabricShade = shadeSpec && (shadeSpec.kind === 'fabric' || shadeSpec.kind === 'paper') ? hexToHsl(palette.shadeFabric) : null;
      const glazePaint = fabricShade ? harmoniousSecondary(fabricShade, 'dark').hex : palette.paint;
      const glazeAccent = fabricShade ? harmoniousSecondary(fabricShade, 'analogous').hex : palette.accent;
      const color = glaze === 'paint' ? glazePaint : glaze === 'accent' ? glazeAccent : shade(swatch(FRAME_COLORS.white), -0.06).hex;
      bodySpec = { kind: 'ceramic', color };
    } else if (bodyFinish === 'wood') bodySpec = { kind: 'wood', color: woodColor };
    else if (bodyFinish === 'stone') bodySpec = stoneSpec;
    else if (METAL_NAMES.has(bodyFinish)) {
      bodyMetal = bodyFinish;
      bodySpec = useMetal(bodyFinish);
    }

    const cordColor = p.baseKind === 'cord' ? pickU(uCord, { black: 0.5, white: 0.2, shade: 0.3 }) : 'none';
    const cordHex = { black: FRAME_COLORS.black, white: FRAME_COLORS.white, shade: shadeSpec?.color ?? FRAME_COLORS.black }[cordColor] ?? null;
    if (cordHex) bodySpec = { kind: 'cord', color: cordHex };

    let baseFinish = 'none';
    let baseSpec = null;
    if (p.style === 'arc') {
      baseFinish = p.baseKind === 'block' ? 'stone' : 'iron';
      baseSpec = p.baseKind === 'block' ? stoneSpec : { kind: 'metal', color: FRAME_COLORS.black, finish: 'plain' };
    } else if ((p.style === 'floor' && ['disc', 'cross', 'tripodFoot', 'turned'].includes(p.baseKind)) || p.style === 'task') {
      baseFinish = 'match';
      baseSpec = bodySpec;
    }

    const bodyIsMetal = bodyMetal !== null;
    let hardwareFinish;
    if (p.style === 'table') hardwareFinish = pickU(uHw, { brass: 0.5, chrome: 0.2, black: 0.3 });
    else if (p.style === 'floor') hardwareFinish = bodyIsMetal ? 'match' : pickU(uHw, { brass: 0.5, black: 0.5 });
    else if (p.style === 'pendant') hardwareFinish = pickU(uHw, { match: 0.4, brass: 0.2, black: 0.3, white: 0.1 });
    else hardwareFinish = 'match';
    const hardwareMetal = hardwareFinish === 'match' ? (p.style === 'floor' ? bodyMetal : matchMetal) : hardwareFinish;
    const hardwareSpec = useMetal(hardwareMetal);

    const standOptions = p.stand === 'plinth' ? ['putty', 'cream', 'stone', 'charcoal'] : ['putty', 'cream', 'metal'];
    const drawnStand = p.stand === 'plinth'
      ? pickU(uStand, { putty: 0.5, cream: 0.3, stone: 0.15, charcoal: 0.05 })
      : p.stand === 'gantry' ? pickU(uStand, { putty: 0.5, cream: 0.35, metal: 0.15 }) : 'none';
    const specFor = (finish) => standSpec(p, finish, { stoneColor, stoneName });
    const lightnessOf = (spec) => hexToHsl(spec.color).l;
    const standParts = [bodySpec, baseSpec].filter(Boolean);
    const paleParts = standParts.some((other) => lightnessOf(other) > PALE_BODY);
    const clashes = (spec) => p.stand === 'plinth' && (standParts.some((other) => Math.abs(lightnessOf(other) - lightnessOf(spec)) < 0.12) || (paleParts && lightnessOf(spec) < DARK_PLINTH));
    const standFinish = p.stand === 'none' ? 'none' : [drawnStand, ...standOptions.filter((o) => o !== drawnStand)].find((o) => !clashes(specFor(o))) ?? drawnStand;
    const standSpecResolved = specFor(standFinish);
    const standResolvedFinish = standFinish;

    const roles = { shade: shadeSpec, body: bodySpec, hardware: hardwareSpec, base: baseSpec, stand: standSpecResolved };
    const keyOf = (spec) => (spec ? JSON.stringify(spec) : null);
    const distinct = () => new Set([roles.shade, roles.body, roles.hardware, roles.base].filter(Boolean).map(keyOf)).size + (roles.stand ? 1 : 0);
    if (distinct() > 4) roles.base = roles.body;
    if (distinct() > 4) roles.hardware = roles.body;

    const paletteUsed = shadeFinish === 'fabric' || shadeFinish === 'paper' || usedMetals.includes('painted') || glaze === 'paint' || glaze === 'accent';

    return {
      shadeFinish, shadeMetal, shadePattern, bodyFinish, glaze, woodName, grain, stoneName, baseFinish, hardwareFinish,
      brass, cordColor, standFinish: standResolvedFinish, matchMetal, woodColor,
      standColor: standSpecResolved?.color ?? null,
      shadeColor: shadeSpec?.color ?? null,
      bodyColor: bodySpec?.color ?? null,
      baseColor: baseSpec?.color ?? null,
      hardwareColor: hardwareSpec.color,
      cordHex,
      usesPalette: paletteUsed,
      roles,
    };
  });
}

function generateLight(g, p) {
  return g.roll('light', (r) => {
    const [uKelvinA, uKelvinB, uGlow, uTranslucency, uBulb] = draws(r, 5);
    const kelvin = Math.round((2200 + (1100 * (uKelvinA + uKelvinB)) / 2) / 50) * 50;
    const bulbKind = p.shadeKind === 'bare' ? pickU(uBulb, { globe: 0.4, tube: 0.3, pear: 0.3 }) : 'standard';
    return { kelvin, glow: U(uGlow, [0.9, 1.5]), translucency: U(uTranslucency, [0.5, 1]), bulbKind, glowColor: warmWhite(kelvin) };
  });
}

export function generateLampParams(g, dna) {
  const style = rollStyle(g, STYLE_WEIGHTS);
  const params = { seed: g.seed, type: 'lamp', style };
  Object.assign(params, generateShape(g, style, dna));
  Object.assign(params, generateBase(g, params));
  const palette = generatePalette(g);
  Object.assign(params, palette);
  Object.assign(params, generateFinish(g, params, palette));
  Object.assign(params, generateLight(g, params));
  return params;
}

import { hsl, pickWood, STONE_TONES, FRAME_COLORS } from '../../core/color.js';
import { accentColor, harmoniousSecondary, hexToHsl, muted, paintColor, PAINTS, pickFoliage, shade, swatch } from '../../core/palette.js';
import { rollStyle, rollCycle, weightedPickAt as pickU } from '../../core/rng.js';
import { clamp, lerp } from '../../core/math.js';
import { layoutFoliage } from './foliage.js';
import { maxStand, potFrame } from './pot.js';

export const STYLE_WEIGHTS = { monstera: 0.2, fiddle: 0.16, sword: 0.18, palm: 0.16, cactus: 0.16, trailing: 0.14 };
export const KIND_WEIGHTS = { tapered: 0.24, cylinder: 0.22, belly: 0.16, bowl: 0.14, square: 0.12, footed: 0.12 };
export const MAX_OVERALL = 2.2;

const draws = (r, n) => Array.from({ length: n }, () => r.next());

const FORM_WEIGHTS = {
  monstera: { open: 0.75, pole: 0.25 },
  fiddle: { column: 0.5, bush: 0.3, standard: 0.2 },
  sword: { fan: 0.6, clumps: 0.4 },
  palm: { fountain: 0.5, canes: 0.5 },
  cactus: { column: 0.45, cluster: 0.3, rosette: 0.25 },
  trailing: { vines: 1 },
};

export const HEIGHT_RANGE = {
  monstera: { open: [0.45, 1.2], pole: [0.45, 1.2] },
  fiddle: { column: [0.8, 1.7], bush: [0.8, 1.7], standard: [0.8, 1.4] },
  sword: { fan: [0.35, 1.0], clumps: [0.35, 1.0] },
  palm: { fountain: [0.8, 1.3], canes: [0.8, 1.3] },
  cactus: { column: [0.4, 1.6], cluster: [0.12, 0.35], rosette: [0.2, 0.55] },
  trailing: { vines: [0.1, 0.25] },
};

const POT_D_LIMITS = { monstera: [0.24, 0.45], fiddle: [0.22, 0.45], sword: [0.15, 0.34], palm: [0.24, 0.45], cactus: [0.12, 0.4], trailing: [0.15, 0.28] };
const ASPECT = { tapered: [0.85, 1.0], cylinder: [0.8, 1.2], belly: [0.95, 1.3], bowl: [0.4, 0.6], square: [0.8, 1.1], footed: [0.55, 0.85] };
const TAPER = { tapered: [0.68, 0.82], cylinder: [0.94, 1], belly: [0.55, 0.7], bowl: [0.5, 0.65], square: [0.8, 0.95], footed: [0.75, 1] };
const RIM_WEIGHTS = {
  tapered: { band: 0.6, roll: 0.2, none: 0.2 },
  cylinder: { none: 0.6, roll: 0.4 },
  belly: { flare: 1 },
  bowl: { roll: 0.5, none: 0.5 },
  square: { band: 0.4, none: 0.6 },
  footed: { none: 0.7, roll: 0.3 },
};
const STAND_WEIGHTS = {
  monstera: { none: 0.55, saucer: 0.2, legs: 0.2, pedestal: 0.05 },
  fiddle: { none: 0.55, saucer: 0.2, legs: 0.2, pedestal: 0.05 },
  palm: { none: 0.55, saucer: 0.2, legs: 0.2, pedestal: 0.05 },
  sword: { none: 0.4, saucer: 0.25, legs: 0.25, pedestal: 0.1 },
  cactus: { none: 0.4, saucer: 0.25, legs: 0.25, pedestal: 0.1 },
  trailing: { legs: 0.45, pedestal: 0.35, saucer: 0.1, none: 0.1 },
};
const STEP_DOWN = ['pedestal', 'legs', 'saucer', 'none'];

const bodyOf = (kind, footedBody) => (kind === 'footed' ? footedBody : kind);

function plantSizes(style, form, u, spreadFromPot) {
  const height = lerp(HEIGHT_RANGE[style][form], u.height);
  let spread;
  if (style === 'monstera') spread = height * lerp([1, 1.5], u.spread);
  else if (style === 'fiddle') spread = lerp(form === 'bush' ? [0.5, 0.9] : form === 'standard' ? [0.45, 0.75] : [0.35, 0.65], u.spread);
  else if (style === 'sword') spread = height * lerp([0.35, 0.6], u.spread);
  else if (style === 'palm') spread = height * lerp([0.7, 1], u.spread);
  else if (style === 'cactus' && form === 'column') spread = 0.08 + height * lerp([0.12, 0.25], u.spread);
  else spread = spreadFromPot;
  return { height, spread };
}

function generateShape(g, style, kind) {
  return g.roll('shape', (r) => {
    const f = draws(r, 18);
    const u = { form: f[0], height: f[1], spread: f[2], potD: f[3], aspect: f[4], taper: f[5], belly: f[6], neck: f[7], rim: f[8], rimH: f[9], rimOut: f[10], wall: f[11], soil: f[12], footBody: f[13], footH: f[14], exp: f[15], stand: f[16] };
    const form = pickU(u.form, FORM_WEIGHTS[style]);
    const footedBody = kind === 'footed' ? pickU(u.footBody, { cylinder: 0.6, bowl: 0.4 }) : 'none';
    const body = bodyOf(kind, footedBody);
    const [dMin, dMax] = POT_D_LIMITS[style];
    const small = style === 'trailing' || (style === 'cactus' && form !== 'column');
    let potD;
    let spread;
    let height;
    if (small) {
      height = lerp(HEIGHT_RANGE[style][form], u.height);
      potD = style === 'trailing' ? lerp([0.15, 0.28], u.potD) : form === 'cluster' ? clamp(height * lerp([0.9, 1.4], u.potD), 0.16, 0.28) : clamp(height * lerp([0.8, 1.2], u.potD), 0.14, 0.28);
      spread = potD * (style === 'trailing' ? lerp([0.9, 1.3], u.spread) : lerp([0.8, 1.6], u.spread));
    } else {
      const sizes = plantSizes(style, form, u, 0);
      height = sizes.height;
      spread = sizes.spread;
      const scale = { monstera: 0.32 * spread, fiddle: 0.24 * height, sword: 0.42 * spread, palm: 0.22 * height, cactus: 0.24 * height }[style];
      potD = clamp(scale * lerp([0.8, 1.2], u.potD), dMin, dMax);
    }
    spread = Math.min(spread, 1.3);
    potD = Math.max(potD, 0.2 * height, small || style === 'monstera' ? 0.3 * spread : 0);
    const aspectRange = body === 'bowl' && kind === 'footed' ? ASPECT.footed : ASPECT[kind];
    let potHeight = clamp(potD * lerp(aspectRange, u.aspect), 0.08, 0.7);
    if (style === 'cactus' && form !== 'column') potHeight = Math.min(potHeight, Math.max(0.08, 0.8 * (form === 'cluster' ? 0.8 : 0.7) * height));
    const tallForBowl = style === 'palm' || style === 'monstera' || (style === 'fiddle' && form === 'standard');
    if (tallForBowl) potHeight = Math.min(0.7, Math.max(potHeight, (style === 'palm' ? 0.18 : 0.28) * height));
    const taper = lerp(TAPER[kind], u.taper);
    const bellyAt = body === 'belly' ? lerp([0.45, 0.6], u.belly) : body === 'bowl' ? lerp([0.7, 0.85], u.belly) : 1;
    const neck = body === 'belly' ? lerp([0.7, 0.85], u.neck) : body === 'bowl' ? lerp([0.92, 1], u.neck) : 1;
    const rim = pickU(u.rim, RIM_WEIGHTS[kind]);
    const rimHeight = { band: Math.max(0.02, potHeight * lerp([0.12, 0.2], u.rimH)), roll: lerp([0.012, 0.025], u.rimH), flare: lerp([0.03, 0.06], u.rimH), none: 0 }[rim];
    const rimOut = { band: lerp([0.008, 0.02], u.rimOut), roll: lerp([0.006, 0.012], u.rimOut), flare: lerp([0.02, 0.04], u.rimOut), none: 0 }[rim];
    const wall = Math.max(lerp([0.008, 0.018], u.wall), 0.006 + 0.02 * potD);
    let soilDepth = Math.min(lerp([0.015, 0.05], u.soil), 0.25 * potHeight);
    if (body === 'belly') soilDepth = Math.min(soilDepth, Math.max(0.015, 0.1 * potHeight));
    const footHeight = kind === 'footed' ? lerp([0.08, 0.2], u.footH) : 0;
    let standKind = kind === 'footed' ? 'none' : pickU(u.stand, STAND_WEIGHTS[style]);
    const minHeight = HEIGHT_RANGE[style][form][0];
    const capFor = (stand) => MAX_OVERALL - footHeight - potHeight - maxStand(style, stand);
    while (capFor(standKind) < minHeight && standKind !== 'none') standKind = STEP_DOWN[STEP_DOWN.indexOf(standKind) + 1];
    const plantHeight = Math.min(height, capFor(standKind));
    if (['monstera', 'sword', 'palm'].includes(style)) spread = Math.min(1.3, spread * (plantHeight / height));
    return {
      form, plantHeight, spread, potDiameter: potD, potHeight, taper, bellyAt, neck, rim, rimHeight, rimOut, wall, soilDepth, footedBody, footHeight,
      sides: kind === 'square' ? 16 : potD < 0.3 ? 10 : 12, sectionExponent: kind === 'square' ? lerp([5, 8], u.exp) : 2, standKind,
    };
  });
}

const NEUTRAL_STAND = {
  standHeight: 0, saucerDiameter: 0, legCount: 0, legThickness: 0, legSides: 4, legTaper: 1, legSplay: 0, ringLift: 0, legHeight: 0, legInset: 0, railRadius: 0,
  pedestalBase: 'none', pedestalRadius: 0, columnRadius: 0, capRadius: 0,
};

function standClass(style) {
  return ['monstera', 'fiddle', 'palm'].includes(style) ? 'low' : style === 'trailing' ? 'tall' : 'mid';
}

function generateStand(g, style, shape) {
  return g.roll('stand', (r) => {
    const u = draws(r, 12);
    if (shape.standKind === 'none') return { ...NEUTRAL_STAND };
    const cls = standClass(style);
    const footRadius = (shape.potDiameter / 2) * shape.taper;
    const stand = { ...NEUTRAL_STAND };
    if (shape.standKind === 'saucer') {
      stand.standHeight = lerp([0.02, 0.035], u[0]);
      stand.saucerDiameter = 2 * footRadius * lerp([1.2, 1.4], u[1]);
    } else if (shape.standKind === 'legs') {
      stand.standHeight = lerp({ low: [0.15, 0.3], mid: [0.25, 0.55], tall: [0.4, 0.75] }[cls], u[0]);
      stand.legCount = pickU(u[2], { 3: 0.6, 4: 0.4 }) * 1;
      stand.legThickness = lerp([0.014, 0.028], u[3]);
      stand.legSides = pickU(u[4], { 6: 0.4, 8: 0.3, 4: 0.3 }) * 1;
      stand.legTaper = lerp([0.6, 1], u[5]);
      stand.ringLift = Math.min(lerp([0.04, 0.1], u[7]), 0.5 * shape.potHeight, shape.bellyAt * shape.potHeight);
      stand.legHeight = stand.standHeight + stand.ringLift;
      stand.legSplay = Math.min(lerp([0.03, 0.1], u[6]), 0.35 * stand.legHeight);
      stand.railRadius = lerp([0.005, 0.009], u[8]);
    } else {
      stand.standHeight = lerp(cls === 'low' ? [0.25, 0.4] : [0.45, 0.8], u[0]);
      stand.pedestalBase = pickU(u[9], { disc: 0.5, tripod: 0.3, cone: 0.2 });
      stand.pedestalRadius = Math.max(footRadius, 0.12) * lerp([1, 1.4], u[10]);
      stand.columnRadius = lerp([0.018, 0.04], u[11]);
      stand.capRadius = footRadius * lerp([1.05, 1.2], u[1]);
    }
    return stand;
  });
}

const VARIEGATION = {
  sword: { edge: 0.4, bands: 0.25, none: 0.35 },
  monstera: { splash: 0.1, none: 0.9 },
  trailing: { splash: 0.25, none: 0.75 },
};
const LEAF_FAMILY = {
  monstera: { deep: 0.6, fresh: 0.4 },
  fiddle: { deep: 0.6, fresh: 0.4 },
  trailing: { deep: 0.6, fresh: 0.4 },
  sword: { deep: 0.5, grey: 0.5 },
  palm: { fresh: 0.6, deep: 0.4 },
  cactus: { grey: 0.5, blue: 0.3, fresh: 0.2 },
};

function generateFoliage(g, style, kind, shape, stand) {
  return g.roll('foliage', (r) => {
    const f = draws(r, 16);
    const leaf = pickFoliage(r, { family: pickU(f[11], LEAF_FAMILY[style]) });
    const variegationTone = pickFoliage(r, { family: 'variegation' });
    const bark = pickWood(r);
    const flower = paintColor(r, { weights: { 'dusty rose': 1, ochre: 1, cream: 1, terracotta: 1 } });
    const mossTone = pickFoliage(r, { family: 'moss' });
    const foliageSeed = Math.floor(f[0] * 2147483648);
    const leafSwatch = swatch(leaf.hex);
    const leaf2 = shade(leafSwatch, style === 'sword' ? -0.06 : 0.08, style === 'sword' ? 1 : 0.9);
    const form = shape.form;
    const topDressing = pickU(f[10], style === 'cactus' ? { pebbles: 0.6, soil: 0.4 } : { soil: 0.55, bark: 0.15, moss: 0.15, pebbles: 0.15 });
    const barkSwatch = shade(bark, -0.1);
    const stone = pickU(f[13], { 'grey terrazzo': 0.5, travertine: 0.5 });
    const stoneTone = STONE_TONES.find((t) => t.name === stone);
    const dressingColor = {
      soil: () => muted(0.07, 0.25, lerp([0.2, 0.26], f[12])),
      bark: () => shade(barkSwatch, -0.15).hex,
      moss: () => mossTone.hex,
      pebbles: () => hsl(stoneTone.h, stoneTone.s, stoneTone.l + (f[12] - 0.5) * 0.06),
    }[topDressing]();
    const stemColor = style === 'fiddle' ? barkSwatch.hex : style === 'palm' ? shade(leafSwatch, -0.05, 0.7).hex : leaf2.hex;
    const vineLeaf = style === 'trailing' ? pickU(f[5], { heart: 0.7, pearl: 0.3 }) : 'none';
    const lobes = style === 'monstera' ? (f[4] < 0.2 ? 0 : Math.min(3, 1 + Math.floor(((f[4] - 0.2) / 0.8) * 3))) : 0;
    const base = {
      foliageSeed, density: f[1], leafScale: lerp([0.85, 1.2], f[2]), droop: f[3], lobes, vineLeaf, vineCount: style === 'trailing' ? 3 + Math.floor(f[6] * 7) : 0,
      vineLength: 0, leafColor: leaf.hex, leafColor2: leaf2.hex, variegation: 'none', variegationColor: variegationTone.hex, stemColor,
      hasFlowers: style === 'cactus' && form === 'cluster' ? f[9] < 0.35 : false, flowerColor: flower.hex, topDressing, dressingColor,
    };
    const rolled = pickU(f[8], VARIEGATION[style] ?? (style === 'cactus' && form === 'rosette' ? { edge: 0.3, none: 0.7 } : { none: 1 }));
    base.variegation = rolled;
    const full = { style, kind, ...shape, ...stand, ...base };
    if (style === 'trailing') {
      const frame = potFrame(full);
      const room = Math.max(0.1, frame.rimY - frame.floorClearance);
      const lowPot = shape.standKind === 'none' || shape.standKind === 'saucer';
      base.vineLength = lerp([0.4, 1], f[7]) * (lowPot ? Math.min(room, Math.max(0.1, 0.5 * frame.rimY)) : room);
      full.vineLength = base.vineLength;
    }
    const layout = layoutFoliage(full);
    return {
      ...base,
      leafCount: layout.counts.leaf + layout.counts.frond + layout.counts.body + layout.counts.pearl,
      foliageTris: layout.tris,
      overallHeight: Math.round(Math.max(layout.bounds.y1, shape.potHeight + potFrame(full).baseY) * 1000) / 1000,
    };
  });
}

function generatePalette(g, foliage) {
  return g.roll('palette', (r) => {
    const nonGreen = Object.fromEntries(PAINTS.filter((c) => !GREEN_PAINTS.includes(c.name)).map((c) => [c.name, c.w]));
    let paint = paintColor(r, { weights: nonGreen });
    const leaf = hexToHsl(foliage.leafColor);
    const dh = Math.abs(paint.h - leaf.h);
    const hueGap = Math.min(dh, 1 - dh);
    if (hueGap < 0.12 && Math.abs(paint.l - leaf.l) < 0.25) paint = { ...paint, ...shade(paint, paint.l >= leaf.l ? 0.25 : -0.25) };
    const accent = accentColor(r, paint);
    return { paint: paint.hex, accent: accent.hex };
  });
}

const GREEN_PAINTS = ['sage', 'olive', 'forest', 'teal'];

const POT_FINISH = {
  tapered: { terracotta: 0.45, matte: 0.2, glazed: 0.2, white: 0.1, stone: 0.05 },
  cylinder: { matte: 0.25, glazed: 0.2, white: 0.15, black: 0.1, stone: 0.15, pattern: 0.15 },
  belly: { glazed: 0.55, matte: 0.2, pattern: 0.15, white: 0.1 },
  bowl: { stone: 0.3, glazed: 0.25, matte: 0.25, terracotta: 0.2 },
  square: { wood: 0.35, stone: 0.25, matte: 0.2, black: 0.1, white: 0.1 },
  footed: { glazed: 0.4, matte: 0.3, white: 0.15, pattern: 0.15 },
};

function standFinishWeights(kind, stand) {
  if (stand.standKind === 'legs') {
    const weights = { wood: 0.45, black: 0.3, metal: 0.15, painted: 0.1 };
    if (stand.legSides === 4) delete weights.metal;
    return weights;
  }
  if (stand.standKind === 'pedestal') return { black: 0.4, white: 0.3, stone: 0.3 };
  if (stand.standKind === 'saucer') return { match: 1 };
  if (kind === 'footed') return { wood: 0.6, black: 0.4 };
  return { none: 1 };
}

function generateFinish(g, kind, stand, palette) {
  return g.roll('finish', (r) => {
    const f = draws(r, 14);
    const wood = pickWood(r);
    const terracotta = paintColor(r, { weights: { terracotta: 1 } });
    const woodHex = hsl(wood.h, wood.s, wood.l);
    const tones = kind === 'bowl' ? STONE_TONES.filter((t) => t.name !== 'black marble') : STONE_TONES;
    const stoneTone = tones[Math.min(tones.length - 1, Math.floor(f[2] * tones.length))];
    const stoneHex = hsl(stoneTone.h, stoneTone.s, stoneTone.l + (f[7] - 0.5) * 0.06);
    const potFinish = pickU(f[0], POT_FINISH[kind]);
    let potPattern = null;
    if (potFinish === 'pattern') {
      const which = pickU(f[1], { ticking: 0.4, dots: 0.35, herringbone: 0.25 });
      potPattern = {
        ticking: { kind: 'ticking', direction: 'vertical', spacing: lerp([0.02, 0.05], f[8]), width: lerp([0.3, 0.45], f[9]) },
        dots: { kind: 'dots', spacing: lerp([0.045, 0.07], f[8]), layout: 'offset' },
        herringbone: { kind: 'herringbone', band: lerp([0.02, 0.03], f[8]) },
      }[which];
    } else if (potFinish === 'stone' && stoneTone.name === 'grey terrazzo') potPattern = { kind: 'terrazzo' };
    const potColor = {
      terracotta: terracotta.hex, matte: palette.paint, glazed: palette.paint, pattern: palette.paint, stone: stoneHex, white: FRAME_COLORS.white, black: FRAME_COLORS.black, wood: woodHex,
    }[potFinish];
    const mode = potPattern?.kind === 'dots' ? pickU(f[3], { light: 0.55, white: 0.45 }) : pickU(f[3], { light: 0.4, white: 0.3, dark: 0.3 });
    const potSecondary = potFinish === 'pattern' ? harmoniousSecondary(swatch(palette.paint), mode).hex : null;
    const standFinish = pickU(f[4], standFinishWeights(kind, stand));
    const standColor = { wood: woodHex, black: FRAME_COLORS.black, white: FRAME_COLORS.white, metal: FRAME_COLORS.metal, painted: palette.accent, stone: stoneHex }[standFinish] ?? null;
    return {
      potFinish, potPattern, stoneName: stoneTone.name, potColor, potSecondary, potRoughness: potFinish === 'glazed' ? lerp([0.3, 0.45], f[5]) : 0.85, standFinish,
      woodName: wood.name, grain: pickU(f[6], { fine: 0.4, plain: 0.6 }), standColor,
    };
  });
}

export function generatePlantParams(g) {
  const style = rollStyle(g, STYLE_WEIGHTS);
  const kind = rollCycle(g, 'kind', KIND_WEIGHTS);
  const shape = generateShape(g, style, kind);
  const stand = generateStand(g, style, shape);
  const foliage = generateFoliage(g, style, kind, shape, stand);
  const palette = generatePalette(g, foliage);
  const finish = generateFinish(g, kind, { ...stand, standKind: shape.standKind }, palette);
  return { seed: g.seed, type: 'plant', style, kind, ...shape, ...stand, ...foliage, ...palette, ...finish };
}

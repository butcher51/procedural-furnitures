import { rollStyle, rollCycle, weightedPickAt } from '../../core/rng.js';
import { pickLeather } from '../../core/color.js';
import { HARMONY_MODES, accentColor, capSaturation, fabricColor, harmoniousSecondary, paintColor, shade } from '../../core/palette.js';
import { patternSeed as patternSeedValue } from '../../core/patterns.js';

export const STYLES = { persian: 0.22, kilim: 0.2, braided: 0.13, shag: 0.13, bound: 0.16, modern: 0.16 };
export const KINDS = { rect: 0.45, runner: 0.2, round: 0.2, oval: 0.15 };

export const MAX_LIGHTNESS = 0.78;
export const MIN_BORDER_CONTRAST = 0.1;
export const MIN_COIL_SPAN = 0.15;
export const MAX_SHAG_LIGHTNESS = 0.7;
const MIN_CORNER_CONTRAST = 0.12;

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
const round = (v, step = 0.001) => Math.round(v / step) * step;
const mm = (v) => round(v, 0.0001);
const lerp = (lo, hi, u) => lo + (hi - lo) * u;

const RECT_NOMINALS = [[1.2, 1.7], [1.33, 1.95], [1.6, 2.3], [1.7, 2.4], [2.0, 2.8]];
const ROUND_DIAMETERS = [1.2, 1.5, 1.8, 2.0, 2.2];

const RECT_WEIGHTS = {
  persian: [0.1, 0.2, 0.3, 0.2, 0.2],
  kilim: [0.15, 0.25, 0.3, 0.15, 0.15],
  braided: [0.3, 0.35, 0.25, 0.1, 0],
  shag: [0.3, 0.3, 0.25, 0.15, 0],
  bound: [0.1, 0.25, 0.3, 0.2, 0.15],
  modern: [0.15, 0.25, 0.3, 0.15, 0.15],
};
const ROUND_WEIGHTS = {
  persian: [0.15, 0.3, 0.3, 0.15, 0.1],
  kilim: [0.25, 0.35, 0.25, 0.15, 0],
  braided: [0.35, 0.4, 0.25, 0, 0],
  shag: [0.35, 0.35, 0.2, 0.1, 0],
  bound: [0.2, 0.3, 0.25, 0.15, 0.1],
  modern: [0.2, 0.3, 0.25, 0.15, 0.1],
};
const THICKNESS = {
  persian: [0.008, 0.014],
  kilim: [0.005, 0.008],
  braided: [0.01, 0.016],
  shag: [0.025, 0.045],
  bound: [0.006, 0.01],
  modern: [0.01, 0.02],
};
const STRAIGHT_EDGES = {
  persian: { fringe: 0.85, serged: 0.15 },
  kilim: { tassels: 0.7, fringe: 0.3 },
  braided: { none: 1 },
  shag: { none: 0.6, serged: 0.4 },
  bound: { binding: 1 },
  modern: { serged: 0.6, none: 0.4 },
};
const CURVED_EDGES = {
  persian: { serged: 1 },
  kilim: { serged: 1 },
  braided: { none: 1 },
  shag: { none: 0.6, serged: 0.4 },
  bound: { binding: 1 },
  modern: { serged: 0.6, none: 0.4 },
};
const FIELD_MOTIFS = {
  persian: { medallion: 0.6, diamond: 0.3, floral: 0.1 },
  kilim: { diamond: 0.5, stripes: 0.3, medallion: 0.2 },
  braided: { coils: 1 },
  shag: { none: 0.7, rings: 0.15, stripes: 0.15 },
  bound: { none: 0.7, stripes: 0.3 },
  modern: { stripes: 0.3, lattice: 0.3, rings: 0.2, dots: 0.2 },
};

const weightsAt = (u, table) => weightedPickAt(u, table);

export function isCircle(p) {
  return p.outlineShape === 'roundRect' && Math.abs(p.hx - p.hz) < 1e-9 && p.corner >= p.hz - 1e-9;
}

function cornerStepsFor(corner, minHalf) {
  if (corner >= minHalf - 1e-9) return 10;
  if (corner < 0.03) return 2;
  if (corner < 0.15) return 4;
  return corner < 0.3 ? 8 : 10;
}

function sizeParams(style, kind, r) {
  const nominalU = r.next();
  const lengthJitter = r.range(0.97, 1.03);
  const widthJitter = r.range(0.97, 1.03);
  const runnerWidth = r.range(0.6, 0.9);
  const runnerLength = r.range(1.8, 2.8);
  const ovalWidth = r.range(1.0, 1.6);
  const aspect = r.range(1.4, 1.7);
  const thicknessU = r.next();
  const radiusU = r.next();
  const shapeU = r.next();
  const cornerU = r.next();
  const cornerV = r.next();
  const wobbleU = r.next();
  const lobes = r.int(3, 5);
  const lobePhase = r.range(0, TAU);

  let length;
  let width;
  if (kind === 'rect') {
    const [nominalWidth, nominalLength] = weightedPickAt(nominalU, RECT_NOMINALS.map((n, i) => [n, RECT_WEIGHTS[style][i]]));
    length = Math.min(nominalLength * lengthJitter, 2.8);
    width = Math.min(nominalWidth * widthJitter, 2.0);
  } else if (kind === 'runner') {
    width = runnerWidth;
    length = Math.min(Math.max(runnerLength, width * 2.5), 2.8);
  } else if (kind === 'round') {
    const diameter = weightedPickAt(nominalU, ROUND_DIAMETERS.map((d, i) => [d, ROUND_WEIGHTS[style][i]]));
    length = width = Math.min(diameter * lengthJitter, 2.2);
  } else {
    width = ovalWidth;
    length = Math.min(width * aspect, style === 'braided' ? 2.4 : 2.6);
  }
  width = round(width);
  length = kind === 'runner' ? Math.max(round(length), Math.ceil(width * 2.5 * 1000) / 1000) : round(length);
  const hx = length / 2;
  const hz = width / 2;
  const [tMin, tMax] = THICKNESS[style];
  const thickness = round(lerp(tMin, tMax, thicknessU), 0.0005);

  let outlineShape = 'roundRect';
  if (kind === 'oval' && style !== 'braided') outlineShape = style === 'modern' && shapeU < 0.5 ? 'pebble' : 'ellipse';

  let corner = 0;
  if (outlineShape === 'roundRect') {
    if (kind === 'round') corner = hx;
    else if (kind === 'oval') corner = hz;
    else if (style === 'braided') corner = (0.35 + 0.15 * cornerV) * width;
    else if (style === 'shag') corner = lerp(0.04, 0.1, cornerV);
    else if (style === 'modern') corner = cornerU < 0.5 ? 0.008 : lerp(0.08, 0.3, cornerV);
    else corner = lerp(0.004, 0.012, cornerV);
    corner = round(Math.min(corner, hx, hz));
  }

  const pebble = outlineShape === 'pebble';
  const wobbleFraction = Math.min(lerp(0.03, 0.08, wobbleU), 0.55 / (lobes * lobes));
  const edgeRadius = style === 'shag' ? mm(0.6 * thickness) : mm(clamp(thickness * lerp(0.35, 0.5, radiusU), 0.002, 0.45 * thickness));
  const outlineSteps = outlineShape === 'roundRect' ? cornerStepsFor(corner, Math.min(hx, hz)) : pebble ? 56 : style === 'shag' ? 64 : 40;

  return {
    length,
    width,
    hx,
    hz,
    thickness,
    outlineShape,
    corner,
    wobble: pebble ? round(wobbleFraction * hz, 0.0001) : 0,
    lobes: pebble ? lobes : 0,
    lobePhase: pebble ? round(lobePhase, 0.001) : 0,
    edgeRadius,
    outlineSteps,
  };
}

function edgeParams(style, kind, size, r) {
  const kindU = r.next();
  const fringePitch = r.range(0.012, 0.024);
  const tasselPitch = r.range(0.09, 0.16);
  const lengthU = r.next();
  const taperU = r.next();
  const splay = r.range(0, 6);
  const jitter = r.range(0, 0.25);
  const height = r.range(0.003, 0.004);
  const band = r.range(0.015, 0.04);
  const bindingWidth = r.range(0.025, 0.06);
  const bindingLift = r.range(0.001, 0.002);
  const sergeWidth = r.range(0.008, 0.014);
  const sergeLift = r.range(0.0005, 0.0015);

  const curved = kind === 'round' || kind === 'oval';
  const edgeTable = style === 'persian' && kind === 'runner' ? { fringe: 1 } : (curved ? CURVED_EDGES : STRAIGHT_EDGES)[style];
  const edgeKind = weightsAt(kindU, edgeTable);
  const fringed = edgeKind === 'fringe' || edgeKind === 'tassels';
  const tassels = edgeKind === 'tassels';
  const span = 2 * (size.hz - size.corner);
  const fringeLength = tassels ? lerp(0.06, 0.1, lengthU) : fringed ? lerp(0.04, 0.1, lengthU) : 0;
  const binding = edgeKind === 'binding';
  const serged = edgeKind === 'serged';
  const edgeInset = binding ? bindingWidth : serged ? size.edgeRadius + sergeWidth : 0;
  return {
    edgeKind,
    fringeLength: mm(fringeLength),
    fringeCount: tassels ? clamp(Math.round(span / tasselPitch), 4, 16) : fringed ? clamp(Math.round(span / fringePitch), 12, 90) : 0,
    fringeTaper: round(tassels ? lerp(0.25, 0.4, taperU) : fringed ? lerp(0.6, 0.9, taperU) : 0, 0.01),
    fringeSplay: fringed ? round(splay, 0.1) : 0,
    fringeJitter: fringed ? round(jitter, 0.01) : 0,
    fringeHeight: fringed ? mm(height) : 0,
    endBand: tassels ? mm(band) : 0,
    bindingWidth: binding ? mm(bindingWidth) : 0,
    bindingLift: binding ? mm(bindingLift) : 0,
    sergeWidth: serged ? mm(sergeWidth) : 0,
    sergeLift: serged ? mm(sergeLift) : 0,
    overallLength: round(2 * size.hx + 2 * mm(fringeLength)),
    overallWidth: round(2 * size.hz),
    edgeInset: mm(edgeInset),
  };
}

function layoutParams(style, size, edge, r) {
  const guardU = r.next();
  const guardWidthU = r.next();
  const borderU = r.next();
  const borderV = r.next();
  const carveU = r.next();
  const carveV = r.next();
  const pitchU = r.next();
  const ridgeU = r.next();
  const stepU = r.next();
  const jitterU = r.next();
  const gapU = r.next();
  const bandU = r.next();
  const pileSeed = r.int(0, 9999);

  const { hx, hz, thickness, outlineShape } = size;
  const circle = isCircle(size);
  const narrow = hx / hz >= 2.5;
  let limit = hz - (circle ? 0.3 : narrow ? 0.13 : 0.2);
  if (outlineShape !== 'roundRect') limit = Math.min(limit, (0.9 * hz * hz) / hx);

  let guardCount = style === 'persian' ? weightsAt(guardU, { 2: 0.6, 1: 0.3, 0: 0.1 }) * 1 : style === 'kilim' ? weightsAt(guardU, { 0: 0.6, 1: 0.4 }) * 1 : 0;
  let guardWidth = guardCount > 0 ? lerp(0.012, 0.03, guardWidthU) : 0;
  let border = 0;
  if (style === 'persian') border = lerp(0.1, 0.16, borderV) * Math.min(2 * hx, 2 * hz);
  else if (style === 'kilim') border = borderU < 0.5 ? 0 : lerp(0.06, 0.12, borderV);
  else if (style === 'modern') border = borderU < 0.5 ? 0 : lerp(0.04, 0.1, borderV);
  if (border > 0) border = clamp(border, 0.08, 0.3);
  const available = limit - edge.edgeInset;
  if (border > 0) {
    const target = border;
    let fitted = false;
    for (let count = guardCount; count >= 0 && !fitted; count--) {
      if (target <= available - count * guardWidth) {
        guardCount = count;
        border = target;
        fitted = true;
      }
    }
    if (!fitted) {
      guardCount = 0;
      border = Math.min(target, available);
    }
    if (guardCount === 0) guardWidth = 0;
  }
  if (border < 0.06) {
    border = 0;
    if (style !== 'persian') {
      guardCount = 0;
      guardWidth = 0;
    }
  }
  const carveDepth = style === 'modern' && border > 0 && carveU >= 0.5 ? Math.min(lerp(0.002, 0.004, carveV), thickness - 0.006) : 0;

  const fieldInset = edge.edgeInset + guardCount * guardWidth + border;
  const minHalf = Math.min(hx, hz);
  const braided = style === 'braided';
  const coilCount = braided ? clamp(Math.floor(minHalf / lerp(0.035, 0.06, pitchU)), 6, 20) : 0;
  const bound = style === 'bound';
  return {
    guardCount,
    guardWidth: mm(guardWidth),
    borderWidth: mm(border),
    carveDepth: mm(carveDepth),
    fieldInset: mm(fieldInset),
    fieldHx: round(hx - fieldInset),
    fieldHz: round(hz - fieldInset),
    coilPitch: braided ? round(minHalf / coilCount, 0.0001) : 0,
    coilCount,
    coilRidge: braided ? mm(lerp(0.35, 0.6, ridgeU) * thickness) : 0,
    pileStep: style === 'shag' ? round(lerp(0.06, 0.1, stepU), 0.001) : 0,
    pileJitter: style === 'shag' ? mm(lerp(0.25, 0.35, jitterU) * thickness) : 0,
    innerBandGap: bound ? mm(lerp(0.01, 0.04, gapU)) : 0,
    innerBandWidth: bound ? mm(lerp(0.006, 0.02, bandU)) : 0,
    pileSeed,
  };
}

const WARM_FIELDS = ['oxblood', 'terracotta'];

function capLight(c, max = MAX_LIGHTNESS) {
  return c.l > max ? shade(c, max - c.l) : c;
}

function separate(field, border) {
  for (const dl of [0, -0.15, 0.15, -0.3, 0.3, -0.45]) {
    const candidate = dl === 0 ? border : shade(border, dl);
    if (Math.abs(candidate.l - field.l) >= MIN_BORDER_CONTRAST + 0.01 && candidate.l <= MAX_LIGHTNESS) return candidate;
  }
  return border;
}

function contrastWith(colour, border) {
  for (const dl of [0, 0.15, -0.15, 0.3, -0.3]) {
    const candidate = dl === 0 ? colour : shade(colour, dl);
    if (Math.abs(candidate.l - border.l) >= MIN_CORNER_CONTRAST) return candidate;
  }
  return colour;
}

function ivory(r) {
  const s = r.range(0.15, 0.25);
  const l = r.range(0.82, 0.88);
  return capSaturation(0.11, s, l);
}

function spreadCoils(colours) {
  const list = colours.map(capLight);
  for (let pass = 0; pass < 6; pass++) {
    let lo = 0;
    let hi = 0;
    list.forEach((c, i) => {
      if (c.l < list[lo].l) lo = i;
      if (c.l > list[hi].l) hi = i;
    });
    if (list[hi].l - list[lo].l >= MIN_COIL_SPAN + 0.01) break;
    list[lo] = shade(list[lo], -0.1);
    list[hi] = capLight(shade(list[hi], 0.1));
  }
  return list;
}

function paletteParams(style, r) {
  let field;
  let border;
  let motifs;
  let trim;
  let trimName = 'ivory';
  let fieldName = null;
  let borderName = null;
  if (style === 'persian') {
    const f = paintColor(r, { weights: { oxblood: 0.35, navy: 0.25, terracotta: 0.2, cream: 0.1, 'slate blue': 0.1 } });
    const warm = WARM_FIELDS.includes(f.name);
    const b = paintColor(r, { weights: warm ? { navy: 0.5, charcoal: 0.3, cream: 0.2 } : { oxblood: 0.5, terracotta: 0.3, charcoal: 0.2 } });
    field = f;
    border = b;
    fieldName = f.name;
    borderName = b.name;
    motifs = [harmoniousSecondary(f, 'light'), harmoniousSecondary(f, 'analogous'), shade(b, 0.25)];
    trim = ivory(r);
  } else if (style === 'kilim') {
    const f = paintColor(r, { weights: { terracotta: 0.3, oxblood: 0.2, ochre: 0.15, cream: 0.15, charcoal: 0.1, olive: 0.1 } });
    const b = paintColor(r, { weights: { charcoal: 0.3, cream: 0.3, ochre: 0.2, 'slate blue': 0.1, teal: 0.1 } });
    field = f;
    border = b;
    fieldName = f.name;
    borderName = b.name;
    motifs = [accentColor(r, f), harmoniousSecondary(f, 'dark'), harmoniousSecondary(f, 'light')];
    trim = ivory(r);
  } else if (style === 'braided') {
    field = fabricColor(r, { mood: 'muted' });
    border = accentColor(r, field);
    motifs = [harmoniousSecondary(field, 'dark'), shade(field, 0.2), paintColor(r)];
    trim = shade(field, -0.15);
    trimName = 'fabric';
  } else if (style === 'shag') {
    const moodU = r.next();
    field = fabricColor(r, { mood: moodU < 0.6 ? 'neutral' : 'muted' });
    const modeU = r.next();
    border = shade(field, -0.12);
    motifs = [harmoniousSecondary(field, modeU < 0.5 ? 'light' : 'dark'), accentColor(r, field), shade(field, 0.1)];
    trim = shade(field, -0.1);
    trimName = 'fabric';
  } else if (style === 'bound') {
    const h = r.range(0.09, 0.11);
    const s = r.range(0.28, 0.4);
    const l = r.range(0.55, 0.68);
    field = capSaturation(h, s, l);
    border = shade(field, -0.12);
    const extra = paintColor(r);
    motifs = [shade(field, -0.18), shade(field, 0.12), extra];
    const leather = pickLeather(r);
    const paint = paintColor(r, { weights: { charcoal: 1, navy: 1, olive: 1, cream: 1 } });
    const neutral = fabricColor(r, { mood: 'neutral' });
    const choiceU = r.next();
    const choice = weightsAt(choiceU, { leather: 0.35, paint: 0.4, fabric: 0.25 });
    trim = choice === 'leather' ? leather : choice === 'paint' ? paint : neutral;
    trimName = choice === 'paint' ? paint.name : choice;
    if (Math.abs(trim.l - field.l) < 0.12) trim = shade(trim, trim.l < field.l ? -0.2 : 0.2);
  } else {
    const moodU = r.next();
    field = fabricColor(r, { mood: moodU < 0.5 ? 'muted' : moodU < 0.8 ? 'bold' : 'neutral' });
    const mode = HARMONY_MODES[Math.min(HARMONY_MODES.length - 1, Math.floor(r.next() * HARMONY_MODES.length))];
    border = harmoniousSecondary(field, mode);
    motifs = [harmoniousSecondary(field, 'analogous'), harmoniousSecondary(field, 'dark'), shade(field, 0.15)];
    trim = shade(field, -0.2);
    trimName = 'fabric';
  }

  if (style === 'braided') {
    const [f, b, m1, m2] = spreadCoils([field, border, motifs[0], motifs[1]]);
    return {
      fieldColor: f.hex,
      borderColor: b.hex,
      motifColor: m1.hex,
      motifColor2: m2.hex,
      motifColor3: motifs[2].hex,
      trimColor: trim.hex,
      fieldName,
      borderName,
      trimName,
    };
  }
  const maxField = style === 'shag' ? MAX_SHAG_LIGHTNESS : MAX_LIGHTNESS;
  const cappedField = capLight(field, maxField);
  const cappedBorder = separate(cappedField, capLight(border, maxField));
  const [, second, third] = style === 'persian' ? motifs.map((m) => contrastWith(m, cappedBorder)) : motifs;
  return {
    fieldColor: cappedField.hex,
    borderColor: cappedBorder.hex,
    motifColor: motifs[0].hex,
    motifColor2: second.hex,
    motifColor3: third.hex,
    trimColor: trim.hex,
    fieldName,
    borderName,
    trimName,
  };
}

const DOT_FIT_STEPS = 48;
const DOT_FIT_SPREAD = 0.15;

function dotEdgeClearance(half, spacing, radius, phase) {
  const wrap = (v) => v - Math.floor(v);
  const toCentre = (edge) => Math.abs(wrap(edge / spacing + phase) - 0.5);
  return Math.min(toCentre(half), toCentre(-half)) - radius;
}

const DOT_FIT_SEEDS = 160;
const DOT_MIN_RADIUS = 0.08;

function fitDots(base, radius, layout, patternSeed) {
  let best = { spacing: base, patternSeed, radius, score: -Infinity, clearance: -1 };
  for (let k = 0; k < DOT_FIT_SEEDS; k++) {
    const candidateSeed = k === 0 ? patternSeed : (patternSeed + k * 37) % 10000;
    const seed = patternSeedValue(candidateSeed);
    const phaseX = (seed * 17) % 1;
    const phaseZ = (seed * 31) % 1;
    for (let i = 0; i <= DOT_FIT_STEPS; i++) {
      const spacing = round(base * (1 - DOT_FIT_SPREAD + (2 * DOT_FIT_SPREAD * i) / DOT_FIT_STEPS), 0.001);
      const clearance = Math.min(dotEdgeClearance(layout.fieldHx, spacing, radius, phaseX), dotEdgeClearance(layout.fieldHz, spacing, radius, phaseZ));
      const score = Math.min(clearance, 0) * 100 - Math.abs(spacing - base) - k * 0.0005;
      if (score > best.score) best = { spacing, patternSeed: candidateSeed, radius, score, clearance };
    }
    if (best.clearance >= 0 && k >= 8) break;
  }
  if (best.clearance < 0) best.radius = Math.max(DOT_MIN_RADIUS, radius + best.clearance - 0.005);
  return best;
}

function motifSpacing(fieldMotif, spacingRange, spacingU, widthRange, widthU, layout, patternSeed) {
  const width = widthRange ? round(lerp(widthRange[0], widthRange[1], widthU), 0.005) : 0;
  if (!spacingRange) return { spacing: 0, width, patternSeed };
  const base = round(lerp(spacingRange[0], spacingRange[1], spacingU), 0.005);
  if (fieldMotif !== 'dots') return { spacing: base, width, patternSeed };
  const fit = fitDots(base, width, layout, patternSeed);
  const fittedWidth = fit.radius < width ? Math.floor(fit.radius * 200) / 200 : width;
  return { spacing: fit.spacing, width: fittedWidth, patternSeed: fit.patternSeed };
}

function patternParams(style, kind, layout, r) {
  const motifU = r.next();
  const borderU = r.next();
  const spacingU = r.next();
  const widthU = r.next();
  const stepsU = r.next();
  const stepsV = r.next();
  const nested = r.int(1, 3);
  const shapeU = r.next();
  const radiusU = r.next();
  const cornersU = r.next();
  const axisU = r.next();
  const irregularU = r.next();
  const orderU = r.next();
  const drawnSeed = r.int(0, 9999);

  let fieldMotif = weightsAt(motifU, FIELD_MOTIFS[style]);
  if (fieldMotif === 'rings' && kind !== 'round') fieldMotif = style === 'shag' ? 'none' : weightsAt(motifU, { stripes: 0.3, lattice: 0.3, dots: 0.2 });
  const borderMotif = style === 'persian' && layout.borderWidth > 0 ? weightsAt(borderU, { none: 0.45, dots: 0.25, floral: 0.3 }) : 'none';

  const spacingRanges = {
    diamond: style === 'kilim' ? [0.2, 0.45] : [0.18, 0.4],
    lattice: [0.18, 0.28],
    stripes: [0.12, 0.5],
    rings: [0.1, 0.25],
    dots: [0.15, 0.3],
    floral: [0.1, 0.16],
  };
  const widthRanges = {
    diamond: [0.06, 0.18],
    medallion: [0.06, 0.18],
    lattice: [0.12, 0.18],
    stripes: [0.2, 0.6],
    rings: [0.3, 0.6],
    dots: [0.18, 0.3],
  };
  const spacingRange = spacingRanges[fieldMotif];
  const widthRange = widthRanges[fieldMotif];
  const motif = motifSpacing(fieldMotif, spacingRange, spacingU, widthRange, widthU, layout, drawnSeed);
  const bandedMotif = fieldMotif === 'diamond' || fieldMotif === 'medallion';
  const medallion = fieldMotif === 'medallion';
  const repeat = medallion ? (kind === 'oval' || kind === 'round' ? 1 : clamp(Math.round((0.9 * layout.fieldHx) / layout.fieldHz), kind === 'runner' ? 2 : 1, 4)) : 0;
  const radiusBase = medallion ? Math.min((2 * layout.fieldHx) / repeat, 2 * layout.fieldHz) : 0;
  const stripes = fieldMotif === 'stripes';
  const irregularRanges = { kilim: [0.4, 1], bound: [0, 0.2], modern: [0, 0.3] };
  const irregularRange = irregularRanges[style];

  const corners = medallion && style === 'persian' && kind === 'rect' && repeat === 1 && cornersU < 0.6;
  let steps = 0;
  if (style === 'kilim' && bandedMotif) steps = 3 + Math.floor(stepsU * 4);
  else if (style === 'persian' && medallion && stepsU >= 0.6) steps = 4 + Math.floor(stepsV * 3);
  let medallionShape = 'none';
  if (medallion) medallionShape = style === 'kilim' ? 'stepped' : weightsAt(shapeU, kind === 'round' ? { round: 0.6, stepped: 0.4 } : kind === 'oval' ? { round: 0.5, stepped: 0.3, lozenge: 0.2 } : { lozenge: 0.5, round: 0.3, stepped: 0.2 });
  if (medallionShape === 'stepped' && steps === 0) steps = 4;

  return {
    fieldMotif,
    borderMotif,
    motifSpacing: motif.spacing,
    motifWidth: motif.width,
    motifSteps: steps,
    motifNested: bandedMotif ? nested : 0,
    medallionShape,
    medallionRadius: medallion ? round(lerp(0.24, 0.36, radiusU) * radiusBase * (corners ? 0.8 : 1), 0.005) : 0,
    medallionRepeat: repeat,
    medallionCorners: corners,
    stripeAxis: stripes ? (kind === 'runner' ? 'x' : axisU < 0.75 ? 'x' : 'z') : null,
    stripeIrregular: stripes && irregularRange ? round(lerp(irregularRange[0], irregularRange[1], irregularU), 0.01) : 0,
    coilOrder: style === 'braided' ? (orderU < 0.6 ? 'banded' : 'random') : 'none',
    patternSeed: motif.patternSeed,
  };
}

function finishParams(style, palette, r) {
  const textureU = r.next();
  const threadU = r.next();
  const abrashU = r.next();
  const noiseU = r.next();
  const trimU = r.next();
  const roughnessU = r.next();

  const textureWeights = style === 'bound' ? { herringbone: 0.7, linen: 0.3 } : { linen: 0.4, boucle: 0.2, herringbone: 0.2, flat: 0.2 };
  const fieldTexture = style === 'shag' ? 'boucle' : weightsAt(textureU, textureWeights);
  const traditional = style === 'persian' || style === 'kilim';
  const trimTexture = palette.trimName === 'leather' ? 'flat' : trimU < 0.6 ? 'linen' : 'flat';
  return {
    fieldTexture,
    thread: round(style === 'shag' ? lerp(2, 3.5, threadU) : lerp(0.8, 1.3, threadU), 0.01),
    abrash: round(traditional ? lerp(0.08, 0.25, abrashU) : lerp(0, 0.08, abrashU), 0.01),
    pileNoise: round(lerp(0.1, 0.4, noiseU), 0.01),
    trimTexture,
    roughness: round(style === 'modern' ? lerp(0.7, 0.9, roughnessU) : lerp(0.85, 0.95, roughnessU), 0.01),
  };
}

export function generateRugParams(g) {
  const style = rollStyle(g, STYLES);
  const kind = rollCycle(g, 'kind', KINDS);
  const size = g.roll('size', (r) => sizeParams(style, kind, r));
  const edge = g.roll('edge', (r) => edgeParams(style, kind, size, r));
  const layout = g.roll('layout', (r) => layoutParams(style, size, edge, r));
  const palette = g.roll('palette', (r) => paletteParams(style, r));
  const pattern = g.roll('pattern', (r) => patternParams(style, kind, layout, r));
  const finish = g.roll('finish', (r) => finishParams(style, palette, r));
  return { seed: g.seed, type: 'rug', style, kind, ...size, ...edge, ...layout, ...palette, ...pattern, ...finish };
}

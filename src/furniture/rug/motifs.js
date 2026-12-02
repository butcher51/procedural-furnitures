import { shade, swatch } from '../../core/palette.js';

const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

function ornamentField(p, motif, extra) {
  return {
    kind: 'ornament',
    colors: [p.fieldColor, p.motifColor, p.motifColor2, p.motifColor3],
    motif,
    abrash: p.abrash,
    pile: p.pileNoise,
    fieldX: p.fieldHx,
    fieldZ: p.fieldHz,
    seed: p.patternSeed,
    scale: 1,
    ...extra,
  };
}

function plainTexture(p) {
  const thread = 0.004 * p.thread;
  if (p.fieldTexture === 'linen') return { kind: 'linen', colors: [p.fieldColor], thread, strength: 0.4, texture: 'linen', seed: p.patternSeed };
  if (p.fieldTexture === 'boucle') return { kind: 'linen', colors: [p.fieldColor], thread, strength: 0.5, texture: 'boucle', seed: p.patternSeed };
  if (p.fieldTexture === 'herringbone') {
    const band = clamp(0.03 * p.thread, 0.02, 0.04);
    return { kind: 'herringbone', colors: [p.fieldColor, p.motifColor], band, spacing: band / 3, width: 0.45, seed: p.patternSeed };
  }
  return null;
}

export function fieldSpec(p) {
  switch (p.fieldMotif) {
    case 'medallion':
      return ornamentField(p, 'medallion', {
        radius: p.medallionRadius,
        repeat: p.medallionRepeat,
        corners: p.medallionCorners,
        shape: p.medallionShape,
        steps: p.motifSteps,
        nested: p.motifNested,
        width: p.motifWidth,
      });
    case 'diamond':
      return ornamentField(p, 'diamond', { spacing: p.motifSpacing, width: p.motifWidth, steps: p.motifSteps, nested: p.motifNested });
    case 'lattice':
      return ornamentField(p, 'diamond', { spacing: p.motifSpacing, width: p.motifWidth, nested: 0 });
    case 'stripes':
      return ornamentField(p, 'stripes', { spacing: p.motifSpacing, width: p.motifWidth, axis: p.stripeAxis ?? 'x', irregular: p.stripeIrregular });
    case 'rings':
      return ornamentField(p, 'rings', { spacing: p.motifSpacing, width: p.motifWidth });
    case 'dots':
      return { kind: 'dots', colors: [p.fieldColor, p.motifColor], spacing: p.motifSpacing, size: p.motifWidth, layout: 'offset', seed: p.patternSeed };
    case 'floral':
      return {
        kind: 'floral',
        colors: [p.fieldColor, p.motifColor, p.motifColor2, shade(swatch(p.fieldColor), 0.1).hex],
        spacing: p.motifSpacing,
        size: 0.28,
        seed: p.patternSeed,
      };
    default:
      return plainTexture(p);
  }
}

export function borderSpec(p) {
  if (p.borderMotif === 'dots') {
    return { kind: 'dots', colors: [p.borderColor, p.motifColor3], spacing: clamp(p.borderWidth / 3, 0.035, 0.06), size: 0.25, layout: 'offset', seed: p.patternSeed };
  }
  if (p.borderMotif === 'floral') {
    return {
      kind: 'floral',
      colors: [p.borderColor, p.motifColor3, p.motifColor, shade(swatch(p.borderColor), -0.1).hex],
      spacing: clamp(p.borderWidth * 0.8, 0.06, 0.12),
      seed: p.patternSeed,
    };
  }
  return { kind: 'ornament', motif: 'plain', colors: [p.borderColor], abrash: p.abrash, pile: p.pileNoise, seed: p.patternSeed };
}

export function trimSpec(p) {
  if (p.trimTexture === 'linen') return { kind: 'linen', colors: [p.trimColor], thread: 0.003, strength: 0.4, texture: 'linen', seed: p.patternSeed };
  return null;
}

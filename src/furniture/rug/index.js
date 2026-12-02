import { KINDS, STYLES, generateRugParams, isCircle } from './params.js';
import { buildRug } from './build.js';

export const SIZE_FIELDS = ['length', 'width', 'hx', 'hz', 'thickness', 'outlineShape', 'corner', 'wobble', 'lobes', 'lobePhase', 'edgeRadius', 'outlineSteps'];
export const EDGE_FIELDS = [
  'edgeKind', 'fringeLength', 'fringeCount', 'fringeTaper', 'fringeSplay', 'fringeJitter', 'fringeHeight', 'endBand', 'bindingWidth',
  'bindingLift', 'sergeWidth', 'sergeLift', 'overallLength', 'overallWidth', 'edgeInset',
];
export const LAYOUT_FIELDS = [
  'guardCount', 'guardWidth', 'borderWidth', 'carveDepth', 'fieldInset', 'fieldHx', 'fieldHz', 'coilPitch', 'coilCount', 'coilRidge',
  'pileStep', 'pileJitter', 'innerBandGap', 'innerBandWidth', 'pileSeed',
];
export const PALETTE_FIELDS = ['fieldColor', 'borderColor', 'motifColor', 'motifColor2', 'motifColor3', 'trimColor', 'fieldName', 'borderName', 'trimName'];
export const PATTERN_FIELDS = [
  'fieldMotif', 'borderMotif', 'motifSpacing', 'motifWidth', 'motifSteps', 'motifNested', 'medallionShape', 'medallionRadius',
  'medallionRepeat', 'medallionCorners', 'stripeAxis', 'stripeIrregular', 'coilOrder', 'patternSeed',
];
export const FINISH_FIELDS = ['fieldTexture', 'thread', 'abrash', 'pileNoise', 'trimTexture', 'roughness'];

const cm = (m) => String(Math.round(m * 100));
const mm = (m) => String(Math.round(m * 1000));

function sizeText(p) {
  if (isCircle(p)) return `⌀ ${cm(p.length)} cm`;
  return `${cm(p.width)} × ${cm(p.length)} cm`;
}

function edgeText(p) {
  switch (p.edgeKind) {
    case 'fringe': return `fringe ${cm(p.fringeLength)} cm × ${p.fringeCount}`;
    case 'tassels': return `tassels × ${p.fringeCount} · end band`;
    case 'binding': return `binding ${(p.bindingWidth * 100).toFixed(1)} cm (${p.trimName})`;
    case 'serged': return 'serged';
    default: return 'none';
  }
}

function borderText(p) {
  if (p.borderWidth <= 0) return 'none';
  if (p.carveDepth > 0) return `carved border ${cm(p.borderWidth)} cm`;
  return `border ${cm(p.borderWidth)} cm${p.guardCount > 0 ? ` · ${p.guardCount} guard${p.guardCount > 1 ? 's' : ''}` : ''}`;
}

function fieldText(p) {
  switch (p.fieldMotif) {
    case 'medallion': return `medallion${p.medallionRepeat > 1 ? ` × ${p.medallionRepeat}` : ''} (${p.medallionShape})`;
    case 'diamond': return p.motifSteps > 0 ? 'stepped diamonds' : 'diamonds';
    case 'lattice': return 'trellis';
    case 'stripes': return p.stripeIrregular > 0.3 ? 'stripes (rag)' : 'stripes';
    case 'coils': return `coils, ${p.coilOrder}`;
    case 'none': return 'plain';
    default: return p.fieldMotif;
  }
}

function textureText(p) {
  const base = p.style === 'bound' && p.fieldTexture === 'herringbone' ? 'jute herringbone' : p.fieldTexture === 'boucle' ? 'bouclé' : p.fieldTexture === 'flat' ? 'plain' : p.fieldTexture;
  return p.abrash >= 0.08 ? `${base} · abrash` : base;
}

function swatchesOf(p) {
  const list = [p.fieldColor];
  if (p.borderWidth > 0 || p.style === 'braided') list.push(p.borderColor);
  list.push(p.motifColor);
  if (p.fieldMotif !== 'none' || p.style === 'braided') list.push(p.motifColor2);
  if (p.guardCount > 0 || p.edgeKind === 'fringe' || p.edgeKind === 'tassels' || p.edgeKind === 'binding' || p.edgeKind === 'serged' || p.innerBandWidth > 0) list.push(p.trimColor);
  return list;
}

export default {
  id: 'rug',
  label: 'Rug',
  plural: 'rugs',
  styles: STYLES,
  kinds: KINDS,
  cell: { spacing: 3.2, spacingZ: 2.4, gridSize: 9 },
  mixWeight: 0.3,
  view: { soloElevation: 50 },
  maxSize: { width: 3.0, height: 0.07, depth: 2.3 },
  groups: [
    { id: 'style', label: 'Style', fields: ['style'] },
    { id: 'kind', label: 'Shape', fields: ['kind'] },
    { id: 'size', label: 'Size', reads: ['style', 'kind'], fields: SIZE_FIELDS },
    { id: 'edge', label: 'Edge', reads: ['style', 'kind', 'size'], fields: EDGE_FIELDS, appliesTo: (p) => p.style !== 'braided' },
    { id: 'layout', label: 'Layout', reads: ['style', 'size', 'edge'], fields: LAYOUT_FIELDS },
    { id: 'palette', label: 'Colours', reads: ['style'], fields: PALETTE_FIELDS },
    { id: 'pattern', label: 'Pattern', reads: ['style', 'kind', 'layout'], fields: PATTERN_FIELDS },
    { id: 'finish', label: 'Texture', reads: ['style', 'palette'], fields: FINISH_FIELDS },
  ],

  generateParams(g) {
    return generateRugParams(g);
  },

  build(p, kit) {
    return buildRug(p, kit);
  },

  describe(p) {
    const layoutRows = [['Border', borderText(p)]];
    if (p.style === 'braided') layoutRows.push(['Coils', `${p.coilCount} coils`]);
    if (p.style === 'shag') layoutRows.push(['Pile', `shaggy (lumps ${mm(p.pileJitter)} mm)`]);
    if (p.style === 'bound') layoutRows.push(['Inner band', `${mm(p.innerBandWidth)} mm`]);
    const patternRows = [['Field', fieldText(p)]];
    if (p.style === 'persian') patternRows.push(['Border', p.borderMotif === 'none' ? 'plain' : p.borderMotif]);
    return {
      sections: [
        { group: 'style', rows: [['Style', p.style === 'modern' && p.carveDepth > 0 ? 'modern (carved)' : p.style]] },
        { group: 'kind', rows: [['Shape', p.outlineShape === 'pebble' ? 'pebble' : p.kind]] },
        {
          group: 'size',
          rows: [['Size', sizeText(p)], ['Thickness', p.style === 'shag' ? `pile ${mm(p.thickness)} mm` : `${mm(p.thickness)} mm`]],
        },
        { group: 'edge', rows: [['Edge', edgeText(p)]] },
        { group: 'layout', rows: layoutRows },
        { group: 'palette', rows: [['Colours', { swatches: swatchesOf(p) }]] },
        { group: 'pattern', rows: patternRows },
        { group: 'finish', rows: [['Texture', textureText(p)]] },
      ],
      swatches: swatchesOf(p),
    };
  },
};

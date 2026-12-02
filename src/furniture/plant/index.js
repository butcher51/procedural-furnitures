import { generatePlantParams, STYLE_WEIGHTS, KIND_WEIGHTS } from './params.js';
import { buildPlant } from './build.js';

const cm = (m) => `${Math.round(m * 100)} cm`;
const num = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const PLANT_LABEL = { monstera: 'Monstera', fiddle: 'Fiddle-leaf fig', sword: 'Snake plant', palm: 'Palm', cactus: 'Cactus', trailing: 'Trailing plant' };
const POT_LABEL = { tapered: 'tapered pot', cylinder: 'cylinder', belly: 'belly urn', bowl: 'bowl', square: 'square planter', footed: 'footed pot' };
const FORM_LABEL = {
  monstera: { open: 'open', pole: 'moss pole' },
  fiddle: { column: 'single trunk', bush: 'bush', standard: 'standard' },
  sword: { fan: 'fan', clumps: 'clumps' },
  palm: { fountain: 'fountain', canes: 'canes' },
  cactus: { column: 'columns', cluster: 'cluster', rosette: 'rosette' },
  trailing: { vines: 'vines' },
};
const RIM_LABEL = { band: 'collar', roll: 'rolled', flare: 'flared', none: 'plain' };
const DRESSING_LABEL = { soil: 'soil', bark: 'bark', moss: 'moss', pebbles: 'pebbles' };
const VARIEGATION_LABEL = { edge: 'edged', bands: 'banded', splash: 'splashed' };
const STONE_FINISH = { 'white marble': 'marble', 'black marble': 'marble', travertine: 'travertine', 'grey terrazzo': 'terrazzo' };

const hasStandFinish = (p) => p.standFinish !== 'none' && p.standFinish !== 'match';
const paletteApplies = (p) => ['glazed', 'matte', 'pattern'].includes(p.potFinish) || p.standFinish === 'painted';

function plantLabel(p) {
  if (p.style === 'trailing') return `${num(p.vineCount, 'vine', 'vines')} · ${cm(p.vineLength)}`;
  if (p.style === 'palm') return num(p.leafCount, p.form === 'canes' ? 'frond' : 'frond', 'fronds');
  if (p.style === 'sword') return num(p.leafCount, 'blade', 'blades');
  if (p.style === 'cactus') return p.form === 'rosette' ? num(p.leafCount, 'blade', 'blades') : num(p.leafCount, 'body', 'bodies');
  return num(p.leafCount, 'leaf', 'leaves');
}

function standLabel(p) {
  if (p.standKind === 'saucer') return 'saucer';
  if (p.standKind === 'legs') return `${p.legCount} legs · ${cm(p.standHeight)}`;
  if (p.standKind === 'pedestal') return `pedestal · ${cm(p.standHeight)}`;
  return 'none';
}

function potFinishLabel(p) {
  if (p.potFinish === 'stone') return STONE_FINISH[p.stoneName];
  if (p.potFinish === 'wood') return `${p.woodName} staves`;
  if (p.potFinish === 'pattern') return { ticking: 'striped', dots: 'dotted', herringbone: 'woven' }[p.potPattern.kind];
  return p.potFinish;
}

function standFinishLabel(p) {
  if (p.standFinish === 'wood') return `${p.woodName} wood`;
  return p.standFinish;
}

export default {
  id: 'plant',
  label: 'Plant',
  plural: 'plants',
  styles: STYLE_WEIGHTS,
  kinds: KIND_WEIGHTS,
  cell: { spacing: 1.5, gridSize: 11 },
  mixWeight: 1,
  maxSize: { width: 1.35, height: 2.25, depth: 1.35 },
  groups: [
    { id: 'style', label: 'Style', fields: ['style'] },
    { id: 'kind', label: 'Pot', fields: ['kind'] },
    {
      id: 'shape',
      label: 'Shape',
      reads: ['style', 'kind'],
      fields: [
        'form', 'plantHeight', 'spread', 'potDiameter', 'potHeight', 'taper', 'bellyAt', 'neck', 'rim', 'rimHeight', 'rimOut', 'wall', 'soilDepth', 'footedBody', 'footHeight', 'sides',
        'sectionExponent', 'standKind',
      ],
    },
    {
      id: 'stand',
      label: 'Stand',
      reads: ['style', 'shape'],
      appliesTo: (p) => p.standKind !== 'none',
      fields: [
        'standHeight', 'saucerDiameter', 'legCount', 'legThickness', 'legSides', 'legTaper', 'legSplay', 'ringLift', 'legHeight', 'legInset', 'railRadius', 'pedestalBase', 'pedestalRadius',
        'columnRadius', 'capRadius',
      ],
    },
    {
      id: 'foliage',
      label: 'Plant',
      reads: ['style', 'kind', 'shape', 'stand'],
      fields: [
        'foliageSeed', 'density', 'leafScale', 'droop', 'lobes', 'vineLeaf', 'vineCount', 'vineLength', 'leafColor', 'leafColor2', 'variegation', 'variegationColor', 'stemColor', 'hasFlowers',
        'flowerColor', 'topDressing', 'dressingColor', 'leafCount', 'foliageTris', 'overallHeight',
      ],
    },
    { id: 'palette', label: 'Colours', reads: ['foliage'], appliesTo: paletteApplies, fields: ['paint', 'accent'] },
    {
      id: 'finish',
      label: 'Finish',
      reads: ['kind', 'shape', 'stand', 'palette'],
      fields: ['potFinish', 'potPattern', 'stoneName', 'potColor', 'potSecondary', 'potRoughness', 'standFinish', 'woodName', 'grain', 'standColor'],
    },
  ],

  generateParams(g) {
    return generatePlantParams(g);
  },

  build(p, kit) {
    return buildPlant(p, kit);
  },

  describe(p) {
    const sections = [
      { group: 'style', rows: [['Plant', PLANT_LABEL[p.style]]] },
      { group: 'kind', rows: [['Pot', POT_LABEL[p.kind]]] },
      {
        group: 'shape',
        rows: [
          ['Size', `${(Math.round(p.overallHeight * 10) / 10).toFixed(1)} m tall · pot ⌀ ${Math.round(p.potDiameter * 100)} × ${Math.round(p.potHeight * 100)} cm`],
          ['Form', FORM_LABEL[p.style][p.form]],
          ['Rim', RIM_LABEL[p.rim]],
        ],
      },
    ];
    if (p.standKind !== 'none') sections.push({ group: 'stand', rows: [['Stand', standLabel(p)]] });
    const greens = [p.leafColor, p.leafColor2];
    if (p.variegation !== 'none') greens.push(p.variegationColor);
    sections.push({
      group: 'foliage',
      rows: [
        ['Plant', plantLabel(p)],
        [p.variegation === 'none' ? 'Greens' : `Greens (${VARIEGATION_LABEL[p.variegation]})`, { swatches: greens }],
        ['Topping', DRESSING_LABEL[p.topDressing]],
      ],
    });
    if (paletteApplies(p)) sections.push({ group: 'palette', rows: [['Colours', { swatches: [p.paint, p.accent] }]] });
    const finishRows = [['Pot finish', potFinishLabel(p)]];
    if (hasStandFinish(p)) finishRows.push(['Stand finish', standFinishLabel(p)]);
    sections.push({ group: 'finish', rows: finishRows });
    const swatches = [p.potColor, p.leafColor];
    if (p.standColor) swatches.push(p.standColor);
    if (p.potSecondary) swatches.push(p.potSecondary);
    return { sections, swatches };
  },
};

import { keyKind } from '../../core/roles.js';
import { buildWardrobe } from './build.js';
import { slidingLayout, surfaces, wardrobeLayout } from './layout.js';
import { generateWardrobeParams, LOOKS, STYLE_WEIGHTS } from './params.js';

const cm = (m) => `${Math.round(m * 100)} cm`;
const num = (n, one, many) => `${n} ${n === 1 ? one : many}`;

const STYLE_LABEL = { hinged: 'Hinged', sliding: 'Sliding', armoire: 'Armoire', rack: 'Garment rack' };
const LOOK_LABEL = {
  modern: 'Modern', midcentury: 'Mid-century', shaker: 'Shaker', flush: 'Flush', shoji: 'Shoji', barn: 'Barn door', classic: 'Classic',
  provincial: 'Provincial', cottage: 'Cottage', tube: 'Tube', aframe: 'A-frame', pipe: 'Pipe', turned: 'Turned',
};
const HANDLE_LABEL = {
  knob: 'knobs', bar: 'bar pulls', cup: 'cup pulls', ring: 'iron rings', cutout: 'cut-out pulls', groove: 'push to open', lip: 'edge pulls', tab: 'leather tabs', none: 'none',
};
const HARDWARE_LABEL = { brass: 'brass', black: 'black', metal: 'steel', white: 'white ceramic', wood: 'wooden', leather: '', front: '', none: '' };
const TOP_LABEL = { flush: 'flush', cornice: 'cornice', pediment: 'arched pediment' };
const FOOT_LABEL = { bar: 'bar feet', casters: 'casters', plank: 'plank base', flange: 'floor flanges', splay: 'splayed A-frame', cross: 'cross feet' };
const FRAME_LABEL = { black: 'black steel', metal: 'steel', brass: 'brass', wood: 'wood' };
const MOOD_LABEL = { capsule: 'capsule', boutique: 'boutique', lived: 'lived-in' };

const paintApplies = (p) => Object.values(p.roles).some((k) => k && k.startsWith('solid:'));

function topLabel(p) {
  if (p.topKind === 'overhang') return `${Math.round(p.topOverhang * 1000)} mm overhang`;
  return TOP_LABEL[p.topKind];
}

function baseLabel(p) {
  switch (p.baseKind) {
    case 'legs': return `${p.legCount} legs · ${p.legSplay > 0 ? 'splayed' : p.legTaper < 0.95 ? 'tapered' : 'straight'}`;
    case 'frameLegs': return `${p.legCount} legs + rail frame`;
    case 'plinth': return 'plinth';
    case 'skirt': return `${p.skirtCut === 'arch' ? 'arched' : 'notched'} skirt`;
    case 'bun': return 'bun feet';
    case 'panelEnds': return p.endCut === 'notch' ? 'slab ends · notched' : 'slab ends';
    default: return `${FOOT_LABEL[p.rackFoot]}${p.rackShelf ? (p.rackFoot === 'plank' ? ' · shoe shelf' : ' · shelf') : ''}${p.rackTopShelf ? ' · top shelf' : ''}`;
  }
}

function layoutLabel(p) {
  if (p.style === 'sliding') {
    const { layout } = slidingLayout(p);
    return `${num(layout.fronts.length, 'sliding panel', 'sliding panels')}${p.slideOpen > 0 ? ' · one open' : ''}`;
  }
  const { stats } = wardrobeLayout(p).layout;
  const parts = [];
  if (stats.doors) parts.push(num(stats.doors, 'door', 'doors'));
  if (stats.drawers) parts.push(num(stats.drawers, 'drawer', 'drawers'));
  if (stats.open) parts.push('open rail');
  return parts.join(' · ');
}

function frontsLabel(p) {
  if (p.look === 'shoji') return 'shoji lattice';
  if (p.look === 'barn') return `barn · ${p.braceKind === 'none' ? 'plank' : `${p.braceKind.toUpperCase()} brace`}`;
  const insert = p.insertKind !== 'none' ? ` · ${p.insertKind}` : '';
  const mirror = p.mirrorDoors !== 'none' && p.insertKind !== 'mirror' ? ' · mirror' : '';
  return `${p.construction === 'inset' && p.style !== 'sliding' ? 'inset' : p.style === 'sliding' ? 'flush' : 'overlay'} · ${p.doorStyle}${insert}${mirror}`;
}

function handlesLabel(p) {
  const finish = HARDWARE_LABEL[p.hardwareFinish];
  if (p.drawerHandle === 'tab') return HANDLE_LABEL.tab;
  if (p.drawerHandle === 'none' || p.doorHandle === 'groove' || p.doorHandle === 'cutout') return HANDLE_LABEL[p.doorHandle];
  const kind = p.doorHandle === 'bar' && p.barLength > 0.4 ? 'long bars' : HANDLE_LABEL[p.doorHandle];
  return finish ? `${finish} ${kind}` : kind;
}

function bodyLabel(p) {
  if (p.style === 'rack') return FRAME_LABEL[p.rackFrameFinish];
  return p.bodyFinish === 'wood' ? `${p.woodName} (${p.grain} grain)` : 'painted';
}

function frontsFinishLabel(p) {
  const base = { match: 'match body', painted: 'painted', accent: 'accent', metal: 'charcoal' }[p.frontFinish];
  return p.mirrorDoors !== 'none' ? `${base} · mirror` : base;
}

function clothesLabel(p) {
  return p.garmentCount ? `${p.garmentCount} garments · ${MOOD_LABEL[p.clothesMood]}` : `${MOOD_LABEL[p.clothesMood]}`;
}

const GROUPS = [
  { id: 'style', label: 'Style', fields: ['style'] },
  { id: 'look', label: 'Look', reads: ['style'], fields: ['look'] },
  {
    id: 'shape',
    label: 'Shape',
    reads: ['style', 'look'],
    fields: [
      'leafCount', 'unitWidth', 'width', 'height', 'depth', 'panel', 'topKind', 'topThickness', 'topOverhang', 'crownHeight', 'crownProjection', 'pedimentRise',
    ],
  },
  {
    id: 'base',
    label: 'Base',
    reads: ['style', 'look', 'shape'],
    fields: [
      'baseKind', 'legCount', 'legHeight', 'legThickness', 'legSides', 'legTaper', 'legSplay', 'legInsetX', 'legInsetZ', 'apronHeight', 'plinthInset',
      'skirtCut', 'skirtCutHeight', 'skirtFoot', 'bunRadius', 'endCut', 'rackFrame', 'rackFoot', 'rackTube', 'rackShelf', 'rackShelfHeight', 'rackTopShelf',
    ],
  },
  {
    id: 'fronts',
    label: 'Fronts',
    reads: ['style', 'look', 'shape', 'base'],
    appliesTo: (p) => p.hasFronts,
    fields: [
      'template', 'plan', 'topRow', 'construction', 'gap', 'edge', 'reveal', 'frameWidth', 'frontThickness', 'frontBevel', 'doorStyle', 'insertKind', 'mirrorDoors',
      'drawerStyle', 'doorFrameWidth', 'grainMode', 'openBay', 'hatShelf', 'hatShelfDrop', 'slideOpen', 'slidePanel', 'slideDir', 'overlap', 'trackGap',
      'trackKind', 'paneSplit', 'paneMaterials', 'latticeCols', 'latticeRows', 'braceKind', 'interiorVisible', 'hasFronts',
    ],
  },
  {
    id: 'hardware',
    label: 'Hardware',
    reads: ['look', 'fronts'],
    appliesTo: (p) => p.hasFronts,
    fields: [
      'doorHandle', 'drawerHandle', 'handleY', 'barLength', 'barProfile', 'knobDiameter', 'ringDiameter', 'projection', 'cupWidth', 'cutoutWidth', 'cutoutHeight',
      'lipFraction', 'tabLength', 'doorInset', 'vPos',
    ],
  },
  { id: 'palette', label: 'Colours', appliesTo: paintApplies, fields: ['paint', 'accent'] },
  {
    id: 'finish',
    label: 'Finish',
    reads: ['style', 'look', 'base', 'fronts', 'hardware', 'palette'],
    fields: [
      'bodyFinish', 'frontFinish', 'crownFinish', 'woodName', 'grain', 'leatherName', 'hardwareFinish', 'baseFinish', 'rackFrameFinish', 'railFinish',
      'rackShelfFinish', 'mirrorColor', 'paintSheen', 'bodyColor', 'frontColor', 'crownColor', 'hardwareColor', 'baseColor', 'insertColor', 'frameColor',
      'railColor', 'roles',
    ],
  },
  {
    id: 'clothes',
    label: 'Clothes',
    reads: ['style', 'look', 'shape', 'base', 'fronts'],
    appliesTo: (p) => p.interiorVisible,
    fields: [
      'clothesMood', 'fillSeed', 'density', 'sortBy', 'hangerKind', 'hangerColor', 'garmentColors', 'accentGarment', 'shelfMood', 'garmentCount', 'kindsSummary',
    ],
  },
];

export default {
  id: 'wardrobe',
  label: 'Wardrobe',
  plural: 'wardrobes',
  styles: STYLE_WEIGHTS,
  cycled: { id: 'look', byStyle: LOOKS },
  cell: { spacing: 2.6, spacingZ: 2.2, gridSize: 7 },
  mixWeight: 0.5,
  groups: GROUPS,

  generateParams(g) {
    return generateWardrobeParams(g);
  },

  build(p, kit) {
    return buildWardrobe(p, kit);
  },

  surfaces(p) {
    return surfaces(p);
  },

  describe(p) {
    const rack = p.style === 'rack';
    const sections = [
      { group: 'style', rows: [['Style', STYLE_LABEL[p.style]]] },
      { group: 'look', rows: [['Look', LOOK_LABEL[p.look]]] },
    ];
    const shapeRows = [['Size', `${Math.round(p.width * 100)} × ${Math.round(p.depth * 100)} cm`], ['Height', `${cm(p.height)}${p.pedimentRise > 0 ? ` + ${cm(p.pedimentRise)} pediment` : ''}`]];
    if (!rack) shapeRows.push(['Top', topLabel(p)]);
    sections.push({ group: 'shape', rows: shapeRows });
    sections.push({ group: 'base', rows: [['Base', baseLabel(p)]] });
    if (p.hasFronts) {
      sections.push({ group: 'fronts', rows: [['Layout', layoutLabel(p)], ['Fronts', frontsLabel(p)]] });
      sections.push({ group: 'hardware', rows: [['Handles', handlesLabel(p)]] });
    }
    if (paintApplies(p)) sections.push({ group: 'palette', rows: [['Colours', { swatches: [p.paint, p.accent] }]] });
    sections.push({ group: 'finish', rows: [['Body', bodyLabel(p)], ...(rack ? [] : [['Fronts', frontsFinishLabel(p)]])] });
    if (p.interiorVisible) {
      sections.push({ group: 'clothes', rows: [['Clothes', clothesLabel(p)], ['Colours', { swatches: p.garmentColors }]] });
    }
    const swatches = [rack ? p.frameColor : p.bodyColor];
    if (!rack && p.frontColor && p.frontColor !== p.bodyColor) swatches.push(p.frontColor);
    if (p.hardwareColor && p.roles.hardware && keyKind(p.roles.hardware) !== 'wood') swatches.push(p.hardwareColor);
    if (p.interiorVisible) swatches.push(p.garmentColors[0]);
    return { sections, swatches };
  },
};

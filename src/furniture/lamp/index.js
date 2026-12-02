import { generateLampParams, STYLE_WEIGHTS } from './params.js';
import { buildLamp } from './build.js';
import { balanceOf, lampLayout, massTable } from './layout.js';

const cm = (m) => `${Math.round(m * 100)} cm`;
const meters = (m) => `${m.toFixed(2)} m`;

const STYLE_LABELS = { table: 'Table lamp', floor: 'Floor lamp', task: 'Task lamp', arc: 'Arc lamp', pendant: 'Pendant' };
const LIGHT_RANGE = { table: 3.5, floor: 5, task: 3, arc: 5, pendant: 5 };

const BASE_LABELS = {
  jar: 'ginger jar', gourd: 'gourd', column: 'column', candlestick: 'candlestick', stack: 'stacked spheres', trumpet: 'trumpet',
  block: 'block', disc: 'disc', cross: 'cross foot', tripodFoot: 'tripod foot', legs: 'wooden tripod', turned: 'turned column',
  cord: 'cord', rod: 'rod',
};

const usesPalette = (p) => p.usesPalette;

function warmth(kelvin) {
  if (kelvin <= 2400) return 'candle';
  return kelvin <= 3000 ? 'warm' : 'soft white';
}

function shadeLabel(p) {
  if (p.shadeKind === 'bare') return 'bare bulb';
  const pleated = p.pleated ? 'pleated ' : '';
  return `${pleated}${p.shadeKind} ⌀ ${cm(2 * p.shadeBottomR)}`;
}

function heightLabel(p) {
  if (p.style === 'arc') return `${meters(p.height)} · reach ${meters(p.reach)}`;
  if (p.style === 'pendant') return `drop ${cm(p.drop)}`;
  if (p.style === 'task') return cm(p.armPose.head[1] + 0.02);
  return p.style === 'table' ? cm(p.height) : meters(p.height);
}

function displayLabel(p) {
  if (p.stand === 'plinth') return `on a plinth (${cm(p.standHeight)})`;
  if (p.stand === 'gantry') return 'on a display gantry';
  return '—';
}

function shadeFinishLabel(p) {
  if (p.shadeFinish === 'opal') return 'opal glass';
  if (p.shadeFinish === 'none') return 'none';
  if (p.shadeFinish === 'metal') return p.shadeMetal === 'painted' ? 'painted metal' : `${p.shadeMetal} metal`;
  const pattern = p.shadePattern === 'none' ? '' : `${p.shadePattern.kind} `;
  return `${pattern}${p.shadeFinish}`;
}

function bodyLabel(p) {
  const finish = p.bodyFinish;
  if (finish === 'none') return p.cordColor === 'none' ? 'none' : `${p.cordColor === 'shade' ? 'shade-matched' : p.cordColor} cord`;
  if (finish === 'ceramic') return 'glazed ceramic';
  if (finish === 'wood') return `${p.woodName} wood`;
  if (finish === 'stone') return p.stoneName;
  if (finish === 'match') return p.matchMetal;
  return finish;
}

export default {
  id: 'lamp',
  label: 'Lamp',
  plural: 'lamps',
  styles: STYLE_WEIGHTS,
  cell: { spacing: 2.1, spacingZ: 1.5, gridSize: 11 },
  mixWeight: 1,
  groups: [
    { id: 'style', label: 'Style', fields: ['style'] },
    {
      id: 'shape',
      label: 'Shape',
      reads: ['style'],
      fields: [
        'form', 'shadeKind', 'height', 'shadeBottomR', 'shadeHeight', 'shadeTopRatio', 'pleated', 'pleatCount', 'reach', 'lowerArm',
        'upperArm', 'drop', 'stand', 'standHeight', 'standWidth', 'standDepth',
      ],
    },
    {
      id: 'base',
      label: 'Base',
      reads: ['style', 'shape'],
      fields: [
        'baseKind', 'bodyHeight', 'bodyRadius', 'footRatio', 'neckRatio', 'bulge', 'bodySides', 'stemRadius', 'baseRadius', 'baseHeight',
        'legCount', 'legHeight', 'legThickness', 'legSides', 'legTaper', 'legSplay', 'blockWidth', 'blockDepth', 'blockHeight',
        'lowerTilt', 'upperAngle', 'headTilt', 'armYaw', 'armPose', 'canopyRadius', 'fitter', 'finialKind',
      ],
    },
    { id: 'palette', label: 'Colours', appliesTo: usesPalette, fields: ['fabricMood', 'shadeFabric', 'paint', 'accent'] },
    {
      id: 'finish',
      label: 'Finish',
      reads: ['style', 'shape', 'base', 'palette'],
      fields: [
        'shadeFinish', 'shadeMetal', 'shadePattern', 'bodyFinish', 'glaze', 'woodName', 'woodColor', 'grain', 'stoneName', 'baseFinish',
        'hardwareFinish', 'matchMetal', 'brass', 'cordColor', 'standFinish', 'standColor', 'shadeColor', 'bodyColor', 'baseColor',
        'hardwareColor', 'cordHex', 'usesPalette', 'roles',
      ],
    },
    { id: 'light', label: 'Light', reads: ['style', 'shape'], fields: ['kelvin', 'glow', 'translucency', 'bulbKind', 'glowColor'] },
  ],

  generateParams(g, dna) {
    return generateLampParams(g, dna);
  },

  build(p, kit) {
    return buildLamp(p, kit);
  },

  lightSources(p) {
    const [x, y, z] = lampLayout(p).light;
    return [{ x, y, z, color: p.glowColor, strength: Math.min(1, Math.max(0.6, p.glow / 1.5)), range: LIGHT_RANGE[p.style] }];
  },

  balance(p) {
    if (p.style === 'arc') return balanceOf(massTable(p));
    return { x: 0, z: 0 };
  },

  describe(p) {
    const shape = [];
    if (p.style === 'table' || p.style === 'floor') shape.push(['Form', p.form]);
    shape.push(['Shade', shadeLabel(p)], ['Height', heightLabel(p)], ['Display', displayLabel(p)]);
    const base = [['Base', p.style === 'arc' ? (p.baseKind === 'block' ? 'marble block' : 'cast disc') : BASE_LABELS[p.baseKind]]];
    if (p.style === 'task') base.push(['Arm', `lower tilt ${Math.round(p.lowerTilt)}° · head ${Math.round(p.headTilt)}°`]);
    const sections = [
      { group: 'style', rows: [['Style', STYLE_LABELS[p.style]]] },
      { group: 'shape', rows: shape },
      { group: 'base', rows: base },
    ];
    if (p.usesPalette) sections.push({ group: 'palette', rows: [['Colours', { swatches: [p.shadeFabric, p.paint, p.accent] }]] });
    sections.push({
      group: 'finish',
      rows: [['Shade', shadeFinishLabel(p)], ['Body', bodyLabel(p)], ['Hardware', p.hardwareFinish === 'match' ? 'matched' : p.hardwareFinish]],
    });
    sections.push({
      group: 'light',
      rows: [['Light', `${p.kelvin} K · ${warmth(p.kelvin)}${p.shadeKind === 'bare' ? ` · ${p.bulbKind} bulb` : ''}`]],
    });
    const swatches = [p.shadeColor, p.bodyColor, p.hardwareColor, p.glowColor].filter(Boolean);
    return { sections, swatches };
  },
};

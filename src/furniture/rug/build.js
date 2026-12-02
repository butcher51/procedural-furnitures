import * as THREE from 'three';
import { asFloorLayer } from '../../core/materials.js';
import { paintVertices } from '../../core/fill.js';
import { stableUVGenerator } from '../../core/geometry.js';
import { hexToHsl } from '../../core/palette.js';
import { fringeComb } from './fringe.js';
import { hash01 } from './hash.js';
import { borderSpec, fieldSpec, trimSpec } from './motifs.js';
import { maxInset, rugOutline, outlinePoints } from './outline.js';
import { ringSlab } from './slab.js';

const THIN_RUG = 0.02;
const COIL_CONTRAST = 0.06;
const BAND_LIFT = 0.002;
const BAND_BEVEL = 0.003;
const BAND_MARGIN = 0.001;
const SHAG_CENTRE_MARGIN = 0.14;
const SHAG_RIM_MARGIN = 0.002;
const SHAG_PILE_RAMP = 0.04;
const COS45 = Math.SQRT1_2;

const six = (v) => Math.round(v * 1e6) / 1e6;

export function rugZones(p) {
  const outline = rugOutline(p);
  const zones = [];
  let depth = 0;
  const add = (id, width, lift = 0, extra = {}) => {
    depth += width;
    zones.push({ id, to: six(depth), lift, ...extra });
  };

  if (p.style === 'braided') {
    for (let i = 0; i < p.coilCount; i++) zones.push({ id: `coil${i}`, to: six((i + 1) * p.coilPitch), lift: 0, mid: true });
    const profile = (d) => (-p.coilRidge * (1 - Math.cos((2 * Math.PI * d) / p.coilPitch))) / 2;
    return { zones, cap: { id: `coil${p.coilCount - 1}`, lift: 0 }, profile };
  }

  if (p.edgeKind === 'binding') add('trim', p.bindingWidth, p.bindingLift);
  else if (p.edgeKind === 'serged') add('trim', p.style === 'shag' ? p.edgeRadius + SHAG_RIM_MARGIN : p.edgeInset, p.sergeLift);
  if (p.guardCount >= 1) add('trim', p.guardWidth);
  if (p.borderWidth > 0) add('border', p.borderWidth, -p.carveDepth);
  if (p.guardCount === 2) add('trim', p.guardWidth);
  if (p.innerBandWidth > 0) {
    add('field', p.innerBandGap);
    add('trim', p.innerBandWidth);
  }
  if (p.style === 'shag') {
    const reach = maxInset(outline) - SHAG_CENTRE_MARGIN;
    if (reach > depth + p.pileStep) zones.push({ id: 'field', to: six(reach), lift: 0, jitter: { amp: p.pileJitter, step: p.pileStep, seed: p.pileSeed, ramp: SHAG_PILE_RAMP } });
  }
  if (zones.length === 0) zones.push({ id: 'field', to: six(p.edgeRadius * 1.06), lift: 0 });
  return { zones, cap: { id: 'field', lift: 0 }, profile: null };
}

export function rimRole(p, zones) {
  if (p.style === 'braided' || zones[0].id !== 'field') return null;
  const spec = fieldSpec(p);
  const wraps = spec && (spec.kind !== 'ornament' || spec.motif !== 'plain') && ['ornament', 'dots', 'floral'].includes(spec.kind);
  return wraps ? 'trim' : null;
}

export function coilColours(p) {
  const palette = [p.fieldColor, p.borderColor, p.motifColor, p.motifColor2];
  const lightness = palette.map((hex) => hexToHsl(hex).l);
  const order = [];
  for (let i = 0; i < p.coilCount; i++) {
    const previous = i === 0 ? -1 : order[i - 1];
    const eligible = palette.map((_, c) => c).filter((c) => previous < 0 || Math.abs(lightness[c] - lightness[previous]) >= COIL_CONTRAST);
    if (eligible.length === 0) {
      const farthest = palette.map((_, c) => c).sort((a, b) => Math.abs(lightness[b] - lightness[previous]) - Math.abs(lightness[a] - lightness[previous]))[0];
      order.push(farthest);
    } else if (p.coilOrder === 'banded') {
      const start = previous < 0 ? p.pileSeed % palette.length : previous + 1;
      order.push(eligible.slice().sort((a, b) => ((a - start + 8) % 4) - ((b - start + 8) % 4))[0]);
    } else {
      order.push(eligible[Math.floor(hash01(p.pileSeed, i, 7) * eligible.length)]);
    }
  }
  return order.map((c) => palette[c]);
}

function bandGeometry(p, side) {
  const x1 = p.hx - BAND_MARGIN;
  const x0 = x1 - p.endBand;
  const height = p.thickness + BAND_LIFT;
  const r = Math.min(BAND_BEVEL, p.endBand / 3, height / 2);
  const shape = new THREE.Shape();
  shape.moveTo(x0, 0);
  shape.lineTo(x1, 0);
  shape.lineTo(x1, height - r);
  shape.lineTo(x1 - r * (1 - COS45), height - r + r * COS45);
  shape.lineTo(x1 - r, height);
  shape.lineTo(x0 + r, height);
  shape.lineTo(x0 + r * (1 - COS45), height - r + r * COS45);
  shape.lineTo(x0, height - r);
  const length = 2 * (p.hz - p.corner) - 0.01;
  const geometry = new THREE.ExtrudeGeometry(shape, { depth: length, bevelEnabled: false, UVGenerator: stableUVGenerator });
  geometry.translate(0, 0, -length / 2);
  geometry.deleteAttribute('uv');
  geometry.clearGroups();
  if (side < 0) {
    geometry.scale(-1, 1, 1);
    const position = geometry.getAttribute('position');
    for (let i = 0; i + 2 < position.count; i += 3) {
      const x = position.getX(i + 1);
      const y = position.getY(i + 1);
      const z = position.getZ(i + 1);
      position.setXYZ(i + 1, position.getX(i + 2), position.getY(i + 2), position.getZ(i + 2));
      position.setXYZ(i + 2, x, y, z);
    }
    geometry.computeVertexNormals();
  }
  return geometry;
}

export function buildRug(p, kit) {
  const outline = rugOutline(p);
  const { zones, cap, profile } = rugZones(p);
  const geometries = ringSlab({
    rimId: rimRole(p, zones),
    outline: outlinePoints(outline, outline.steps),
    thickness: p.thickness,
    edgeRadius: p.edgeRadius,
    zones,
    cap,
    profile,
  });
  const noShadow = p.thickness < THIN_RUG;
  const { materials } = kit;
  const parts = [];
  const add = (geometry, material, name) => {
    const mesh = new THREE.Mesh(geometry, material);
    mesh.name = name;
    if (noShadow) mesh.userData.noShadow = true;
    parts.push(mesh);
    return mesh;
  };
  const patterned = (spec, fallback, roughness) => asFloorLayer(spec ? materials.pattern(spec, { roughness }) : fallback());

  if (p.style === 'braided') {
    const colours = coilColours(p);
    const material = asFloorLayer(materials.vertexColor({ roughness: p.roughness }));
    zones.forEach((zone, i) => {
      const geometry = geometries[zone.id];
      if (geometry) add(paintVertices(geometry, colours[i]), material, `coil${i}`);
    });
    return parts;
  }

  const made = {};
  const roleMaterial = (role) => {
    if (made[role]) return made[role];
    if (role === 'field') made[role] = patterned(fieldSpec(p), () => materials.solid(p.fieldColor, p.roughness), p.roughness);
    else if (role === 'border') made[role] = patterned(borderSpec(p), () => materials.solid(p.borderColor, p.roughness), p.roughness);
    else {
      const roughness = p.trimName === 'leather' ? 0.6 : 0.9;
      made[role] = patterned(trimSpec(p), () => materials.solid(p.trimColor, roughness), roughness);
    }
    return made[role];
  };
  for (const [id, geometry] of Object.entries(geometries)) add(geometry, roleMaterial(id), `rug-${id}`);

  if (p.edgeKind === 'fringe' || p.edgeKind === 'tassels') {
    const z = p.hz - p.corner;
    const tassels = p.edgeKind === 'tassels';
    for (const dir of [1, -1]) {
      const comb = fringeComb({
        x: p.hx,
        z0: -z,
        z1: z,
        count: p.fringeCount,
        length: p.fringeLength,
        taper: p.fringeTaper,
        height: p.fringeHeight,
        splay: p.fringeSplay,
        jitter: p.fringeJitter,
        seed: p.pileSeed,
        dir,
        widthFactor: tassels ? 0.6 : 0.9,
      });
      add(comb, roleMaterial('trim'), 'fringe');
    }
  }
  if (p.edgeKind === 'tassels') {
    for (const side of [1, -1]) add(bandGeometry(p, side), roleMaterial('trim'), 'endBand');
  }
  return parts;
}

import * as THREE from 'three';
import { shade, swatch } from '../../core/palette.js';
import { layoutFoliage, writeFoliage } from './foliage.js';
import { buildPot, buildStand, potProfile } from './pot.js';

export function potMaterial(p, materials) {
  if (p.potPattern) return materials.pattern({ ...p.potPattern, colors: p.potSecondary ? [p.potColor, p.potSecondary] : [p.potColor], seed: p.seed }, { roughness: p.potRoughness });
  if (p.potFinish === 'wood') return materials.wood(p.potColor, { grain: p.grain, seed: p.foliageSeed, roughness: 0.75 });
  return materials.solid(p.potColor, p.potRoughness);
}

export function standMaterial(p, materials) {
  if (p.standFinish === 'wood') return materials.wood(p.standColor, { grain: p.grain, seed: p.foliageSeed, roughness: 0.7 });
  if (p.standFinish === 'metal') return materials.frame(p.standColor, 'metal');
  return materials.solid(p.standColor, 0.8);
}

export function foliageColours(p) {
  return {
    leaf: p.leafColor,
    leaf2: p.leafColor2,
    stem: p.stemColor,
    trunk: p.stemColor,
    variegation: p.variegationColor,
    dressing: p.dressingColor,
    flower: p.flowerColor,
    moss: shade(swatch(p.leafColor2), -0.1, 0.9).hex,
  };
}

export function buildPlant(p, kit) {
  const { materials } = kit;
  const profile = potProfile(p);
  const potMat = potMaterial(p, materials);
  const parts = [...buildPot(p, potMat, profile)];
  const hasStand = p.standKind === 'legs' || p.standKind === 'pedestal' || p.kind === 'footed';
  if (hasStand) {
    const standMat = standMaterial(p, materials);
    for (const part of buildStand(p, standMat, profile)) parts.push(part);
  }
  const { records } = layoutFoliage(p);
  const plant = new THREE.Mesh(writeFoliage(records, foliageColours(p)), materials.vertexColor());
  plant.name = 'foliage';
  plant.userData.foliage = records;
  parts.push(plant);
  return parts;
}

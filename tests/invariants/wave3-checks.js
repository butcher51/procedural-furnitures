import * as THREE from 'three';
import { hexToHsl } from '../../src/core/palette.js';

const HEIGHT_TOLERANCE = 0.02;
const STAND_TOLERANCE = 0.001;
const FLOOR_FACE_TOLERANCE = 0.0002;
const FRINGE_TOP = 0.005;
const FRINGE_SINK = 0.0005;
const PLANT_MIN_Y = 0.015;
const RUG_MAX_LIGHTNESS = 0.8;
const RUG_MIN_BORDER_CONTRAST = 0.1;
const LIGHTNESS_SLACK = 0.01;
const CENTRED_TOLERANCE = 0.005;

const mm = (m) => `${(m * 1000).toFixed(1)} mm`;

export const distinctMaterials = (meshes) => [...new Set(meshes.map((mesh) => mesh.material))];

const windowFailure = (name, label, value, [lo, hi]) =>
  value >= lo - HEIGHT_TOLERANCE && value <= hi + HEIGHT_TOLERANCE ? [] : [`${name}: ${label} ${value.toFixed(3)} m outside [${lo}, ${hi}]`];

const LAMP_HEIGHT_WINDOW = {
  table: [0.9, 1.45],
  floor: [1.4, 1.85],
  task: [1.05, 1.45],
  arc: [1.9, 2.3],
  pendant: [1.8, 2.1],
};

export function lampStyleHeightWindow({ params, box }) {
  const range = LAMP_HEIGHT_WINDOW[params.style];
  return range ? windowFailure('styleHeightWindow', `${params.style} lamp top`, box.max.y, range) : [];
}

export function lampMaterialsAtMost5({ mergedMeshes }) {
  const materials = distinctMaterials(mergedMeshes);
  const failures = [];
  if (materials.length > 5) failures.push(`materialsAtMost5: ${materials.length} distinct materials`);
  const emissive = materials.filter((m) => m.userData?.role === 'emissive').length;
  if (emissive > 1) failures.push(`materialsAtMost5: ${emissive} emissive materials, at most 1 allowed`);
  return failures;
}

export function lampStandIsDisplay({ params, mergedMeshes }) {
  const display = mergedMeshes.filter((mesh) => mesh.material.userData?.display === true);
  const standStyles = ['table', 'task', 'pendant'];
  const failures = [];
  if (standStyles.includes(params.style) && display.length === 0) failures.push(`standIsDisplay: ${params.style} lamp has no mesh with a display material`);
  if (!standStyles.includes(params.style) && display.length > 0) failures.push(`standIsDisplay: ${params.style} lamp has a display stand`);
  const shared = display.filter((mesh) => mesh.material.userData?.role !== 'stand');
  if (shared.length > 0) failures.push('standIsDisplay: a display material is not in the stand role');
  return failures;
}

export function lampOnStand({ params, mergedMeshes }) {
  if (params.style !== 'table' && params.style !== 'task') return [];
  const lampMeshes = mergedMeshes.filter((mesh) => mesh.material.userData?.display !== true);
  if (lampMeshes.length === 0) return ['lampOnStand: no lamp mesh above the stand'];
  const box = new THREE.Box3();
  for (const mesh of lampMeshes) box.union(new THREE.Box3().setFromObject(mesh, true));
  return Math.abs(box.min.y - params.standHeight) <= STAND_TOLERANCE
    ? []
    : [`lampOnStand: lamp bottom ${box.min.y.toFixed(4)} m differs from standHeight ${params.standHeight.toFixed(4)} m by more than ${mm(STAND_TOLERANCE)}`];
}

export function foliageAboveFloor({ mergedMeshes }) {
  for (const mesh of mergedMeshes) {
    if (!mesh.material.vertexColors) continue;
    const y = new THREE.Box3().setFromObject(mesh, true).min.y;
    if (y < PLANT_MIN_Y) return [`foliageAboveFloor: vertex-colour part reaches y ${y.toFixed(4)} m, below ${PLANT_MIN_Y} m`];
  }
  return [];
}

export function plantMaterialsAtMost3({ mergedMeshes }) {
  const count = distinctMaterials(mergedMeshes).length;
  return count <= 3 ? [] : [`materialsAtMost3: ${count} distinct materials`];
}

export function rugFlatOnFloor({ mergedMeshes }) {
  const v = new THREE.Vector3();
  for (const mesh of mergedMeshes) {
    mesh.updateMatrixWorld(true);
    const position = mesh.geometry.attributes.position;
    const normal = mesh.geometry.attributes.normal;
    if (!normal) continue;
    for (let i = 0; i < position.count; i++) {
      const y = v.fromBufferAttribute(position, i).applyMatrix4(mesh.matrixWorld).y;
      if (normal.getY(i) < -0.5 && Math.abs(y) > FLOOR_FACE_TOLERANCE) return [`flatOnFloor: a downward face vertex sits at y ${mm(y)}, not on the floor`];
    }
  }
  return [];
}

export function rugFringeOnFloor({ partMeshes }) {
  for (const mesh of partMeshes.filter((m) => m.name === 'fringe')) {
    const box = new THREE.Box3().setFromObject(mesh, true);
    if (box.min.y < -FRINGE_SINK || box.max.y > FRINGE_TOP) return [`fringeOnFloor: fringe spans y [${mm(box.min.y)}, ${mm(box.max.y)}], outside [0, ${mm(FRINGE_TOP)}]`];
  }
  return [];
}

export function rugCentred({ box }) {
  const c = box.getCenter(new THREE.Vector3());
  return Math.abs(c.x) <= CENTRED_TOLERANCE && Math.abs(c.z) <= CENTRED_TOLERANCE
    ? []
    : [`centred: bbox centre (${mm(c.x)}, ${mm(c.z)}) off the axes`];
}

export function rugColoursReadOnFloor({ params }) {
  const failures = [];
  const lightness = (hex) => hexToHsl(hex).l;
  if (typeof params.fieldColor !== 'string') return failures;
  const field = lightness(params.fieldColor);
  if (field > RUG_MAX_LIGHTNESS + LIGHTNESS_SLACK) failures.push(`floor contrast: field lightness ${field.toFixed(3)} > ${RUG_MAX_LIGHTNESS}`);
  if (params.borderWidth > 0 && typeof params.borderColor === 'string') {
    const border = lightness(params.borderColor);
    if (border > RUG_MAX_LIGHTNESS + LIGHTNESS_SLACK) failures.push(`floor contrast: border lightness ${border.toFixed(3)} > ${RUG_MAX_LIGHTNESS}`);
    if (Math.abs(border - field) < RUG_MIN_BORDER_CONTRAST - LIGHTNESS_SLACK) {
      failures.push(`border contrast: |dl| ${Math.abs(border - field).toFixed(3)} < ${RUG_MIN_BORDER_CONTRAST}`);
    }
  }
  return failures;
}

const WARDROBE_HEIGHT_WINDOW = {
  hinged: [1.7, 2.25],
  sliding: [1.95, 2.25],
  armoire: [1.8, 2.25],
  rack: [1.45, 2.2],
};

export function wardrobeStyleWindow({ params, box }) {
  const range = WARDROBE_HEIGHT_WINDOW[params.style];
  return range ? windowFailure('styleWindow', `${params.style} wardrobe top`, box.max.y, range) : [];
}

export function wardrobeMaterialsAtMost4({ mergedMeshes }) {
  const count = distinctMaterials(mergedMeshes).length;
  return count <= 4 ? [] : [`materialsAtMost4: ${count} distinct materials`];
}

import { createHash } from 'node:crypto';
import { createKit } from '../../src/core/kit.js';
import { buildItem, generateItem } from '../../src/core/item.js';
import { createRng } from '../../src/core/rng.js';
import { disposeObject } from '../../src/core/merge.js';
import * as registry from '../../src/furniture/registry.js';

export const WAVE1_TYPES = ['chair', 'stool', 'table', 'bench', 'sofa'];
export const WAVE2_TYPES = ['shelf', 'cabinet', 'desk', 'bed'];
export const HASH_SCENE_SEED = 'w6';
export const HASH_COUNT = 200;
const HASHED_ATTRIBUTES = ['position', 'normal', 'uv', 'grain', 'color'];

function materialKey(material) {
  return JSON.stringify([
    material.type,
    material.color?.getHexString() ?? null,
    material.roughness ?? null,
    material.metalness ?? null,
    material.vertexColors ?? false,
    material.userData?.pattern ?? null,
  ]);
}

export const DIGEST_ABSOLUTE_TOLERANCE = 1e-5;
export const DIGEST_RELATIVE_TOLERANCE = 1e-8;
const DIGEST_PERIODS = [13, 31, 127];
const DIGEST_PRECISION = 1e6;
export const SUMS_PER_ATTRIBUTE = DIGEST_PERIODS.length + 3;
const SLOT_SCALES = [1, ...DIGEST_PERIODS, 1, 1];

function attributeSums(array) {
  const sums = new Array(SUMS_PER_ATTRIBUTE).fill(0);
  const length = array.length;
  for (let i = 0; i < length; i++) {
    const value = array[i];
    sums[0] += value;
    for (let p = 0; p < DIGEST_PERIODS.length; p++) sums[1 + p] += value * ((i % DIGEST_PERIODS[p]) + 1);
    sums[1 + DIGEST_PERIODS.length] += value * ((i + 1) / length);
    sums[2 + DIGEST_PERIODS.length] += value * value;
  }
  return sums;
}

export function digestObject(params, object) {
  const hash = createHash('sha256');
  hash.update(JSON.stringify(params));
  const sums = Object.fromEntries(HASHED_ATTRIBUTES.map((name) => [name, new Array(SUMS_PER_ATTRIBUTE).fill(0)]));
  object.traverse((o) => {
    if (!o.isMesh) return;
    const g = o.geometry;
    hash.update(materialKey(o.material));
    hash.update(`|vertices:${g.attributes.position.count}|tris:${(g.index ? g.index.count : g.attributes.position.count) / 3}|`);
    for (const name of HASHED_ATTRIBUTES) {
      const attribute = g.attributes[name];
      hash.update(`${name}:${attribute ? attribute.array.length : 0}|`);
      if (!attribute) continue;
      attributeSums(attribute.array).forEach((value, i) => {
        sums[name][i] += value;
      });
    }
  });
  const numbers = HASHED_ATTRIBUTES.flatMap((name) => sums[name]).map((v) => Math.round(v * DIGEST_PRECISION) / DIGEST_PRECISION + 0);
  return [hash.digest('hex').slice(0, 16), ...numbers];
}

export function digestsMatch(golden, actual) {
  if (!golden || !actual || golden.length !== actual.length || golden[0] !== actual[0]) return false;
  return golden.every((value, i) => i === 0 || Math.abs(value - actual[i]) <= SLOT_SCALES[(i - 1) % SUMS_PER_ATTRIBUTE] * DIGEST_ABSOLUTE_TOLERANCE + DIGEST_RELATIVE_TOLERANCE * Math.abs(value));
}

export function changedKeys(golden, actual) {
  const keys = new Set([...Object.keys(golden ?? {}), ...Object.keys(actual)]);
  return [...keys].filter((key) => !digestsMatch(golden?.[key], actual[key]));
}

export function rerollMap(definition, number) {
  const r = createRng(`${HASH_SCENE_SEED}/rerolls/${definition.id}/${number}`);
  const map = {};
  for (const group of definition.groups) {
    if (group.id === 'style') map.style = number % 7;
    else if (r.chance(0.5)) map[group.id] = r.int(1, 4);
  }
  return map;
}

export const rerollKey = (map) => Object.entries(map).map(([id, n]) => `${id}${n}`).join('.');

function hashItem(definition, kit, number, rerolls) {
  const params = generateItem(definition, HASH_SCENE_SEED, number, rerolls);
  const object = buildItem(definition, params, kit);
  const digest = digestObject(params, object);
  disposeObject(object);
  return digest;
}

export function typeHashes(types, count = HASH_COUNT) {
  const kit = createKit();
  const result = {};
  for (const type of types) {
    const definition = registry.get(type);
    const entries = {};
    for (let n = 1; n <= count; n++) {
      entries[n] = hashItem(definition, kit, n, {});
      const map = rerollMap(definition, n);
      entries[`${n}~${rerollKey(map)}`] = hashItem(definition, kit, n, map);
    }
    result[type] = entries;
  }
  return result;
}

export const wave1Hashes = ({ types = WAVE1_TYPES, count } = {}) => typeHashes(types, count);
export const wave2Hashes = ({ types = WAVE2_TYPES, count } = {}) => typeHashes(types, count);

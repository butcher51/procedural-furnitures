import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { WAVE2_TYPES, wave2Hashes } from '../helpers/geometry-hash.js';

const golden = JSON.parse(readFileSync(new URL('../golden/wave2-geometry-hashes.json', import.meta.url), 'utf8'));

for (const type of WAVE2_TYPES) {
  test(`${type} params and merged geometry match the wave-2 hashes (V12)`, () => {
    const actual = wave2Hashes({ types: [type] })[type];
    const changed = Object.keys(golden[type]).filter((key) => actual[key] !== golden[type][key]);
    assert.deepStrictEqual(changed, [], `${changed.length} ${type} items changed; regenerate with node scripts/geometry-hash.mjs --wave=2 only for an intentional look change`);
    assert.deepStrictEqual(Object.keys(actual), Object.keys(golden[type]));
  });
}

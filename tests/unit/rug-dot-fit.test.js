import { test } from 'node:test';
import assert from 'node:assert/strict';
import { generateItem } from '../../src/core/item.js';
import { patternSeed } from '../../src/core/patterns.js';
import rug from '../../src/furniture/rug/index.js';

const wrap = (v) => v - Math.floor(v);

test('borderless rectangular dot rugs end on whole dots along both axes', () => {
  let checked = 0;
  for (const seed of ['snap', 'fresh2', 'a', 'b', 'c']) {
    for (let n = 1; n <= 400; n++) {
      const p = generateItem(rug, seed, n);
      if (p.fieldMotif !== 'dots' || p.kind !== 'rect' || p.borderWidth > 0) continue;
      const phase = patternSeed(p.patternSeed);
      const clearance = (half, ph) => Math.abs(wrap(half / p.motifSpacing + ph) - 0.5) - p.motifWidth;
      const worst = Math.min(clearance(p.hx, (phase * 17) % 1), clearance(p.hz, (phase * 31) % 1));
      assert.ok(worst >= -0.001, `${seed}-${n}: clearance ${worst}`);
      checked++;
    }
  }
  assert.ok(checked >= 10);
});

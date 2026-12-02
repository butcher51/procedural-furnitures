import { test } from 'node:test';
import assert from 'node:assert/strict';
import * as itemModule from '../../src/core/item.js';
import { generateItem } from '../../src/core/item.js';
import * as registry from '../../src/furniture/registry.js';

const FIXED_SEEDS = 2000;
const STYLED_SEEDS = 5000;
const TOLERANCE = 0.04;

function fallbackCycledGroup(definition) {
  if (definition.kinds) return { id: 'kind', weightsFor: () => definition.kinds };
  if (definition.cycled) return { id: definition.cycled.id, weightsFor: (params) => definition.cycled.byStyle[params.style] };
  return null;
}

const cycledGroupOf = itemModule.cycledGroup ?? fallbackCycledGroup;

const sum = (weights) => Object.values(weights).reduce((a, b) => a + b, 0);

function weightTables(definition) {
  if (definition.kinds) return [['all', definition.kinds]];
  return Object.entries(definition.cycled.byStyle);
}

const definitions = registry.list().filter((d) => d.kinds || d.cycled);

test('the registry has at least one cycled-group type', () => {
  assert.ok(definitions.length > 0);
});

test('fallback group reads fixed kinds and per-style tables', () => {
  const fixed = fallbackCycledGroup({ kinds: { a: 1 } });
  assert.equal(fixed.id, 'kind');
  assert.deepEqual(fixed.weightsFor({ style: 'x' }), { a: 1 });
  const styled = fallbackCycledGroup({ cycled: { id: 'look', byStyle: { x: { a: 1 }, y: { b: 1 } } } });
  assert.equal(styled.id, 'look');
  assert.deepEqual(styled.weightsFor({ style: 'y' }), { b: 1 });
  assert.equal(fallbackCycledGroup({}), null);
});

for (const definition of definitions) {
  const type = definition.id;
  const group = cycledGroupOf(definition);
  const scene = `kinds-${type}`;

  test(`${type}: cycled group ${group.id} has its own group and every weight table sums to one`, () => {
    assert.ok(definition.groups.some((g) => g.id === group.id && g.fields.length === 1 && g.fields[0] === group.id));
    for (const [name, weights] of weightTables(definition)) {
      assert.ok(Math.abs(sum(weights) - 1) < 1e-9, `${type} ${name} weights sum to ${sum(weights)}`);
    }
  });

  if (definition.kinds) {
    test(`${type}: ${group.id} distribution at re-roll 0 is within 4 pp of the weights over ${FIXED_SEEDS} seeds`, () => {
      const values = Array.from({ length: FIXED_SEEDS }, (_, i) => generateItem(definition, scene, i + 1)[group.id]);
      for (const [value, weight] of Object.entries(definition.kinds)) {
        const share = values.filter((v) => v === value).length / FIXED_SEEDS;
        assert.ok(Math.abs(share - weight / sum(definition.kinds)) <= TOLERANCE, `${value}: ${share} vs ${weight}`);
      }
    });
  } else {
    test(`${type}: ${group.id} distribution per style is within 4 pp of the style table over ${STYLED_SEEDS} seeds`, () => {
      const buckets = {};
      for (let n = 1; n <= STYLED_SEEDS; n++) {
        const params = generateItem(definition, scene, n);
        (buckets[params.style] ??= []).push(params[group.id]);
      }
      for (const [style, weights] of Object.entries(definition.cycled.byStyle)) {
        const values = buckets[style] ?? [];
        assert.ok(values.length > 100, `${type} style ${style} has only ${values.length} items`);
        for (const [value, weight] of Object.entries(weights)) {
          const share = values.filter((v) => v === value).length / values.length;
          assert.ok(Math.abs(share - weight / sum(weights)) <= TOLERANCE, `${style}/${value}: ${share} vs ${weight}`);
        }
        for (const value of new Set(values)) assert.ok(value in weights, `${style} produced ${value} outside its table`);
      }
    });
  }

  test(`${type}: ${group.id} re-rolls visit every other value of the current style's table once before returning to the base`, () => {
    for (let n = 1; n <= 100; n++) {
      const base = generateItem(definition, scene, n);
      const count = Object.keys(group.weightsFor(base)).length;
      const visited = Array.from({ length: count - 1 }, (_, k) => generateItem(definition, scene, n, { [group.id]: k + 1 })[group.id]);
      assert.equal(new Set(visited).size, count - 1);
      assert.ok(!visited.includes(base[group.id]));
      assert.ok(visited.every((v) => v in group.weightsFor(base)));
      assert.equal(generateItem(definition, scene, n, { [group.id]: count })[group.id], base[group.id]);
    }
  });
}

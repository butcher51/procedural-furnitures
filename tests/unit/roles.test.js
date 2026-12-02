import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createMaterials } from '../../src/core/materials.js';
import {
  distinctRoleCount, foldRoles, keyColor, keyKind, materialFromKey, materialsFromRoles, MAX_ROLES, ROLE_KINDS, roleKey, usedRoleKeys,
} from '../../src/core/roles.js';

const m = createMaterials();

test('role keys: kind and colour round-trip, used keys skip empty roles', () => {
  const key = roleKey('wood', '#8a6a4a');
  assert.equal(key, 'wood:#8a6a4a');
  assert.deepStrictEqual([keyKind(key), keyColor(key)], ['wood', '#8a6a4a']);
  const roles = { body: key, front: null, top: key, base: 'black:#222222' };
  assert.deepStrictEqual(usedRoleKeys(roles), [key, key, 'black:#222222']);
  assert.equal(distinctRoleCount(roles), 2);
});

test('materialFromKey: every role kind builds a material with the key colour', () => {
  for (const kind of ROLE_KINDS) {
    const material = materialFromKey(roleKey(kind, '#7a6b5c'), m, { grain: 'plain', seed: 3, paintSheen: 0.6, stoneName: 'travertine' });
    assert.ok(material.isMaterial, kind);
    assert.equal(`#${material.color.getHexString()}`, '#7a6b5c', kind);
  }
  assert.equal(materialFromKey('solid:#7a6b5c', m, { paintSheen: 0.55 }).roughness, 0.55);
  assert.equal(materialFromKey('brass:#a08040', m).metalness, materialFromKey('metal:#a08040', m).metalness);
  assert.equal(materialFromKey('mirror:#d8dadc', m).userData.role, 'mirror');
  const terrazzo = materialFromKey('stone:#9a9a96', m, { stoneName: 'grey terrazzo' }).userData.pattern;
  const travertine = materialFromKey('stone:#9a9a96', m, { stoneName: 'travertine' }).userData.pattern;
  assert.deepStrictEqual([terrazzo.kind, travertine.kind], ['terrazzo', 'terrazzo']);
  assert.ok(travertine.size < terrazzo.size && travertine.density < terrazzo.density);
  assert.throws(() => materialFromKey('glass:#ffffff', m), /unknown role kind/);
});

test('materialsFromRoles: one material per distinct key', () => {
  const made = materialsFromRoles({ body: 'wood:#8a6a4a', top: 'wood:#8a6a4a', front: 'solid:#557766', backer: null }, m, { seed: 1 });
  assert.equal(made.size, 2);
  assert.ok(made.get('wood:#8a6a4a').isMaterial && made.get('solid:#557766').isMaterial);
});

test('foldRoles: folds in order only while more than max keys remain, never mutates', () => {
  const roles = {
    body: 'wood:#1', front: 'solid:#2', top: 'stone:#3', hardware: 'brass:#4', base: 'black:#5', insert: 'cane:#6', backer: 'shadow:#7',
  };
  const order = [
    ['backer', null],
    ['base', (r) => r.hardware],
    ['insert', 'front'],
    ['top', 'body'],
  ];
  const snapshot = { ...roles };
  const { roles: out, folded } = foldRoles(roles, order);
  assert.deepStrictEqual(roles, snapshot);
  assert.deepStrictEqual(folded, ['backer', 'base', 'insert']);
  assert.equal(distinctRoleCount(out), MAX_ROLES);
  assert.deepStrictEqual([out.backer, out.base, out.insert, out.top], [null, 'brass:#4', 'solid:#2', 'stone:#3']);
  assert.deepStrictEqual(Object.keys(out), Object.keys(roles));
  const tight = foldRoles(roles, order, 3);
  assert.deepStrictEqual(tight.folded, ['backer', 'base', 'insert', 'top']);
  assert.equal(distinctRoleCount(tight.roles), 3);
  const skipped = foldRoles({ ...roles, backer: null, insert: null }, order, 3);
  assert.deepStrictEqual(skipped.folded, ['base', 'top']);
  assert.deepStrictEqual(foldRoles({ body: 'wood:#1', top: 'stone:#3' }, order).folded, []);
});

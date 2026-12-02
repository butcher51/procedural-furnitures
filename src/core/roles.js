import { harmoniousSecondary, shade, swatch } from './palette.js';

export const MAX_ROLES = 4;

export const ROLE_KINDS = ['wood', 'solid', 'black', 'metal', 'brass', 'white', 'leather', 'stone', 'cane', 'shadow', 'perf', 'mirror'];

export const roleKey = (kind, hex) => `${kind}:${hex}`;
export const keyKind = (key) => key.split(':')[0];
export const keyColor = (key) => key.split(':')[1];
export const usedRoleKeys = (roles) => Object.values(roles).filter(Boolean);
export const distinctRoleCount = (roles) => new Set(usedRoleKeys(roles)).size;

function stoneMaterial(hex, m, { stoneName, seed }) {
  if (stoneName === 'grey terrazzo') return m.pattern({ kind: 'terrazzo', colors: [hex], seed }, { roughness: 0.4 });
  const base = swatch(hex);
  const dir = base.l > 0.5 ? -1 : 1;
  return m.pattern({
    kind: 'terrazzo', colors: [hex, shade(base, 0.05 * dir).hex, shade(base, 0.08 * dir).hex], size: 0.006, density: 0.22, seed,
  }, { roughness: 0.4 });
}

const MAKERS = {
  wood: (hex, m, o) => m.wood(hex, { grain: o.grain, seed: o.seed }),
  solid: (hex, m, o) => m.solid(hex, o.paintSheen),
  black: (hex, m) => m.frame(hex, 'black'),
  metal: (hex, m) => m.frame(hex, 'metal'),
  brass: (hex, m) => m.frame(hex, 'metal'),
  white: (hex, m) => m.solid(hex, 0.45),
  leather: (hex, m) => m.solid(hex, 0.8),
  stone: stoneMaterial,
  cane: (hex, m, o) => {
    const holes = harmoniousSecondary(swatch(hex), 'dark').hex;
    return m.pattern({ kind: 'dots', layout: 'offset', spacing: 0.022, size: 0.3, colors: [hex, holes], seed: o.seed }, { roughness: 0.85 });
  },
  shadow: (hex, m) => m.solid(hex, 0.95),
  perf: (hex, m, o) => {
    const holes = shade(swatch(hex), -0.25).hex;
    return m.pattern({ kind: 'dots', layout: 'grid', spacing: 0.01, size: 0.25, colors: [hex, holes], seed: o.seed }, { roughness: 0.4, metalness: 0.6 });
  },
  mirror: (hex, m) => m.mirror({ color: hex }),
};

export function materialFromKey(key, m, { grain = 'plain', seed = 0, paintSheen = 0.9, stoneName = null } = {}) {
  const [kind, hex] = key.split(':');
  const make = MAKERS[kind];
  if (!make) throw new Error(`materialFromKey: unknown role kind '${kind}'`);
  return make(hex, m, { grain, seed, paintSheen, stoneName });
}

export function materialsFromRoles(roles, m, opts) {
  const made = new Map();
  for (const key of usedRoleKeys(roles)) {
    if (!made.has(key)) made.set(key, materialFromKey(key, m, opts));
  }
  return made;
}

export function foldRoles(roles, order, max = MAX_ROLES) {
  const result = { ...roles };
  const folded = [];
  for (const [role, into] of order) {
    if (distinctRoleCount(result) <= max) break;
    if (!result[role]) continue;
    result[role] = typeof into === 'function' ? into(result) : into === null ? null : result[into];
    folded.push(role);
  }
  return { roles: result, folded };
}

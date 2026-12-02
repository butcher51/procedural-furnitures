import { lerp } from '../../core/math.js';

const pickInt = (lo, hi, t) => Math.min(hi, lo + Math.floor(t * (hi - lo + 1)));
const doors = (hinge = 'auto') => ({ leaf: 'doors', hinge });
const drawers = (count, extra = {}) => ({ leaf: 'drawers', count, ...extra });
const railBay = () => ({ leaf: 'open', shelves: 0 });
const drawerBand = (rows, across, u) => {
  const height = lerp([0.18, 0.24], u);
  return { ...drawers(rows, { across }), size: rows * height + (rows - 1) * 0.004 };
};
const ordered = (leftFirst, a, b) => (leftFirst ? [a, b] : [b, a]);

export const WARDROBE_TEMPLATES = {
  'H2-1': { family: 'hinged', leaves: 2, maxDrawerW: 1.2, plan: () => doors() },
  'H2-2': {
    family: 'hinged', leaves: 2, maxDrawerW: 1.2,
    plan: ([a, b]) => ({ split: 'y', children: [doors(), drawerBand(pickInt(1, 2, b), 1, a)] }),
  },
  'H2-3': {
    family: 'hinged', leaves: 2, maxDrawerW: 1.2,
    plan: ([, , c]) => ({ split: 'x', weights: [1, 1], children: ordered(c < 0.5, railBay(), doors()) }),
  },
  'H3-1': {
    family: 'hinged', leaves: 3, maxDrawerW: 1.2,
    plan: () => ({ split: 'x', symmetric: true, children: [doors(), doors('left'), doors()] }),
  },
  'H3-2': {
    family: 'hinged', leaves: 3, maxDrawerW: 1.2,
    plan: ([a, , c]) => {
      const share = lerp([0.55, 0.65], a);
      const column = { split: 'y', weights: [share, 1 - share], children: [doors(), drawers(3)] };
      return { split: 'x', weights: c < 0.5 ? [2, 1] : [1, 2], children: c < 0.5 ? [doors(), column] : [column, doors()] };
    },
  },
  'H3-3': {
    family: 'hinged', leaves: 3, maxDrawerW: 1.2,
    plan: () => ({ split: 'x', symmetric: true, weights: [1, 1, 1], children: [doors(), railBay(), doors()] }),
  },
  'H4-1': { family: 'hinged', leaves: 4, maxDrawerW: 1.2, plan: () => doors() },
  'H4-2': {
    family: 'hinged', leaves: 4, maxDrawerW: 1.2,
    plan: ([a]) => ({ split: 'y', children: [doors(), drawerBand(2, 2, a)] }),
  },
  'H4-3': {
    family: 'hinged', leaves: 4, maxDrawerW: 1.2,
    plan: () => ({ split: 'x', symmetric: true, weights: [1.5, 1, 1.5], children: [doors(), railBay(), doors()] }),
  },
  'A2-1': {
    family: 'armoire', leaves: 2, maxDrawerW: 1.2,
    plan: ([a]) => ({ split: 'y', children: [doors(), drawerBand(1, 2, a)] }),
  },
  'A2-2': { family: 'armoire', leaves: 2, maxDrawerW: 1.2, plan: () => doors() },
  'A2-3': {
    family: 'armoire', leaves: 2, maxDrawerW: 1.5,
    plan: ([a]) => ({ split: 'y', children: [doors(), drawerBand(2, 1, a)] }),
  },
  'A3-1': {
    family: 'armoire', leaves: 3, maxDrawerW: 1.2,
    plan: () => ({ split: 'x', symmetric: true, children: [doors(), doors('left'), doors()] }),
  },
  'A3-2': {
    family: 'armoire', leaves: 3, maxDrawerW: 1.6,
    plan: ([a]) => ({
      split: 'y',
      children: [{ split: 'x', symmetric: true, children: [doors(), doors('left'), doors()] }, drawerBand(1, 3, a)],
    }),
  },
};

export const TEMPLATE_WEIGHTS = {
  hinged: {
    2: {
      modern: { 'H2-1': 0.45, 'H2-2': 0.25, 'H2-3': 0.3 },
      midcentury: { 'H2-1': 0.4, 'H2-2': 0.3, 'H2-3': 0.3 },
      shaker: { 'H2-1': 0.45, 'H2-2': 0.35, 'H2-3': 0.2 },
    },
    3: {
      modern: { 'H3-1': 0.4, 'H3-2': 0.25, 'H3-3': 0.35 },
      midcentury: { 'H3-1': 0.35, 'H3-2': 0.3, 'H3-3': 0.35 },
      shaker: { 'H3-1': 0.4, 'H3-2': 0.35, 'H3-3': 0.25 },
    },
    4: {
      modern: { 'H4-1': 0.4, 'H4-2': 0.2, 'H4-3': 0.4 },
      midcentury: { 'H4-1': 0.35, 'H4-2': 0.3, 'H4-3': 0.35 },
      shaker: { 'H4-1': 0.35, 'H4-2': 0.4, 'H4-3': 0.25 },
    },
  },
  armoire: {
    2: {
      classic: { 'A2-1': 0.45, 'A2-2': 0.25, 'A2-3': 0.3 },
      provincial: { 'A2-1': 0.3, 'A2-2': 0.45, 'A2-3': 0.25 },
      cottage: { 'A2-1': 0.4, 'A2-2': 0.35, 'A2-3': 0.25 },
    },
    3: {
      classic: { 'A3-1': 0.6, 'A3-2': 0.4 },
      provincial: { 'A3-1': 0.6, 'A3-2': 0.4 },
      cottage: { 'A3-1': 0.6, 'A3-2': 0.4 },
    },
  },
};

export function topRowPlan(plan, rowHeight) {
  return { split: 'y', children: [{ leaf: 'doors', hinge: 'auto', size: rowHeight }, plan] };
}

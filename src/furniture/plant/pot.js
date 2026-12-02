import * as THREE from 'three';
import { latheProfile, latheShell, latheShellTris, radiusAt } from '../../core/lathe.js';
import { tube } from '../../core/geometry.js';
import { buildLegs, buildPedestal, buildStretchers, legLines } from '../../core/supports.js';
import { grainAlong } from '../../core/patterns.js';

export const SAUCER_WALL = 0.004;
export const CAP_HEIGHT = 0.012;
export const PEDESTAL_BASE_HEIGHT = 0.025;
export const FOOTED_PEG = { thickness: 0.02, sides: 6, taper: 0.8 };
export const MAX_STAND = {
  none: 0,
  saucer: 0.035,
  legs: { monstera: 0.3, fiddle: 0.3, palm: 0.3, sword: 0.55, cactus: 0.55, trailing: 0.75 },
  pedestal: { monstera: 0.4, fiddle: 0.4, palm: 0.4, sword: 0.8, cactus: 0.8, trailing: 0.8 },
};

export const maxStand = (style, kind) => (typeof MAX_STAND[kind] === 'number' ? MAX_STAND[kind] : MAX_STAND[kind][style]);

const mm = (v) => Math.round(v * 1000) / 1000 + 0;

export function cornerFactor(exponent) {
  return exponent <= 2 ? 1 : 2 ** (-1 / exponent) / Math.SQRT1_2;
}

export function normalisedRadius(exponent, x, z) {
  if (exponent <= 2) return Math.hypot(x, z);
  return (Math.abs(x) ** exponent + Math.abs(z) ** exponent) ** (1 / exponent);
}

export function potProfile(p) {
  const R = p.potDiameter / 2;
  const h = p.potHeight - p.wall / 2;
  const rf = R * p.taper;
  const rimH = Math.min(p.rimHeight, 0.35 * h);
  const out = Math.min(p.rimOut, 0.3 * R);
  const body = p.kind === 'footed' ? p.footedBody : p.kind;
  const foot = [[mm(rf * 0.9), 0], [mm(rf), 0.012]];
  if (body === 'belly') {
    const neckR = R * p.neck;
    const smooth = latheProfile([...foot, [R, p.bellyAt * h], [neckR, h - rimH]], { steps: 2 });
    return [...smooth, [mm(neckR + Math.min(out, 0.6 * rimH)), mm(h)]];
  }
  if (body === 'bowl') {
    return latheProfile([...foot, [(rf + R) / 2, h * 0.4], [R, p.bellyAt * h], [R * p.neck, h]], { steps: 2 });
  }
  if (p.rim === 'none' || rimH <= 0) return latheProfile([...foot, [R, h]], { steps: 1 });
  const Rb = R - out;
  return latheProfile([...foot, [Rb, h - rimH], [R, h - 0.5 * rimH], [R, h]], { steps: 1 });
}

export function potShellOptions(p) {
  return { sides: p.sides, exponent: p.sectionExponent, phase: squarePhase(p), thickness: p.wall, bottom: 'closed', floor: p.potHeight - p.soilDepth - 0.012 };
}

export const squarePhase = (p) => (p.sectionExponent > 2 ? Math.PI / p.sides : 0);

export function supportY(p) {
  if (p.standKind === 'saucer') return SAUCER_WALL;
  if (p.standKind === 'legs' || p.standKind === 'pedestal') return p.standHeight;
  if (p.kind === 'footed') return p.footHeight;
  return 0;
}

export function saucerProfile(p) {
  const rs = p.saucerDiameter / 2;
  return latheProfile([[rs * 0.92, 0], [rs * 0.97, p.standHeight * 0.35], [rs, p.standHeight]], { steps: 1 });
}

export function ringGeometry(p, profile) {
  const lift = Math.max(0.005, p.ringLift) + p.railRadius;
  return { y: p.standHeight + p.ringLift, radius: radiusAt(profile, lift) * cornerFactor(p.sectionExponent) + p.railRadius };
}

export function legFootprint(p, profile) {
  const { radius } = ringGeometry(p, profile);
  const n = p.legCount;
  const start = n === 3 ? Math.PI / 2 : Math.PI / 4;
  const anchors = Array.from({ length: n }, (_, i) => {
    const a = start + (i / n) * Math.PI * 2;
    return [mm(radius * Math.cos(a)), mm(radius * Math.sin(a))];
  });
  return { anchors, top: p.legHeight };
}

export function standLines(p, profile) {
  if (p.standKind !== 'legs') return [];
  return legLines(p, legFootprint(p, profile));
}

export function pegCount(p) {
  return p.potDiameter > 0.3 ? 4 : 3;
}

function pegFootprint(p, profile) {
  const n = pegCount(p);
  const radius = 0.85 * profile[0][0];
  const start = n === 3 ? Math.PI / 2 : Math.PI / 4;
  const anchors = Array.from({ length: n }, (_, i) => {
    const a = start + (i / n) * Math.PI * 2;
    return [mm(radius * Math.cos(a)), mm(radius * Math.sin(a))];
  });
  return { anchors, top: p.footHeight };
}

function pegParams(p) {
  return { legCount: pegCount(p), legThickness: FOOTED_PEG.thickness, legSides: FOOTED_PEG.sides, legTaper: FOOTED_PEG.taper, legSplay: Math.min(0.03, 0.35 * p.footHeight) };
}

export const RING_POINTS = 16;

export function ringPoints(p, profile) {
  const { y, radius } = ringGeometry(p, profile);
  return Array.from({ length: RING_POINTS }, (_, i) => {
    const a = (i / RING_POINTS) * Math.PI * 2;
    return new THREE.Vector3(radius * Math.cos(a), y, radius * Math.sin(a));
  });
}

function buildRing(p, profile, mat) {
  const group = new THREE.Group();
  group.add(tube(ringPoints(p, profile), p.railRadius, 6, mat, true, 48));
  return group;
}

export function buildStand(p, mat, profile) {
  const parts = [];
  if (p.standKind === 'legs') {
    const fp = legFootprint(p, profile);
    parts.push(buildLegs(p, { frame: mat }, fp));
    const lines = legLines(p, fp);
    parts.push(buildRing(p, profile, mat));
    parts.push(buildStretchers(lines, 'cross', p.standHeight - p.railRadius, { radius: p.railRadius, sides: 6 }, mat));
  } else if (p.standKind === 'pedestal') {
    parts.push(
      buildPedestal(
        { top: p.standHeight, base: p.pedestalBase, baseRadius: p.pedestalRadius, baseHeight: PEDESTAL_BASE_HEIGHT, columnRadius: p.columnRadius, cap: { radius: p.capRadius, height: CAP_HEIGHT } },
        mat
      )
    );
  } else if (p.kind === 'footed') {
    parts.push(buildLegs(pegParams(p), { frame: mat }, pegFootprint(p, profile)));
  }
  return parts;
}

export function buildPot(p, mat, profile) {
  const parts = [];
  const shell = latheShell(profile, potShellOptions(p));
  const y = supportY(p);
  for (const geometry of [shell.outside, shell.inside]) {
    const mesh = new THREE.Mesh(geometry, mat);
    mesh.position.y = y;
    if (p.potFinish === 'wood') grainAlong(mesh, 'y');
    parts.push(mesh);
  }
  if (p.standKind === 'saucer') {
    const dish = latheShell(saucerProfile(p), { sides: 12, exponent: p.sectionExponent, phase: p.sectionExponent > 2 ? Math.PI / 12 : 0, thickness: SAUCER_WALL, bottom: 'closed' });
    parts.push(new THREE.Mesh(dish.outside, mat), new THREE.Mesh(dish.inside, mat));
  }
  return parts;
}

export function potTris(p) {
  const pot = latheShellTris(potProfile(p), potShellOptions(p)).total;
  if (p.standKind !== 'saucer') return pot;
  return pot + latheShellTris(saucerProfile(p), { sides: 12, exponent: p.sectionExponent, phase: p.sectionExponent > 2 ? Math.PI / 12 : 0, thickness: SAUCER_WALL, bottom: 'closed' }).total;
}

const standCache = new Map();

function countTriangles(object) {
  let total = 0;
  object.traverse((o) => {
    if (o.isMesh) total += (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3;
  });
  return total;
}

export function standTris(p) {
  if (p.standKind === 'none' && p.kind !== 'footed') return 0;
  if (p.standKind === 'saucer') return 0;
  const key = [p.standKind, p.kind, p.standHeight, p.ringLift, p.legCount, p.legSides, p.railRadius, p.pedestalBase, p.potDiameter > 0.3, p.sectionExponent].join('|');
  if (!standCache.has(key)) {
    const group = new THREE.Group();
    for (const part of buildStand(p, new THREE.MeshBasicMaterial(), potProfile(p))) group.add(part);
    standCache.set(key, countTriangles(group));
    group.traverse((o) => o.geometry?.dispose());
  }
  return standCache.get(key);
}

export function potFrame(p) {
  const profile = potProfile(p);
  const baseY = supportY(p);
  const exponent = p.sectionExponent;
  const innerRadiusAt = (y) => Math.max(0.01, radiusAt(profile, y) - 1.12 * p.wall - 0.001);
  const soilLocal = p.potHeight - p.soilDepth;
  const soilRadius = Math.floor(Math.min(...[-0.01, -0.005, -0.001, -0.0001, 0].map((d) => innerRadiusAt(soilLocal + d))) * 1000) / 1000 - 0.001;
  const footRadius = profile[0][0];
  const inscribed = (radius, count) => radius * Math.cos(Math.PI / count);
  const contactRadius = p.standKind === 'legs'
    ? inscribed(Math.min(...standLines(p, profile).map((l) => Math.hypot(l.bottom.x, l.bottom.z))), p.legCount)
    : p.standKind === 'pedestal' ? (p.pedestalBase === 'tripod' ? 0.5 * p.pedestalRadius : p.pedestalRadius)
      : p.standKind === 'saucer' ? 0.9 * p.saucerDiameter / 2 : p.kind === 'footed' ? inscribed(0.85 * footRadius, pegCount(p)) : footRadius;
  return {
    profile,
    baseY,
    exponent,
    rimY: baseY + p.potHeight,
    soilY: baseY + soilLocal,
    soilRadius,
    mouthRadius: innerRadiusAt(soilLocal),
    footRadius,
    contactRadius,
    outerExtentAt: (y) => radiusAt(profile, y - baseY),
    innerExtentAt: (y) => innerRadiusAt(y - baseY),
    lines: standLines(p, profile),
    ring: p.standKind === 'legs' ? { ...ringGeometry(p, profile), y: baseY + p.ringLift } : null,
    floorClearance: p.standKind === 'pedestal' ? PEDESTAL_BASE_HEIGHT + 0.03 : 0.04,
  };
}

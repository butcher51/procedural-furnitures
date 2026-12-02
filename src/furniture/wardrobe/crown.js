import * as THREE from 'three';
import { archTopShape, extrudeProfile, puffy } from '../../core/geometry.js';
import { grainAlong } from '../../core/patterns.js';

export const PEDIMENT_SHOULDER = 0.012;
export const PEDIMENT_THICKNESS = 0.025;
export const PEDIMENT_SHARE = 0.8;
const STEP_HEIGHTS = [0, 0.35, 0.7, 1];
const STEP_PROJECTIONS = [0.35, 0.7, 1];
const COVE_STEPS = 4;

export function corniceProfile(depth, height, projection, { kind = 'stepped' } = {}) {
  const zBase = depth / 2;
  const back = -depth / 2;
  const v = (z, y) => new THREE.Vector2(z, y);
  if (kind === 'cove') {
    const lip = zBase + 0.25 * projection;
    const lipTop = 0.2 * height;
    const points = [v(back, 0), v(lip, 0), v(lip, lipTop)];
    for (let i = 1; i <= COVE_STEPS; i++) {
      const t = (i / COVE_STEPS) * (Math.PI / 2);
      points.push(v(lip + (zBase + projection - lip) * (1 - Math.cos(t)), lipTop + (height - lipTop) * Math.sin(t)));
    }
    points.push(v(back, height));
    return points;
  }
  const points = [v(back, 0)];
  STEP_PROJECTIONS.forEach((share, i) => {
    const z = zBase + share * projection;
    points.push(v(z, STEP_HEIGHTS[i] * height), v(z, STEP_HEIGHTS[i + 1] * height));
  });
  points.push(v(back, height));
  return points;
}

export function buildCornice(p, depth, mat) {
  const kind = p.look === 'provincial' || p.look === 'cottage' ? 'cove' : 'stepped';
  const width = p.width + 2 * p.crownProjection;
  const mesh = new THREE.Mesh(extrudeProfile(corniceProfile(depth, p.crownHeight, p.crownProjection, { kind }), width, Math.min(0.004, p.crownHeight * 0.1), 'side'), mat);
  mesh.position.y = p.height - p.crownHeight;
  return grainAlong(mesh, 'x');
}

export function buildPediment(p, depth, mat) {
  const width = (p.width + 2 * p.crownProjection) * PEDIMENT_SHARE;
  const mesh = new THREE.Mesh(extrudeProfile(archTopShape(width, p.pedimentRise + PEDIMENT_SHOULDER, p.pedimentRise, 8), PEDIMENT_THICKNESS, 0.003, 'front'), mat);
  mesh.position.set(0, p.height, depth / 2 + p.crownProjection - PEDIMENT_THICKNESS / 2);
  return grainAlong(mesh, 'x');
}

export function buildSlabTop(p, backZ, frontZ, mat) {
  const depth = frontZ - backZ;
  const mesh = puffy(p.width + 2 * p.topOverhang, p.topThickness, depth, Math.min(0.006, 0.4 * p.topThickness), mat, 3);
  mesh.position.set(0, p.height - p.topThickness / 2, (backZ + frontZ) / 2);
  return grainAlong(mesh, 'x');
}

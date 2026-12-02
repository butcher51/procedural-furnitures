import * as THREE from 'three';
import { beam, latheSolid, puffy, roundedDiscGeometry, strut, tube } from '../../core/geometry.js';
import { latheProfile, latheShell } from '../../core/lathe.js';
import { DECOR } from '../../core/fill.js';
import { withGlow } from '../../core/materials.js';
import { grainAlong } from '../../core/patterns.js';
import { buildLegs, buildPedestal, turnedPost } from '../../core/supports.js';
import { CANOPY_HEIGHT, CROSSBAR, bulbProfile, lampLayout, pendantGeometry } from './layout.js';

const Y = new THREE.Vector3(0, 1, 0);
const v3 = (a) => new THREE.Vector3(a[0], a[1], a[2]);
const GLOSSY_CERAMIC = 0.4;
const BOWL_GLOW_SCALE = 0.8;
const BOWL_COLOUR_SCALE = 0.25;

function makeMaterial(spec, p, kit) {
  const m = kit.materials;
  switch (spec.kind) {
    case 'fabric':
    case 'paper': {
      const pattern = spec.pattern;
      let material;
      if (pattern) {
        const { secondary, ...rest } = pattern;
        material = m.pattern({ ...rest, colors: secondary ? [spec.color, secondary] : [spec.color], seed: p.seed }, { roughness: 0.85 });
      } else material = m.solid(spec.color, 0.85);
      return withGlow(material, spec.color, p.translucency * (spec.kind === 'fabric' ? 0.25 : 0.4));
    }
    case 'metal': return m.frame(spec.color, spec.finish);
    case 'ceramic': return m.solid(spec.color, GLOSSY_CERAMIC);
    case 'cord': return m.solid(spec.color, 0.9);
    case 'wood': return m.wood(spec.color, { grain: p.grain, seed: p.seed });
    case 'stone': return m.pattern({ kind: 'terrazzo', colors: [spec.color], ...(spec.terrazzo ? {} : { size: 0.006, density: 0.22 }), seed: p.seed }, { roughness: 0.4 });
    default: throw new Error(`lamp: unknown material kind "${spec.kind}"`);
  }
}

function createMaterials(p, kit) {
  const cache = new Map();
  const get = (spec) => {
    if (!spec) return null;
    const key = JSON.stringify(spec);
    if (!cache.has(key)) cache.set(key, makeMaterial(spec, p, kit));
    return cache.get(key);
  };
  const stand = p.roles.stand ? makeMaterial(p.roles.stand, p, kit) : null;
  if (stand) {
    stand.userData.display = true;
    stand.userData.role = 'stand';
  }
  const bowl = p.shadeKind === 'bowl';
  const glow = kit.materials.emissive(p.glowColor, { intensity: Math.min(p.glow, 1 / Math.max(...new THREE.Color(p.glowColor).toArray())) * (bowl ? BOWL_GLOW_SCALE : 1) });
  if (bowl) glow.color.multiplyScalar(BOWL_COLOUR_SCALE);
  return {
    shade: get(p.roles.shade),
    body: get(p.roles.body),
    hardware: get(p.roles.hardware),
    base: get(p.roles.base),
    stand,
    glow,
  };
}

const thin = (mesh) => {
  mesh.userData.noShadow = true;
  return mesh;
};

function line(from, to, r, sides, mat) {
  return strut(v3(from), v3(to), r, r, sides, mat);
}

function shadeGroup(shade, mats) {
  const { outside, inside } = latheShell(shade.profile, shade.options);
  const group = new THREE.Group();
  group.add(new THREE.Mesh(outside, shade.opal ? mats.glow : mats.shade));
  if (inside) group.add(new THREE.Mesh(inside, mats.glow));
  group.position.set(...shade.origin);
  group.quaternion.setFromUnitVectors(Y, v3(shade.up).normalize());
  return group;
}

function bulbMesh(bulb, mats) {
  const mesh = new THREE.Mesh(latheSolid(bulbProfile(bulb.kind, bulb.scale), 9), mats.glow);
  mesh.position.set(...bulb.base);
  mesh.quaternion.setFromUnitVectors(Y, v3(bulb.axis).normalize());
  return mesh;
}

function socketMesh(socket, mats) {
  return line(socket.from, socket.to, socket.r, 8, mats.hardware);
}

function bodyKnots(p) {
  const { bodyHeight: h, bodyRadius: rb, footRatio, neckRatio, bulge } = p;
  const rf = rb * footRatio;
  const rn = Math.max(0.012, rb * neckRatio);
  if (p.baseKind === 'jar') {
    const s = 0.3 + 0.3 * bulge;
    return [[rf, 0], [rb * 0.92, s * h * 0.45], [rb, s * h], [rb * 0.8, (s + (1 - s) * 0.45) * h], [rn * 1.2, 0.92 * h], [rn, h]];
  }
  if (p.baseKind === 'gourd') {
    const upper = rb * 0.62;
    const waist = Math.max(rn * 1.1, rb * (0.52 - 0.12 * bulge));
    return [[rf, 0], [rb * 0.98, 0.18 * h], [rb * 0.82, 0.42 * h], [waist, 0.52 * h], [upper, 0.68 * h], [upper * 0.8, 0.82 * h], [rn, h]];
  }
  if (p.baseKind === 'column') return [[rb * 1.15, 0], [rb * 1.15, 0.04 * h], [rb, 0.06 * h], [rb * 0.85, h]];
  const f = 0.25 + 0.35 * bulge;
  return [[rb, 0], [rn + (rb - rn) * 0.45, f * h * 0.3], [rn + (rb - rn) * 0.1, f * h * 0.7], [rn, f * h], [rn, h]];
}

function stackedSpheres(p, y0, mats) {
  const count = p.bodyHeight < 0.28 ? 2 : 3;
  const weights = [1, 0.78, 0.58].slice(0, count);
  const total = weights.reduce((sum, w) => sum + 2 * p.bodyRadius * w, 0) - 0.002 * (count - 1);
  const yScale = p.bodyHeight / total;
  const parts = [];
  let y = y0;
  for (const w of weights) {
    const d = 2 * p.bodyRadius * w;
    const profile = DECOR.orb.profile.map(([r, h]) => [r * d, h * d * yScale]);
    const mesh = new THREE.Mesh(latheSolid(profile, p.bodySides), mats.body);
    mesh.position.y = y;
    parts.push(mesh);
    y += d * yScale - 0.002;
  }
  return parts;
}

function tableBody(p, y0, mats) {
  const kind = p.baseKind;
  if (kind === 'stack') return stackedSpheres(p, y0, mats);
  if (kind === 'block') {
    const mesh = puffy(2 * p.bodyRadius, p.bodyHeight, 2 * p.bodyRadius, 0.006, mats.body, 2);
    mesh.position.y = y0 + p.bodyHeight / 2;
    return [grainAlong(mesh, 'y')];
  }
  if (kind === 'candlestick') {
    const footHeight = 0.02;
    const foot = new THREE.Mesh(roundedDiscGeometry(2.5 * p.bodyRadius, footHeight, 0.008, 10), mats.body);
    foot.position.y = y0 + footHeight / 2;
    const post = turnedPost({ height: p.bodyHeight - footHeight, thickness: 2 * p.bodyRadius, profiles: ['simple'], sides: 8 }, mats.body);
    post.position.y = y0 + footHeight;
    return [grainAlong(foot, 'y'), post];
  }
  const mesh = new THREE.Mesh(latheSolid(latheProfile(bodyKnots(p), { steps: 2 }), p.bodySides), mats.body);
  mesh.position.y = y0;
  return [grainAlong(mesh, 'y')];
}

function plinth(p, mats) {
  const mesh = puffy(p.standWidth, p.standHeight, p.standDepth, 0.01, mats.stand, 2);
  mesh.position.y = p.standHeight / 2;
  mesh.userData.display = true;
  return [mesh];
}

function harpParts(p, layout, mats) {
  const { shade } = layout;
  const topY = shade.origin[1] + shade.H;
  const washerY = topY + 0.03;
  const inner = shade.rt - (shade.options.thickness ?? 0) - 0.004;
  const reachX = Math.min(0.03, 0.8 * inner);
  const socketBottom = layout.socket.from[1];
  const parts = [];
  for (const side of [-1, 1]) {
    parts.push(thin(line([side * reachX, socketBottom + 0.01, 0], [side * 0.008, washerY, 0], 0.003, 4, mats.hardware)));
  }
  for (let k = 0; k < 3; k++) {
    const a = Math.PI / 2 + (k * 2 * Math.PI) / 3;
    parts.push(thin(line([shade.rt * Math.cos(a), topY, shade.rt * Math.sin(a)], [0, washerY, 0], 0.0025, 4, mats.hardware)));
  }
  parts.push(line([0, washerY - 0.003, 0], [0, washerY + 0.003, 0], 0.012, 8, mats.hardware));
  if (p.finialKind !== 'none') {
    const d = 0.028;
    const profile = p.finialKind === 'orb'
      ? DECOR.orb.profile.map(([r, y]) => [r * d, y * d])
      : [[0.5 * d, 0], [0.5 * d, 0.3 * d], [0.25 * d, 0.8 * d], [0.2 * d, d]];
    const finial = new THREE.Mesh(latheSolid(profile, 8), mats.hardware);
    finial.position.y = washerY + 0.002;
    parts.push(finial);
  }
  return parts;
}

function spiderParts(layout, mats) {
  const { shade } = layout;
  const [cx, , cz] = shade.origin;
  const topY = shade.origin[1] + shade.H;
  return [0, 1, 2].map((k) => {
    const a = Math.PI / 2 + (k * 2 * Math.PI) / 3;
    return thin(line([cx + shade.rt * Math.cos(a), topY, cz + shade.rt * Math.sin(a)], [cx, topY + 0.01, cz], 0.0025, 4, mats.hardware));
  });
}

function common(p, layout, mats) {
  const parts = [];
  if (layout.shade) parts.push(shadeGroup(layout.shade, mats));
  if (layout.bulb) parts.push(bulbMesh(layout.bulb, mats));
  if (layout.socket) parts.push(socketMesh(layout.socket, mats));
  if (layout.plug) parts.push(line(layout.plug.from, layout.plug.to, layout.plug.r, 8, mats.hardware));
  if (layout.fitter === 'harp') parts.push(...harpParts(p, layout, mats));
  if (layout.fitter === 'spider') parts.push(...spiderParts(layout, mats));
  return parts;
}

function buildTable(p, layout, mats) {
  const parts = [...plinth(p, mats), ...tableBody(p, layout.y0, mats), ...common(p, layout, mats)];
  if (layout.neckFrom !== undefined && layout.socket.from[1] > layout.neckFrom + 0.002) {
    parts.push(line([0, layout.neckFrom - 0.005, 0], [0, layout.socket.from[1] + 0.005, 0], p.stemRadius, 6, mats.hardware));
  }
  return parts;
}

function buildFloor(p, layout, mats) {
  const parts = common(p, layout, mats);
  const top = layout.socket ? layout.socket.from[1] + 0.004 : layout.shade.origin[1] + 0.004;
  if (p.baseKind === 'legs') {
    const anchors = [0, 1, 2].map((k) => [0.03 * Math.sin((k * 2 * Math.PI) / 3), -0.03 * Math.cos((k * 2 * Math.PI) / 3)]);
    const legs = { legCount: 3, legThickness: p.legThickness, legSides: p.legSides, legTaper: p.legTaper, legSplay: p.legSplay };
    parts.push(buildLegs(legs, { frame: mats.body }, { width: 0.06, depth: 0.06, top: p.legHeight, anchors }));
    const hub = new THREE.Mesh(roundedDiscGeometry(0.045, 0.04, 0.012, 8), mats.body);
    hub.position.y = p.legHeight - 0.02;
    parts.push(hub);
    parts.push(line([0, p.legHeight - 0.01, 0], [0, top, 0], p.stemRadius, 8, mats.body));
    return parts;
  }
  if (p.baseKind === 'turned') {
    const disc = new THREE.Mesh(roundedDiscGeometry(p.baseRadius, p.baseHeight, 0.008, 12), mats.base);
    disc.position.y = p.baseHeight / 2;
    const post = turnedPost({ height: top - p.baseHeight, thickness: 2 * p.bodyRadius, profiles: ['simple'], sides: 8 }, mats.body);
    post.position.y = p.baseHeight;
    parts.push(grainAlong(disc, 'y'), post);
    return parts;
  }
  const base = { disc: 'disc', cross: 'cross', tripodFoot: 'tripod' }[p.baseKind];
  parts.push(buildPedestal({ top, base, baseRadius: p.baseRadius, baseHeight: p.baseHeight, columnRadius: p.stemRadius, columnSides: 8 }, mats.body));
  return parts;
}

function buildArc(p, layout, mats) {
  const parts = common(p, layout, mats);
  const arc = layout.arc;
  if (p.baseKind === 'block') {
    const block = puffy(p.blockWidth, p.blockHeight, p.blockDepth, 0.012, mats.base, 3);
    block.position.set(arc.xBase, p.blockHeight / 2, 0);
    parts.push(block);
  } else {
    const disc = new THREE.Mesh(roundedDiscGeometry(p.baseRadius, p.baseHeight, 0.4 * p.baseHeight, 16), mats.base);
    disc.position.set(arc.xBase, p.baseHeight / 2, 0);
    parts.push(disc);
  }
  parts.push(tube(arc.points.map(([x, y]) => new THREE.Vector3(x, y, 0)), p.stemRadius, 6, mats.body, false, 72));
  return parts;
}

function buildPendant(p, layout, mats) {
  const parts = [...common(p, layout, mats)];
  const geo = pendantGeometry(p);
  const halfWidth = p.standWidth / 2;
  const bar = (a, b, width, thickness) => {
    const mesh = beam(v3(a), v3(b), width, thickness, 0.004, mats.stand);
    mesh.userData.display = true;
    return mesh;
  };
  for (const side of [-1, 1]) {
    const x = side * halfWidth;
    parts.push(bar([x, 0, 0], [x, p.height, 0], 0.03, 0.03));
    parts.push(bar([x, 0.0125, -p.standDepth / 2], [x, 0.0125, p.standDepth / 2], 0.04, 0.025));
  }
  parts.push(bar([-halfWidth, p.height - CROSSBAR.thickness / 2, 0], [halfWidth, p.height - CROSSBAR.thickness / 2, 0], CROSSBAR.width, CROSSBAR.thickness));
  const canopy = new THREE.Mesh(roundedDiscGeometry(p.canopyRadius, CANOPY_HEIGHT, 0.008, 10), mats.hardware);
  canopy.position.y = geo.crossbarBottom - CANOPY_HEIGHT / 2;
  parts.push(canopy);
  const cord = p.baseKind === 'cord';
  const wire = line([0, layout.socket.to[1] - 0.005, 0], [0, geo.canopyBottom + 0.002, 0], p.stemRadius, cord ? 4 : 6, cord ? mats.body : mats.hardware);
  parts.push(cord ? thin(wire) : wire);
  return parts;
}

function buildTask(p, layout, mats) {
  const parts = [...plinth(p, mats), ...common(p, layout, mats)];
  const { foot, shoulder, elbow, head } = layout.points;
  const n = v3(p.armPose.normal);
  const knuckle = (point) => {
    const c = v3(point);
    return strut(c.clone().addScaledVector(n, -0.018), c.clone().addScaledVector(n, 0.018), 0.014, 0.014, 8, mats.hardware);
  };
  parts.push(knuckle(shoulder), knuckle(elbow), knuckle(head));
  for (const [from, to] of [[shoulder, elbow], [elbow, head]]) {
    for (const side of [-1, 1]) {
      const offset = n.clone().multiplyScalar(0.006 * side);
      parts.push(strut(v3(from).add(offset), v3(to).add(offset), p.stemRadius, p.stemRadius, 6, mats.body));
    }
  }
  if (p.baseKind === 'disc') {
    const disc = new THREE.Mesh(roundedDiscGeometry(p.baseRadius, p.baseHeight, 0.4 * p.baseHeight, 12), mats.base);
    disc.position.set(foot[0], layout.y0 + p.baseHeight / 2, foot[2]);
    parts.push(disc);
  } else {
    const block = puffy(p.blockWidth, p.blockHeight, p.blockDepth, 0.006, mats.base, 2);
    block.position.set(foot[0], layout.y0 + p.blockHeight / 2, foot[2]);
    parts.push(block);
  }
  return parts;
}

const BUILDERS = { table: buildTable, floor: buildFloor, arc: buildArc, pendant: buildPendant, task: buildTask };

export function buildLamp(p, kit) {
  const mats = createMaterials(p, kit);
  const layout = lampLayout(p);
  return BUILDERS[p.style](p, layout, mats);
}

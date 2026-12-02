import { latheProfile, radiusAt } from '../../core/lathe.js';
import { clamp } from '../../core/math.js';

export const CAP_R = 0.02;
export const SOCKET_R = 0.017;
export const SOCKET_H = 0.035;
export const HANGER = 0.04;
export const CROSSBAR = { width: 0.03, thickness: 0.04 };
export const CANOPY_HEIGHT = 0.025;
export const PLINTH_MARGIN = 0.03;
export const ARC_HANG = 0.26;
export const ARC_TUBE_END_DROP = 0.18;
export const BARE_HEIGHT = 0.12;

export const mm = (v) => Math.round(v * 1000) / 1000 + 0;
const add = (a, b) => a.map((v, i) => v + b[i]);
const scale = (a, s) => a.map((v) => v * s);

export const BULBS = {
  standard: { h: 0.1, widest: 0.55, points: [[0.011, 0], [0.012, 0.18], [0.022, 0.34], [0.03, 0.55], [0.026, 0.75], [0.012, 0.95], [0, 1]] },
  globe: { h: 0.12, widest: 0.5, points: [[0.016, 0], [0.03, 0.06], [0.05, 0.2], [0.06, 0.5], [0.05, 0.8], [0.03, 0.94], [0, 1]] },
  tube: { h: 0.22, widest: 0.5, points: [[0.012, 0], [0.016, 0.08], [0.02, 0.15], [0.02, 0.85], [0.014, 0.95], [0, 1]] },
  pear: { h: 0.13, widest: 0.45, points: [[0.012, 0], [0.025, 0.2], [0.035, 0.45], [0.03, 0.7], [0.016, 0.92], [0, 1]] },
};

export const bulbProfile = (kind, s = 1) => BULBS[kind].points.map(([r, f]) => [mm(r * s), mm(f * BULBS[kind].h * s)]);
export const bulbHeight = (kind, s = 1) => BULBS[kind].h * s;
export const bulbWidest = (kind, s = 1) => Math.max(...BULBS[kind].points.map(([r]) => r)) * s;

export function shadeProfile(kind, R, H, topRatio) {
  const rt = R * topRatio;
  if (kind === 'bell') {
    const d = R - rt;
    return latheProfile([[R, 0], [rt + d * 0.5, 0.2 * H], [rt + d * 0.18, 0.62 * H], [rt, H]], { steps: 2 });
  }
  if (kind === 'dome') {
    const knots = [28, 52, 72].map((deg) => [R * Math.cos((deg * Math.PI) / 180), H * Math.sin((deg * Math.PI) / 180)]);
    return latheProfile([[R, 0], ...knots, [rt, H]], { steps: 1 });
  }
  if (kind === 'bowl') return latheProfile([[0.2 * R, 0], [0.55 * R, 0.22 * H], [0.85 * R, 0.62 * H], [R, H]], { steps: 2 });
  if (kind === 'globe') {
    return latheProfile([[0.3 * R, 0], [0.7 * R, 0.1 * H], [0.96 * R, 0.3 * H], [R, 0.5 * H], [0.96 * R, 0.7 * H], [0.7 * R, 0.9 * H], [0.35 * R, 0.97 * H], [CAP_R, H]], { steps: 1 });
  }
  return latheProfile([[R, 0], [rt, H]], { steps: 1 });
}

export function shadeOptions(p) {
  const opal = p.shadeFinish === 'opal';
  const thickness = opal ? 0 : p.shadeFinish === 'metal' ? 0.003 : 0.004;
  const sides = p.shadeBottomR * 2 >= 0.3 ? 16 : 12;
  const options = { sides, thickness };
  if (opal) Object.assign(options, { bottom: 'closed', top: 'closed' });
  else if (p.shadeKind === 'bowl') options.bottom = 'closed';
  if (p.pleated) options.ripple = { count: p.pleatCount, depth: 0.06, kind: 'pleat' };
  return options;
}

export function innerRadiusAt(profile, options, y) {
  const factor = options.ripple ? 1 - options.ripple.depth : 1;
  return radiusAt(profile, y) * factor - (options.thickness ?? 0);
}

export function fitBulb(kind, innerRadius, attach, direction, space) {
  if (kind !== 'standard') return 1;
  const h = BULBS[kind].h;
  let s = clamp(space / h, 0.3, 1);
  for (; s > 0.3; s -= 0.05) {
    const widestY = attach + direction * BULBS[kind].widest * h * s;
    if (bulbWidest(kind, s) <= 0.6 * innerRadius(widestY)) break;
  }
  return mm(Math.max(0.3, s));
}

export function hasShade(p) {
  return p.shadeKind !== 'bare';
}

export function usesPlinth(p) {
  return p.stand === 'plinth';
}

export function lampBaseY(p) {
  return usesPlinth(p) ? p.standHeight : 0;
}

export function arcGeometry(p) {
  const blockHalf = p.baseKind === 'block' ? p.blockWidth / 2 : p.baseRadius;
  const extent = blockHalf + p.reach + p.shadeBottomR;
  const xBase = -extent / 2 + blockHalf;
  const baseTop = p.baseKind === 'block' ? p.blockHeight : p.baseHeight;
  const apex = p.height;
  const reach = p.reach;
  const points = [
    [xBase, baseTop - 0.02],
    [xBase, 0.55 * apex],
    [xBase + 0.35 * reach, apex],
    [xBase + 0.78 * reach, apex - 0.06],
    [xBase + reach, apex - 0.13],
    [xBase + reach, apex - ARC_TUBE_END_DROP],
  ];
  return { blockHalf, extent, xBase, xShade: xBase + reach, baseTop, apex, points };
}

export function pendantGeometry(p) {
  const crossbarBottom = p.height - CROSSBAR.thickness;
  const canopyBottom = crossbarBottom - CANOPY_HEIGHT;
  const shadeTop = canopyBottom - p.drop;
  return { crossbarBottom, canopyBottom, shadeTop };
}

export function solveArmPose(input) {
  const { lowerArm, upperArm, headTilt, armYaw, shadeHeight, shadeBottomR, footRadius, footHeight, standWidth, standDepth, height } = input;
  let { lowerTilt, upperAngle } = input;
  const yaw = (armYaw * Math.PI) / 180;
  const d = [Math.cos(yaw), 0, Math.sin(yaw)];
  const n = [-Math.sin(yaw), 0, Math.cos(yaw)];
  const tilt = (headTilt * Math.PI) / 180;
  const axis = [Math.cos(tilt) * d[0], -Math.sin(tilt), Math.cos(tilt) * d[2]];
  const u2 = [Math.sin(tilt) * d[0], Math.cos(tilt), Math.sin(tilt) * d[2]];
  const shoulderY = footHeight + 0.012;
  const pose = () => {
    const lt = (lowerTilt * Math.PI) / 180;
    const ua = (upperAngle * Math.PI) / 180;
    const shoulder = [0, shoulderY, 0];
    const elbow = add(shoulder, add(scale(d, lowerArm * Math.sin(lt)), [0, lowerArm * Math.cos(lt), 0]));
    const head = add(elbow, add(scale(d, upperArm * Math.cos(ua)), [0, upperArm * Math.sin(ua), 0]));
    const rimCentre = add(head, scale(axis, shadeHeight));
    const rim = Array.from({ length: 8 }, (_, k) => {
      const phi = (k * Math.PI) / 4;
      return add(rimCentre, add(scale(n, shadeBottomR * Math.cos(phi)), scale(u2, shadeBottomR * Math.sin(phi))));
    });
    const footEdges = [[footRadius, 0], [-footRadius, 0], [0, footRadius], [0, -footRadius]].map(([x, z]) => [x, 0, z]);
    const plan = [...rim, ...footEdges, shoulder, elbow, head].map((q) => [q[0], q[2]]);
    const xs = plan.map((q) => q[0]);
    const zs = plan.map((q) => q[1]);
    return { shoulder, elbow, head, rimCentre, bounds: [Math.min(...xs), Math.max(...xs), Math.min(...zs), Math.max(...zs)] };
  };
  const fits = (b) => standWidth <= 0 || (b[1] - b[0] <= standWidth - 2 * PLINTH_MARGIN && b[3] - b[2] <= standDepth - 2 * PLINTH_MARGIN);
  let current = pose();
  const topOf = (c) => c.head[1] + 0.02;
  for (let i = 0; i < 20 && topOf(current) < height && upperAngle < 85; i++) {
    upperAngle += 5;
    current = pose();
  }
  for (let i = 0; i < 20 && !fits(current.bounds) && lowerTilt > -40; i++) {
    lowerTilt -= 5;
    current = pose();
  }
  for (let i = 0; i < 20 && !fits(current.bounds) && upperAngle < 85; i++) {
    upperAngle += 5;
    current = pose();
  }
  const [x0, x1, z0, z1] = current.bounds;
  const foot = [-(x0 + x1) / 2, -(z0 + z1) / 2];
  const shift = (q) => [mm(q[0] + foot[0]), mm(q[1]), mm(q[2] + foot[1])];
  return {
    lowerTilt, upperAngle,
    pose: { foot: foot.map(mm), shoulder: shift(current.shoulder), elbow: shift(current.elbow), head: shift(current.head), axis: axis.map((v) => mm(v)), normal: n.map((v) => mm(v)) },
  };
}

export function lampLayout(p) {
  const y0 = lampBaseY(p);
  const layout = { y0, shade: null, bulb: null, socket: null, plug: null, fitter: p.fitter, light: null, axis: [0, 0] };
  const kind = p.shadeKind;
  const bare = kind === 'bare';
  const shadeOpts = bare ? null : shadeOptions(p);
  const profile = bare ? null : shadeProfile(kind, p.shadeBottomR, p.shadeHeight, p.shadeTopRatio);
  const rt = bare ? 0 : p.shadeBottomR * p.shadeTopRatio;
  const capR = clamp(rt - 0.003, 0.009, CAP_R);
  const inner = (y) => innerRadiusAt(profile, shadeOpts, y);
  const opal = p.shadeFinish === 'opal';
  const setShade = (origin, up) => {
    layout.shade = { kind, profile, options: shadeOpts, origin, up, R: p.shadeBottomR, H: p.shadeHeight, rt, capR, opal };
  };
  if (p.style === 'table' || p.style === 'floor') {
    const topY = y0 + p.height;
    const bottomY = topY - p.shadeHeight;
    if (kind === 'globe') {
      const origin = [0, y0 + p.bodyHeight - 0.003, 0];
      setShade(origin, [0, 1, 0]);
      layout.light = [0, origin[1] + p.shadeHeight / 2, 0];
      return layout;
    }
    if (kind === 'bowl') {
      setShade([0, bottomY, 0], [0, 1, 0]);
      layout.light = [0, bottomY + 0.04, 0];
      return layout;
    }
    setShade([0, bottomY, 0], [0, 1, 0]);
    const classic = p.fitter === 'harp';
    const bodyTop = p.style === 'table' ? y0 + p.bodyHeight : bottomY + 0.01;
    const socketBottom = classic ? Math.max(bodyTop, bottomY + 0.01) : bottomY + 0.005;
    const socketTop = socketBottom + SOCKET_H;
    layout.neckFrom = bodyTop;
    layout.socket = { from: [0, socketBottom, 0], to: [0, socketTop, 0], r: SOCKET_R };
    const localAttach = socketTop - bottomY;
    const s = fitBulb(p.bulbKind, inner, localAttach, 1, p.shadeHeight - 0.02 - localAttach);
    layout.bulb = { kind: p.bulbKind, scale: s, base: [0, socketTop, 0], axis: [0, 1, 0] };
    layout.light = [0, socketTop + bulbHeight(p.bulbKind, s) / 2, 0];
    if (!classic) layout.plug = { from: [0, topY - 0.012, 0], to: [0, topY + 0.012, 0], r: capR };
    return layout;
  }
  if (p.style === 'arc') {
    const arc = arcGeometry(p);
    const shadeTop = p.height - ARC_HANG;
    layout.axis = [arc.xShade, 0];
    const bottomY = shadeTop - p.shadeHeight;
    setShade([arc.xShade, bottomY, 0], [0, 1, 0]);
    layout.arc = arc;
    const socketBottom = [arc.xShade, shadeTop - 0.02, 0];
    layout.socket = { from: socketBottom, to: [arc.xShade, shadeTop + HANGER, 0], r: p.fitter === 'neck' ? capR : SOCKET_R };
    if (opal) {
      layout.light = [arc.xShade, bottomY + p.shadeHeight / 2, 0];
    } else {
      const localAttach = p.shadeHeight - 0.02;
      const s = fitBulb(p.bulbKind, inner, localAttach, -1, p.shadeHeight - 0.04);
      layout.bulb = { kind: p.bulbKind, scale: s, base: socketBottom, axis: [0, -1, 0] };
      layout.light = [arc.xShade, socketBottom[1] - bulbHeight(p.bulbKind, s) / 2, 0];
    }
    return layout;
  }
  if (p.style === 'pendant') {
    const geo = pendantGeometry(p);
    layout.pendant = geo;
    const shadeTop = geo.shadeTop;
    const hangHeight = bare ? BARE_HEIGHT : p.shadeHeight;
    const bottomY = shadeTop - (bare ? 0 : p.shadeHeight);
    if (!bare) setShade([0, bottomY, 0], [0, 1, 0]);
    const socketBottom = [0, shadeTop - 0.02, 0];
    layout.socket = { from: socketBottom, to: [0, shadeTop + HANGER, 0], r: p.fitter === 'neck' ? capR : SOCKET_R };
    if (opal) {
      layout.light = [0, bottomY + p.shadeHeight / 2, 0];
    } else {
      const s = bare ? 1 : fitBulb(p.bulbKind, inner, p.shadeHeight - 0.02, -1, hangHeight - 0.04);
      layout.bulb = { kind: p.bulbKind, scale: s, base: socketBottom, axis: [0, -1, 0] };
      layout.light = [0, socketBottom[1] - bulbHeight(p.bulbKind, s) / 2, 0];
    }
    return layout;
  }
  const pose = p.armPose;
  const [fx, fz] = pose.foot;
  const at = (q) => [q[0], y0 + q[1], q[2]];
  const head = at(pose.head);
  const axis = scale(pose.axis, 1 / Math.hypot(...pose.axis));
  const rimCentre = add(head, scale(axis, p.shadeHeight));
  const up = scale(axis, -1);
  setShade(rimCentre, up);
  const socketBottom = add(head, scale(axis, 0.02));
  layout.socket = { from: add(head, scale(axis, -0.02)), to: socketBottom, r: capR };
  const localTop = p.shadeHeight;
  const s = fitBulb(p.bulbKind, inner, localTop - 0.02, -1, p.shadeHeight - 0.04);
  layout.bulb = { kind: p.bulbKind, scale: s, base: socketBottom, axis };
  layout.light = add(socketBottom, scale(axis, bulbHeight(p.bulbKind, s) / 2));
  layout.points = { foot: [fx, y0, fz], shoulder: at(pose.shoulder), elbow: at(pose.elbow), head };
  return layout;
}

export function bulbInsideShade(p, layout) {
  const { shade, bulb } = layout;
  if (!shade || !bulb || shade.opal || p.bulbKind !== 'standard' || shade.kind === 'bowl') return [];
  const up = shade.up;
  const local = (point) => (point[1] - shade.origin[1]) * up[1] + (point[0] - shade.origin[0]) * up[0] + (point[2] - shade.origin[2]) * up[2];
  const base = local(bulb.base);
  const end = local(add(bulb.base, scale(bulb.axis, bulbHeight(bulb.kind, bulb.scale))));
  const [lo, hi] = [Math.min(base, end), Math.max(base, end)];
  const failures = [];
  if (lo < 0.01 - 1e-6 || hi > shade.H - 0.02 + 1e-6) failures.push(`bulb y-range [${lo.toFixed(3)}, ${hi.toFixed(3)}] outside the shade [0.01, ${(shade.H - 0.02).toFixed(3)}]`);
  const widestY = base + (end - base) * BULBS[bulb.kind].widest;
  const inner = innerRadiusAt(shade.profile, shade.options, widestY);
  if (bulbWidest(bulb.kind, bulb.scale) > 0.6 * inner + 1e-6) failures.push(`bulb radius ${bulbWidest(bulb.kind, bulb.scale).toFixed(3)} > 0.6 x inner radius ${inner.toFixed(3)}`);
  return failures;
}

export function massTable(p) {
  const masses = [];
  const shadeMass = 0.4 + (1.1 * clamp(p.shadeBottomR - 0.13, 0, 0.11)) / 0.11;
  if (p.style === 'arc') {
    const arc = arcGeometry(p);
    const volume = p.baseKind === 'block' ? p.blockWidth * p.blockHeight * p.blockDepth : Math.PI * p.baseRadius ** 2 * p.baseHeight;
    masses.push({ part: 'base', mass: volume * (p.baseKind === 'block' ? 2700 : 7200), x: arc.xBase, z: 0 });
    for (let i = 0; i < arc.points.length - 1; i++) {
      const [a, b] = [arc.points[i], arc.points[i + 1]];
      masses.push({ part: 'tube', mass: 1.2 * Math.hypot(b[0] - a[0], b[1] - a[1]), x: (a[0] + b[0]) / 2, z: 0 });
    }
    masses.push({ part: 'shade', mass: shadeMass, x: arc.xShade, z: 0 });
  }
  return masses;
}

export function balanceOf(masses) {
  const total = masses.reduce((sum, m) => sum + m.mass, 0);
  if (total <= 0) return { x: 0, z: 0 };
  return { x: masses.reduce((sum, m) => sum + m.mass * m.x, 0) / total, z: masses.reduce((sum, m) => sum + m.mass * m.z, 0) / total };
}

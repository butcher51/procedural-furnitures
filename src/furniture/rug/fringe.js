import * as THREE from 'three';
import { hash01 } from './hash.js';

export const FRINGE_OVERLAP = 0.005;

export function fringeComb({ x, z0, z1, count, length, taper, height, splay, jitter, seed, dir, widthFactor = 0.9 }) {
  const pitch = (z1 - z0) / count;
  const baseHalf = (widthFactor * pitch) / 2;
  const tipHalf = baseHalf * taper;
  const positions = [];
  const side = dir < 0 ? -1 : 1;
  const place = (px, py, pz) => [side * px, py, pz];
  const emit = (a, b, c, hint) => {
    const ux = b[0] - a[0];
    const uy = b[1] - a[1];
    const uz = b[2] - a[2];
    const vx = c[0] - a[0];
    const vy = c[1] - a[1];
    const vz = c[2] - a[2];
    const dot = (uy * vz - uz * vy) * hint[0] + (uz * vx - ux * vz) * hint[1] + (ux * vy - uy * vx) * hint[2];
    positions.push(...a, ...(dot < 0 ? c : b), ...(dot < 0 ? b : c));
  };
  for (let i = 0; i < count; i++) {
    const strandLength = length * (1 - jitter * hash01(seed, i, 1));
    const yaw = ((splay * (hash01(seed, i, 2) * 2 - 1)) * Math.PI) / 180;
    const cx = Math.cos(yaw);
    const sz = Math.sin(yaw);
    const zc = z0 + (i + 0.5) * pitch;
    const sx = x - FRINGE_OVERLAP;
    const reach = strandLength + FRINGE_OVERLAP;
    const ex = sx + cx * reach;
    const ez = zc + sz * reach;
    const qx = -sz;
    const qz = cx;
    const bl = place(sx + qx * baseHalf, 0, zc + qz * baseHalf);
    const br = place(sx - qx * baseHalf, 0, zc - qz * baseHalf);
    const ba = place(sx, height, zc);
    const tl = place(ex + qx * tipHalf, 0, ez + qz * tipHalf);
    const tr = place(ex - qx * tipHalf, 0, ez - qz * tipHalf);
    const ta = place(ex, height, ez);
    const leftHint = [side * qx * 0.5, 1, qz * 0.5];
    const rightHint = [-side * qx * 0.5, 1, -qz * 0.5];
    emit(bl, ba, ta, leftHint);
    emit(bl, ta, tl, leftHint);
    emit(br, ba, ta, rightHint);
    emit(br, ta, tr, rightHint);
    emit(tl, ta, tr, [side * cx, 0, sz]);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(new Float32Array(positions), 3));
  geometry.computeVertexNormals();
  return geometry;
}

export const fringeTriangles = (count) => count * 5;

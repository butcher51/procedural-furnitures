import * as THREE from 'three';
import { isShaderPattern, patternMaterial, woodHex, woodPattern } from './patterns.js';
import { hashString } from './rng.js';

const textureCache = new Map();

export function patternKey({ pattern, primary, secondary, direction, scale }) {
  return [pattern, primary, secondary, direction, scale].join('|');
}

export function canvasPatternTexture({ pattern, primary, secondary, direction, scale }) {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = primary;
  ctx.fillRect(0, 0, size, size);
  ctx.fillStyle = secondary;
  const half = size / 2;
  if (pattern === 'stripes') {
    if (direction === 'horizontal') ctx.fillRect(0, 0, size, half);
    else ctx.fillRect(0, 0, half, size);
  } else if (pattern === 'checker') {
    ctx.fillRect(0, 0, half, half);
    ctx.fillRect(half, half, half, half);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(scale, scale);
  texture.magFilter = THREE.NearestFilter;
  return texture;
}

export function acquirePatternTexture(spec, textureFactory) {
  if (!textureFactory) return null;
  const key = patternKey(spec);
  let entry = textureCache.get(key);
  if (!entry) {
    const texture = textureFactory(spec);
    if (!texture) return null;
    texture.userData.cacheKey = key;
    entry = { texture, refs: 0 };
    textureCache.set(key, entry);
  }
  entry.refs++;
  return entry.texture;
}

export function releaseTexture(texture) {
  const key = texture.userData?.cacheKey;
  const entry = key === undefined ? null : textureCache.get(key);
  if (!entry || entry.texture !== texture) {
    texture.dispose();
    return;
  }
  entry.refs--;
  if (entry.refs > 0) return;
  textureCache.delete(key);
  texture.dispose();
}

export function textureCacheStats() {
  let refs = 0;
  for (const entry of textureCache.values()) refs += entry.refs;
  return { textures: textureCache.size, refs };
}

export function createMaterials({ textureFactory = null } = {}) {
  const standard = (options) => new THREE.MeshStandardMaterial({ flatShading: true, ...options });
  return {
    surface({ color, secondary, pattern = 'solid', scale = 1, direction = 'horizontal', roughness = 0.8 }) {
      const colors = [color, secondary].filter(Boolean);
      if (pattern && typeof pattern === 'object') return patternMaterial({ colors, ...pattern }, { roughness });
      if (isShaderPattern(pattern)) return patternMaterial({ kind: pattern, colors }, { roughness });
      const map =
        pattern === 'solid'
          ? null
          : acquirePatternTexture({ pattern, primary: color, secondary, direction, scale }, textureFactory);
      return map ? standard({ map, roughness }) : standard({ color, roughness });
    },
    pattern(spec, { roughness = 0.8, metalness = 0 } = {}) {
      return patternMaterial(spec, { roughness, metalness });
    },
    wood(wood, { grain = 'plain', seed = 0, scale = 1, roughness = 0.7 } = {}) {
      if (grain === 'none') return standard({ color: woodHex(wood), roughness });
      return patternMaterial(woodPattern(wood, { grain, seed, scale }), { roughness });
    },
    frame(color, finish) {
      const metal = finish === 'metal';
      return standard({ color, roughness: metal ? 0.35 : 0.7, metalness: metal ? 0.6 : 0 });
    },
    solid(color, roughness = 0.9) {
      return standard({ color, roughness });
    },
    vertexColor({ roughness = 0.85 } = {}) {
      const material = standard({ color: '#ffffff', vertexColors: true, roughness });
      material.userData.role = 'decor';
      return material;
    },
    emissive(color, { intensity = 1 } = {}) {
      const material = withGlow(standard({ color, roughness: 0.9 }), color, intensity);
      material.userData.role = 'emissive';
      return material;
    },
    mirror({ color, roughness = 0.12, metalness = 0.35, sheen = 0, seed = 0 }) {
      const material = standard({ color, roughness, metalness });
      material.userData.role = 'mirror';
      return sheen > 0 ? withMirrorSheen(material, { strength: sheen, seed }) : material;
    },
  };
}

export function withGlow(material, color, intensity = 1) {
  material.emissive.set(color);
  material.emissiveIntensity = intensity;
  material.userData.glow = intensity;
  return material;
}

export const MIRROR_SHEEN = { angle: 55, period: 1.1, wide: 0.2, thin: 0.045, gap: 0.14, fall: 0.06 };

const MIRROR_SHEEN_GLSL = `
varying vec3 vMirPos;
uniform float uMirStrength;
uniform float uMirPhase;
uniform vec2 uMirDir;
float mirBand(float t, float halfWidth, float soft) {
  return 1.0 - smoothstep(halfWidth - soft, halfWidth + soft, abs(t));
}
`;

export function mirrorSheenUniforms({ strength = 1, seed = 0 } = {}) {
  const a = (MIRROR_SHEEN.angle * Math.PI) / 180;
  const phase = (hashString(`mirror/${seed}`) / 4294967296) * MIRROR_SHEEN.period;
  return {
    uMirStrength: { value: Math.max(0, Math.min(1, strength)) },
    uMirPhase: { value: phase },
    uMirDir: { value: new THREE.Vector2(Math.cos(a), Math.sin(a)) },
  };
}

export function injectMirrorSheen(shader, uniforms) {
  const { period, wide, thin, gap, fall } = MIRROR_SHEEN;
  Object.assign(shader.uniforms, uniforms);
  shader.vertexShader = shader.vertexShader
    .replace('#include <common>', '#include <common>\nvarying vec3 vMirPos;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvMirPos = transformed;');
  shader.fragmentShader = shader.fragmentShader
    .replace('#include <common>', `#include <common>\n${MIRROR_SHEEN_GLSL}`)
    .replace('#include <color_fragment>', `#include <color_fragment>
  float mirT = mod(dot(vMirPos.xy, uMirDir) + uMirPhase, ${period.toFixed(3)}) - ${(period / 2).toFixed(3)};
  float mirSheen = 0.22 * mirBand(mirT, ${(wide / 2).toFixed(3)}, 0.05) + 0.18 * mirBand(mirT - ${gap.toFixed(3)}, ${(thin / 2).toFixed(4)}, 0.008);
  float mirFall = mix(1.0 - ${fall.toFixed(3)}, 1.0 + ${(fall / 2).toFixed(3)}, smoothstep(0.2, 2.0, vMirPos.y));
  diffuseColor.rgb = mix(diffuseColor.rgb * mix(1.0, mirFall, uMirStrength), vec3(1.0), mirSheen * uMirStrength);`);
  return shader;
}

export function withMirrorSheen(material, { strength = 1, seed = 0 } = {}) {
  const uniforms = mirrorSheenUniforms({ strength, seed });
  material.userData.mirrorSheen = { strength: uniforms.uMirStrength.value, seed };
  material.userData.uniforms = uniforms;
  material.onBeforeCompile = (shader) => injectMirrorSheen(shader, uniforms);
  material.customProgramCacheKey = () => 'mirror-sheen-1';
  return material;
}

export function asFloorLayer(material) {
  material.polygonOffset = true;
  material.polygonOffsetFactor = -1;
  material.polygonOffsetUnits = -4;
  material.userData.floorLayer = true;
  return material;
}

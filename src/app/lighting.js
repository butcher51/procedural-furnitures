export const THEME_IDS = ['day', 'evening'];

export const THEMES = {
  day: {
    hemisphere: { sky: '#ffffff', ground: '#d9d2c5', intensity: 1.4 },
    sun: { color: '#ffffff', intensity: 2.2 },
    glow: 1,
    lampCandela: 0.9,
    gridLines: ['#d8d1c5', '#e2ddd4'],
  },
  evening: {
    hemisphere: { sky: '#c9d0e6', ground: '#77726c', intensity: 1.05 },
    sun: { color: '#ffd9ae', intensity: 1.1 },
    glow: 1.7,
    lampCandela: 2.4,
    gridLines: ['#7d7a75', '#76736e'],
  },
};

export const DEFAULT_SOLO_DIRECTION = [1.45, 1.1, 1.95];

export const themeFrom = (value) => (value === 'evening' ? 'evening' : 'day');

export function soloDirection(elevation) {
  const [x, y, z] = DEFAULT_SOLO_DIRECTION;
  if (!Number.isFinite(elevation)) return [x, y, z];
  const clamped = Math.min(Math.max(elevation, 5), 85);
  const azimuth = Math.hypot(x, z);
  const rise = azimuth * Math.tan((clamped * Math.PI) / 180);
  return [x, rise, z];
}

const GLOW_CEILING = 0.9;

function boostedGlow(material, glow, factor) {
  const emissive = material.emissive;
  const brightest = emissive ? Math.max(emissive.r, emissive.g, emissive.b) : 0;
  if (brightest <= 0) return glow * factor;
  return Math.min(glow * factor, Math.max(glow, GLOW_CEILING / brightest));
}

export function scaleGlow(root, factor) {
  let touched = 0;
  root.traverse((node) => {
    const materials = Array.isArray(node.material) ? node.material : node.material ? [node.material] : [];
    for (const material of materials) {
      const glow = material.userData?.glow;
      if (typeof glow !== 'number') continue;
      material.emissiveIntensity = factor > 1 ? boostedGlow(material, glow, factor) : glow * factor;
      touched++;
    }
  });
  return touched;
}

export function worldLight(source, themeId, origin = { x: 0, y: 0, z: 0 }) {
  if (!source) return null;
  const strength = Math.min(Math.max(source.strength ?? 0, 0), 1);
  return {
    x: origin.x + source.x,
    y: origin.y + source.y,
    z: origin.z + source.z,
    color: source.color,
    intensity: strength * THEMES[themeFrom(themeId)].lampCandela,
    distance: source.range,
  };
}

export const firstLightSource = (definition, params) => definition.lightSources?.(params)?.[0] ?? null;

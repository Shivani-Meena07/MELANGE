import { createNoise2D } from 'simplex-noise';

// Continue the dunes beyond the navigable sector to frame boundary sites.
export const columns = 312;
export const rows = 300;
export const step = 1 / 3;
const stride = columns + 1;
const clamp = x => Math.max(0, Math.min(1, x));

function generateSector() {
  let seed = 742;
  const noise = createNoise2D(() => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  });
  const heights = new Float32Array(stride * (rows + 1));
  const rock = new Float32Array(heights.length);
  const shade = new Float32Array(heights.length);

  for (let j = 0; j <= rows; j++) {
    const z = (j - rows / 2) * step;
    let horizon = -Infinity;
    for (let i = 0; i <= columns; i++) {
      const x = (i - columns / 2) * step;
      const k = j * stride + i;
      const drift = noise(x / 19, z / 16);
      const bends = noise(x / 11, z / 7);
      const wind = x + z * 0.46 + drift * 4 + bends * 1.2;
      const wave = Math.sin(wind * 1.13 + noise(x / 6, z / 12));
      const crest = 1 - Math.sqrt(0.501 - 0.5 * wave);
      const sand = (1.3 + 0.65 * bends) * crest + 0.8 * drift;

      // Broken escarpments framing the central sand corridor.
      const axis = x + z * 0.42 + 3 * drift;
      const ridge = Math.max(0, 1 - Math.abs(Math.abs(axis) - 17) / 6);
      const mass = ridge * clamp(0.67 + noise(x / 14, z / 12) * 0.63);
      const fracture = noise(x, z) * 0.52 + noise(x * 2, z * 2) * 0.21;
      rock[k] = clamp(mass * 3 + 0.18 * fracture - 0.28);
      heights[k] = sand * (1 - rock[k]) + mass * (5 + noise(x / 3, z / 3) * 2)
        + rock[k] * (fracture + 0.5);

      // Sweep from the west once to bake low-angle sunlight occlusion.
      horizon -= step * 0.55;
      shade[k] = clamp((horizon - heights[k]) * 3);
      horizon = Math.max(horizon, heights[k]);
    }
  }
  return { heights, rock, shade };
}

export const sector = generateSector();

// Interpolate across the same diagonal as Three's PlaneGeometry.
export function terrainHeight(x, z) {
  const u = clamp(x / (columns * step) + 0.5) * columns;
  const v = clamp(z / (rows * step) + 0.5) * rows;
  const i = Math.min(columns - 1, Math.floor(u));
  const j = Math.min(rows - 1, Math.floor(v));
  const k = j * stride + i;
  const a = u - i;
  const b = v - j;
  const h = sector.heights;
  return a + b <= 1
    ? h[k] * (1 - a - b) + h[k + 1] * a + h[k + stride] * b
    : h[k + stride + 1] * (a + b - 1) + h[k + 1] * (1 - b) + h[k + stride] * (1 - a);
}

import { terrainHeight } from '../terrain/terrain.js';

// Fit the chassis to the footprint. The track shoes follow the ground separately.
export function groundPose({ x, z, yaw }) {
  const c = Math.cos(yaw);
  const s = Math.sin(yaw);
  const height = (u, v) => terrainHeight(x + c * u + s * v, z - s * u + c * v);
  const along = (height(0, .85) - height(0, -.85)) / 1.7;
  const across = (height(.56, 0) - height(-.56, 0)) / 1.12;
  let base = height(0, 0);
  for (const u of [-.6, 0, .6]) {
    for (const v of [-.9, -.45, 0, .45, .9]) {
      base = Math.max(base, height(u, v) - along * v - across * u);
    }
  }
  return { base, pitch: -Math.atan(along), roll: Math.atan(across), height };
}

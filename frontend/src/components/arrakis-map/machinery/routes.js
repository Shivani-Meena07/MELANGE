import { mockLocations } from '../data/mockLocations.js';
import { terrainHeight } from '../terrain/terrain.js';

export const fleet = mockLocations.filter(site => site.siteStatus === 'Active');
export const cycle = 42;
export const travel = 36;
// Shorter loops on the sand beside the two escarpment sites.
const sidings = {
  'SP-744': [4.25, -1, 2],
  'SP-765': [-4.5, -3.25, 2],
};

// Stagger the service stops. Ramp speed over the first and last second.
export function route(site, index, seconds) {
  const [dx, dz, radius] = sidings[site.id] ?? [0, 0, 3.15];
  const t = (seconds + index * cycle / fleet.length) % cycle;
  const distance = t < 1 ? t * t / 2
    : t < travel - 1 ? t - .5
    : travel - 1 - Math.max(0, travel - t) ** 2 / 2;
  const angle = distance * 2 * Math.PI / (travel - 1) + index * 2.4;
  return {
    x: site.x + dx + radius * Math.cos(angle),
    z: site.z + dz + radius * Math.sin(angle),
    yaw: -angle,
    distance: (Math.floor((seconds + index * cycle / fleet.length) / cycle) * 2 * Math.PI
      + angle) * radius,
    moving: t < travel,
    phase: t,
  };
}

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

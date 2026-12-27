import { mockLocations } from '../data/mockLocations.js';
import { columns, rows, step } from '../terrain/terrain.js';

// Bake only the neighbourhood of each site. These are display footprints
// for simulated readings, independent of any future threat prediction service.
export function buildFields(sites) {
  const count = (columns + 1) * (rows + 1);
  const resources = new Float32Array(count * 3);
  const risk = new Float32Array(count * 3);
  for (const site of sites) {
    const { x, z, siteStatus, resourcePotential, environmentalRiskLevel } = site;
    const cx = columns / 2 + x / step;
    const cz = rows / 2 + z / step;
    const reach = Math.ceil(6 / step);
    const band = environmentalRiskLevel >= 67 ? 2 : environmentalRiskLevel >= 34 ? 1 : 0;
    for (let j = Math.max(0, Math.ceil(cz - reach)); j <= Math.min(rows, cz + reach); j++) {
      for (let i = Math.max(0, Math.ceil(cx - reach)); i <= Math.min(columns, cx + reach); i++) {
        const k = (j * (columns + 1) + i) * 3;
        const dx = (i - cx) * step;
        const dz = (j - cz) * step;
        const radius = Math.hypot(dx, dz);
        const edge = 1 + .08 * Math.sin(dx * 2 + z) * Math.sin(dz * 2 + x);
        const distance = radius * edge;
        if (resourcePotential >= 80) {
          const deposit = Math.hypot(dx + dz * .35, dz * .93) * edge;
          const strength = resourcePotential / 100;
          const falloff = Math.max(0, 1 - (deposit / (4.7 * strength)) ** 2);
          resources[k] = Math.max(resources[k], strength * falloff);
        }
        if (siteStatus === 'Active') {
          resources[k + 1] = Math.max(resources[k + 1], 1 - radius / 2.6);
        }
        if (siteStatus === 'Restricted') {
          resources[k + 2] = Math.max(resources[k + 2], 1 - distance / 4.6);
        }
        risk[k + band] = Math.max(risk[k + band], 1 - distance / (3.4 + band * .65));
      }
    }
  }
  return { resources, risk };
}

export const fields = buildFields(mockLocations);

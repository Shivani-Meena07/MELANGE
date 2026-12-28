import { SAMPLE_LOCATION } from '../../../data/arrakisScanDemo.js';

// Sector coordinates, resource potential (%), risk (%) and operational status.
const sites = [
  [-18, -15, 56, 28], [-10, -16, 86, 47, 'Active'], [-2, -14, 69, 38],
  [7, -16, 77, 92, 'Restricted'], [16, -14, 81, 44],
  [-21, -6, 48, 15], [-13, -7, 71, 52], [-6, -6, 94, 24, 'Active'],
  [3, -8, 58, 48], [12, -5, 63, 29], [20, -6, 52, 88, 'Restricted'],
  [-19, 4, 83, 31], [-10, 2, 40, 58], [8, 2, 74, 16, 'Active'],
  [18, 3, 64, 40], [-15, 10, 90, 54], [-6, 9, 72, 81, 'Restricted'],
  [2, 8, 88, 22], [12, 10, 49, 36], [21, 13, 68, 33],
  [-11, 17, 61, 18], [-2, 16, 55, 49], [7, 17, 85, 27, 'Active'],
];

export const mockLocations = [
  { ...SAMPLE_LOCATION, x: 0, z: 1 },
  ...sites.map(([x, z, potential, risk, status = 'Surveyed'], index) => ({
    id: `SP-${743 + index}`,
    x, z,
    type: potential >= 80 ? 'Resource Rich Zone' : 'Surveyed Deposit',
    resourcePotential: potential,
    estimatedAvailability: `~ ${(potential * 0.092).toFixed(1)}M tons`,
    environmentalRisk: risk >= 67 ? 'High' : risk >= 34 ? 'Moderate' : 'Low',
    environmentalRiskLevel: risk,
    siteStatus: status,
    caution: status === 'Restricted'
      ? 'Access restricted. Hold deployment until the sector is cleared.'
      : status === 'Active'
        ? 'Extraction in progress. Keep the crawler approach corridor clear.'
        : 'Survey complete. Verify deposit capacity before deployment.',
  })),
];

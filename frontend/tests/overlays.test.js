import test from 'node:test';
import assert from 'node:assert/strict';
import { buildFields } from '../src/components/arrakis-map/overlays/fields.js';
import { mockLocations } from '../src/components/arrakis-map/data/mockLocations.js';
import { columns, rows, step } from '../src/components/arrakis-map/terrain/terrain.js';

const fields = buildFields(mockLocations);

test('overlay centres match the simulated locations and panel risk labels', () => {
  for (const site of mockLocations) {
    const i = site.x / step + columns / 2;
    const j = site.z / step + rows / 2;
    const k = 3 * (j * (columns + 1) + i);
    const band = ['Low', 'Moderate', 'High'].indexOf(site.environmentalRisk);
    assert.equal(fields.resources[k] >= 0.8, site.resourcePotential >= 80, site.id);
    assert.equal(fields.resources[k + 1] === 1, site.siteStatus === 'Active', site.id);
    assert.equal(fields.resources[k + 2] === 1, site.siteStatus === 'Restricted', site.id);
    assert.equal(fields.risk[k + band], 1, site.id);
  }
});

test('all terrain vertices have bounded, finite overlay weights', () => {
  for (const values of Object.values(fields)) {
    assert.equal(values.length, 3 * (columns + 1) * (rows + 1));
    assert.ok(values.every(value => value >= 0 && value <= 1));
  }
});

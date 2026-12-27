import test from 'node:test';
import assert from 'node:assert/strict';
import { Mesh, PlaneGeometry, Raycaster, Vector3 } from 'three';
import { adaptSiteMetadata } from '../src/components/arrakis-map/data/siteAdapter.js';
import { mockLocations } from '../src/components/arrakis-map/data/mockLocations.js';
import { columns, rows, sector, step, terrainHeight } from '../src/components/arrakis-map/terrain/terrain.js';

test('only matching site metadata can change the panel region', () => {
  const sample = mockLocations[0];
  for (const data of [null, {}, { site_id: 'other', region_name: 'Elsewhere' },
    { site_id: sample.id, region_name: '   ' }]) {
    assert.equal(adaptSiteMetadata(data, sample), sample);
  }
  const updated = adaptSiteMetadata({ site_id: sample.id, region_name: ' Basin ', x: 83 }, sample);
  assert.deepEqual(updated, { ...sample, type: 'Basin' });
});

test('terrain height agrees with rendered faces across the sector', () => {
  const geometry = new PlaneGeometry(columns * step, rows * step, columns, rows);
  sector.heights.forEach((h, i) => geometry.attributes.position.setZ(i, h));
  geometry.rotateX(-Math.PI / 2);
  const mesh = new Mesh(geometry);
  for (let i = 0; i < 55; i++) {
    const x = 44 * Math.cos(i);
    const z = 35 * Math.sin(i * 5);
    const ray = new Raycaster(new Vector3(x, 30, z), new Vector3(0, -1, 0));
    const [hit] = ray.intersectObject(mesh);
    assert.ok(Math.abs(hit.point.y - terrainHeight(x, z)) < .00001);
  }
  geometry.dispose();
  mesh.material.dispose();
});

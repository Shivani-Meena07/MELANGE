import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applySiteRiskUpdates,
  normalizeSites,
  normalizeThreats,
  normalizeFleet,
  riskUpdatesToThreats,
  MAX_PER_KIND,
} from '../src/components/arrakis-map/data/adapter.js';

const position = Object.freeze({ x: -10, z: 15 });
const sites = normalizeSites([{ id: 'A', ...position }]);
const crawler = { id: 'C', siteId: 'A', position, heading: 0, status: 'moving' };

test('empty, malformed and removed data never substitute demo records', () => {
  assert.deepEqual(normalizeSites(null), []);
  assert.deepEqual(normalizeThreats(), []);
  assert.deepEqual(normalizeFleet([], [crawler]), []);
  assert.deepEqual(normalizeFleet(sites, [{ ...crawler, status: 'bad' }, { ...crawler, heading: NaN }]), []);
  assert.deepEqual(normalizeSites([null, {}, { id: 'A', x: 49, z: 0 }]), []);
  assert.equal(sites[0].environmentalRiskLevel, null);
  assert.equal(normalizeFleet(sites, [crawler])[0].shield, undefined);
  assert.equal(normalizeSites([...sites, ...sites]).length, 1);
});

test('threat limits are independent and malformed events do not consume slots', () => {
  const fixture = { active: true, position, radius: 3, severity: .8 };
  const input = ['other', 'storm', 'worm'].flatMap(kind =>
    Array.from({ length: 9 }, (_, i) => Object.freeze({ ...fixture, kind, id: kind + i })));
  const result = normalizeThreats([null, { ...fixture, kind: 'storm', id: 'bad', severity: 80 }, ...input]);
  assert.equal(result.length, 2 * MAX_PER_KIND);
  for (const kind of ['storm','worm']) {
    assert.equal(result.filter(item => item.kind === kind).length, MAX_PER_KIND);
    assert.ok(result.some(item => item.id === kind + '0'));
  }
});

test('engine risk updates join by exact site ID and retain map-owned coordinates', () => {
  const mapSites = normalizeSites([
    { id: 'SP-742', x: -12, z: 8, environmentalRiskLevel: 20 },
    { id: 'SP-743', x: 14, z: -6, environmentalRiskLevel: 12 },
  ]);
  const updates = [
    { siteId: 'SP-742', stormRiskIndex: 85, wormRiskIndex: 22, environmentalRiskLevel: 85,
      severity: 'Critical', arrivalMinutes: 30 },
    { siteId: 'UNKNOWN', stormRiskIndex: 99, wormRiskIndex: 99, environmentalRiskLevel: 99,
      severity: 'Critical', arrivalMinutes: 0 },
  ];

  const sitesWithRisk = applySiteRiskUpdates(mapSites, updates);
  assert.deepEqual(
    sitesWithRisk.map(({ id, x, z, environmentalRiskLevel, environmentalRisk }) =>
      ({ id, x, z, environmentalRiskLevel, environmentalRisk })),
    [
      { id: 'SP-742', x: -12, z: 8, environmentalRiskLevel: 85, environmentalRisk: 'High' },
      { id: 'SP-743', x: 14, z: -6, environmentalRiskLevel: 12, environmentalRisk: 'Low' },
    ],
  );
  const events = riskUpdatesToThreats(sitesWithRisk, updates);
  assert.deepEqual(events.map(({ id, kind, position, severity }) =>
    ({ id, kind, position, severity })), [
    { id: 'SP-742-storm-risk', kind: 'storm', position: { x: -12, z: 8 }, severity: .85 },
    { id: 'SP-742-worm-risk', kind: 'worm', position: { x: -12, z: 8 }, severity: .22 },
  ]);
});

test('site risk threat overlays remain within independent renderer limits', () => {
  const mapSites = normalizeSites(Array.from({ length: 5 }, (_, i) =>
    ({ id: `SP-${i}`, x: i, z: i })));
  const updates = mapSites.map(site => ({
    siteId: site.id, stormRiskIndex: 90 - site.x, wormRiskIndex: 80 - site.x,
    environmentalRiskLevel: 90 - site.x, severity: 'Critical', arrivalMinutes: 0,
  }));
  const events = riskUpdatesToThreats(mapSites, updates);
  assert.equal(events.filter(event => event.kind === 'storm').length, MAX_PER_KIND);
  assert.equal(events.filter(event => event.kind === 'worm').length, MAX_PER_KIND);
  assert.equal(events[0].id, 'SP-0-storm-risk');
});

test('shields and missions join by identity, retain zero values and clear on removal', () => {
  const shield = { id: 'S', machineryId: 'C', active: true, energy: .7, integrity: 0, activation: .8,
    impact: { active: true, intensity: .5, bearing: 1 } };
  const mission = { id: 'M', machineryId: 'C', progress: 0, load: .23, resourceRemaining: .64 };
  for (const active of [true, false]) {
    const [unit] = normalizeFleet(sites, [crawler], [{ ...shield, active }], [mission]);
    assert.equal(unit.shield.activation, active ? .8 : 0);
    assert.equal(unit.shield.impact, active ? .5 : 0);
    assert.equal(unit.shield.integrity, 0);
    assert.equal(unit.mission.progress, 0);
    assert.equal(unit.mission.remaining, .64);
  }
  assert.equal(normalizeFleet(sites, [crawler], [], [])[0].mission, undefined);
});

import { buildFields } from '../src/components/arrakis-map/overlays/fields.js';
import { focusTarget } from '../src/components/arrakis-map/camera.js';
import { terrainHeight } from '../src/components/arrakis-map/terrain/terrain.js';
import { demoSites } from '../src/components/arrakis-map/data/demo.js';

test('replacement and empty snapshots clear both fields in place', () => {
  const initial = buildFields(demoSites);
  const replacement = buildFields(sites, initial);
  assert.equal(replacement.risk, initial.risk);
  assert.equal(replacement.resources, initial.resources);
  assert.ok(initial.risk.every(v => !v));
  buildFields(demoSites, initial);
  assert.ok(initial.resources.some(Boolean));
  buildFields([], initial);
  assert.ok(initial.resources.every(v => !v));
  assert.ok(initial.risk.every(v => !v));
});

test('focus brings outer sites into view on mobile and desktop', () => {
  for (const size of [{width: 330, height: 307}, {width: 506, height: 428}]) {
    const scale = Math.max(size.width / 64, size.height / 36);
    for (const site of [...demoSites, {x: -48, z: 40}, {x: 48, z: -40}]) {
      const h = terrainHeight(site.x, site.z);
      const {x,z,zoom} = focusTarget(site,h,size,scale);
      assert.ok(Math.abs(x-site.x)*zoom <= size.width/2-10);
      assert.ok(Math.abs((site.z-z)*64-(h+1)*52)*zoom/Math.hypot(64,52) <= size.height/2-10);
    }
  }
});

import { sampleUnit } from '../src/components/arrakis-map/machinery/motion.js';

test('external transforms converge without extrapolation and use the shortest turn', () => {
  const [unit] = normalizeFleet(sites, [crawler]);
  const initial = sampleUnit({ ...unit, yaw: Math.PI - .05 }, null, 0, 0, false);
  const next = Object.freeze({ ...unit, x: 5, yaw: -Math.PI + .05 });
  let frame = sampleUnit(next, initial, 1, .05, false);
  assert.ok(frame.pose.x > initial.pose.x && frame.pose.x < next.x);
  assert.ok(Math.abs(frame.pose.yaw - Math.PI) < .05);
  for (let i = 0; i < 100; i++) frame = sampleUnit(next, frame, i, .05, false);
  assert.ok(Math.abs(frame.pose.x - next.x) < .00001);
  assert.equal(sampleUnit(next, initial, 0, .05, true).pose.x, next.x);
});

test('all six operating states change presentation without applying mission decisions', () => {
  let prev;
  for (const status of ['moving','harvesting','evacuating','idle','unloading','disabled']) {
    const [unit] = normalizeFleet(sites, [{ ...crawler, status }]);
    const frame = sampleUnit(unit, prev, 2, .05, false);
    assert.equal(frame.pose.status, status);
    assert.equal(frame.pose.moving, ['moving','harvesting','evacuating'].includes(status));
    assert.equal(frame.pose.drum > (prev?.pose.drum ?? 0), status === 'harvesting');
    assert.equal(frame.mission, undefined);
    assert.equal(frame.shield, undefined);
    prev = frame;
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeSites, normalizeThreats, normalizeFleet, MAX_PER_KIND } from '../src/components/arrakis-map/data/adapter.js';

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

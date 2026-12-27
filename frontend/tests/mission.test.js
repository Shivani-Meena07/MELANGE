import test from 'node:test';
import assert from 'node:assert/strict';
import { fleet, cycle, travel, route } from '../src/components/arrakis-map/data/demo/routes.js';
import { sampleMission } from '../src/components/arrakis-map/data/demo/mission.js';

test('shield follows each crawler through service stops and simulated contact', () => {
  let impacts = 0;
  let standby = 0;
  fleet.forEach((site, index) => {
    for (let tick = 0; tick < cycle * 30; tick++) {
      const time = tick / 30;
      const m = sampleMission(site, index, time);
      assert.deepEqual(m.pose, route(site, index, time));
      for (const fraction of [m.activation, m.load, m.energy, m.impact]) {
        assert.ok(fraction >= 0 && fraction <= 1);
      }
      if (m.impact > .1) {
        impacts++;
        assert.ok(m.activation > 0);
      }
      if (!m.pose.moving && !m.impact) {
        standby++;
        assert.equal(m.activation, 0);
      }
    }
  });
  assert.ok(impacts && standby);
});

test('load, depletion and simulated seam rollover follow the harvest cycle', () => {
  const at = t => sampleMission(fleet[0], 0, t);
  assert.equal(at(travel / 2).load, .5);
  assert.equal(at(travel).status, 'Unloading');
  assert.equal(at(travel).load, 1);
  assert.equal(at(cycle).load, 0);
  assert.equal(at(cycle).reserve, 99);
  assert.equal(at(99 * cycle + travel).reserve, 0);
  assert.equal(at(100 * cycle).reserve, 100);
});

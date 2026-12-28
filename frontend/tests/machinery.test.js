import test from 'node:test';
import assert from 'node:assert/strict';
import { groundPose } from '../src/components/arrakis-map/machinery/groundPose.js';
import { cycle, fleet, route } from '../src/components/arrakis-map/data/demo/routes.js';
import { createRig, drawCrawler } from '../src/components/arrakis-map/machinery/crawler.js';

test('fleet completes continuous routes with service stops and bounded relief', () => {
  assert.equal(fleet.length, 5);
  fleet.forEach((site, index) => {
    let previous = route(site, index, 0);
    const states = new Set();
    for (let tick = 1; tick <= cycle * 30; tick++) {
      const pose = route(site, index, tick / 30);
      const ground = groundPose(pose);
      assert.ok(ground.base - ground.height(0, 0) < .9, site.id);
      assert.ok(Math.hypot(pose.x - previous.x, pose.z - previous.z) < .02);
      assert.ok(pose.distance >= previous.distance - 1e-9);
      states.add(pose.moving);
      previous = pose;
    }
    assert.equal(states.size, 2);
  });
});

test('crawler uses finite transforms within the instance budget', () => {
  const { chassis, part } = createRig();
  const counts = { body: 0, light: 0 };
  drawCrawler(route(fleet[0], 0, 4), 4, (key, matrix) => {
    assert.ok(matrix.elements.every(Number.isFinite));
    counts[key]++;
  }, chassis, part);
  assert.ok(counts.body > 0 && counts.body <= 80);
  assert.equal(counts.light, 2);
});

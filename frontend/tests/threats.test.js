import test from 'node:test';
import assert from 'node:assert/strict';
import { events, sampleEvent } from '../src/components/arrakis-map/data/demo/events.js';

for (const event of events) {
  test(`${event.id} follows the scripted path, resolves and replays`, () => {
    const start = event.duration + 6 - event.offset;
    const at = t => sampleEvent(event, start + t);
    assert.equal(at(0).strength, 0);
    assert.equal(at(1).strength, event.severity / 2);
    const mid = at(event.duration / 2);
    assert.equal(mid.strength, event.severity);
    assert.equal(mid.x, (event.from[0] + event.to[0]) / 2);
    assert.equal(mid.z, (event.from[1] + event.to[1]) / 2);
    assert.equal(at(event.duration - 1).strength, event.severity / 2);
    assert.equal(at(event.duration).strength, 0);
    assert.equal(at(event.duration + 5).strength, 0);
    assert.deepEqual(at(event.duration + 6), at(0));
  });
}

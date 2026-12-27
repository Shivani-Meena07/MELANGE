import { cycle, travel, route, fleet } from '../machinery/routes.js';
import { events, sampleEvent } from '../threats/events.js';

const clamp = value => Math.max(0, Math.min(1, value));

// Each pass fills one hopper. The local working seam holds 100 loads.
// Inventory is simulated independently of the dashboard's regional estimates.
export function sampleMission(site, index, time) {
  const pose = route(site, index, time);
  const t = pose.phase;
  const completed = Math.floor((time + index * cycle / fleet.length) / cycle);
  const load = pose.moving ? t / travel : (cycle - t) / (cycle - travel);
  // Advance to the next simulated seam after the final unload.
  const reserve = 100 - (completed % 100) - Math.min(t / travel, 1);
  let impact = 0;
  let bearing = 0;
  for (const event of events) {
    const signal = sampleEvent(event, time);
    const dx = signal.x - pose.x;
    const dz = signal.z - pose.z;
    const contact = signal.strength * clamp((signal.radius + 2 - Math.hypot(dx, dz)) / 2);
    if (contact > impact) {
      impact = contact;
      bearing = Math.atan2(dz, dx);
    }
  }
  const energy = pose.moving ? 1 - .42 * load : .58 + .42 * (1 - load);
  const activation = Math.max(clamp(Math.min(t, travel - t) / 1.2), clamp(impact * 3));
  return {
    pose, activation, impact, bearing, reserve,
    energy: energy - impact * .2,
    load,
    status: reserve === 0 ? 'Depleted' : pose.moving ? 'Harvesting' : 'Unloading',
  };
}

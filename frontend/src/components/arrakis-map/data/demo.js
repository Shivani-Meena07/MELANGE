import { mockLocations } from './mockLocations.js';
import { fleet, route } from '../machinery/routes.js';
import { events, sampleEvent } from '../threats/events.js';
import { sampleMission } from '../shields/mission.js';

// Only this provider supplies scripted operations to the scene.
export const demoSites = mockLocations;
export const demoThreats = events.map(event => ({
  ...event, sample: time => sampleEvent(event, time),
}));
export const demoFleet = fleet.map((site, index) => ({
  id: 'demo-' + site.id, siteId: site.id,
  history: time => route(site, index, time),
  sample(time) {
    const frame = sampleMission(site, index, time);
    return {
      pose: frame.pose,
      shield: { ...frame, radius: 2.1 },
      mission: { status: frame.status, load: frame.load, remaining: frame.reserve / 100 },
    };
  },
}));

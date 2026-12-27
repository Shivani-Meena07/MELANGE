// Scripted sector coordinates and normalised severity. No inferred threat values.
export const events = [
  { id: 'ST-01', kind: 'storm', label: 'Sandstorm', radius: 6.4, severity: .86,
    from: [-14, -8], to: [12, -4], duration: 46, offset: 10 },
  { id: 'SW-01', kind: 'worm', label: 'Seismic', radius: 4.2, severity: .95,
    from: [14, 9], to: [-13, 4], duration: 33, offset: 6 },
];

export function sampleEvent(event, time) {
  const t = (time + event.offset) % (event.duration + 6);
  const progress = Math.min(1, t / event.duration);
  const fade = Math.max(0, Math.min(1, t / 2, (event.duration - t) / 2));
  const [x, z] = event.from.map((start, i) => start + (event.to[i] - start) * progress);
  return { x, z, radius: event.radius, strength: fade * event.severity };
}

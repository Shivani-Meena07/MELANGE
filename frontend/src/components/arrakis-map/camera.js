// Orthographic projection along the fixed north-facing view.
const cosine = 64 / Math.hypot(64, 52);
export const projectedZ = (site, height) => site.z - (height + 1) * 52 / 64;

export function cameraBounds(width, height, zoom, anchors = []) {
  const halfWidth = width / (2 * zoom);
  const halfDepth = height / (2 * zoom * cosine);
  const limits = { x: Math.max(0, 48 - halfWidth), z: Math.max(0, 40 - halfDepth) };
  // Only allow extra margin when a marker would otherwise be clipped.
  for (const anchor of anchors) {
    limits.x = Math.max(limits.x, Math.abs(anchor.x) - halfWidth + 24 / zoom);
    limits.z = Math.max(limits.z, Math.abs(anchor.z) - halfDepth + 24 / (zoom * cosine));
  }
  return limits;
}

export function focusTarget(site, elevation, size, scale) {
  const zoom = scale * 4;
  const z = projectedZ(site, elevation);
  const limit = cameraBounds(size.width, size.height, zoom, [{ x: site.x, z }]);
  return {
    x: Math.max(-limit.x, Math.min(limit.x, site.x)),
    z: Math.max(-limit.z, Math.min(limit.z, z)),
    zoom,
  };
}

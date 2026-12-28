// Preserve simulated measurements until the API supplies agreed units and coordinates.
export function adaptSiteMetadata(details, fallback) {
  if (details?.site_id !== fallback.id) return fallback;
  const region = details.region_name;
  return typeof region === 'string' && region.trim()
    ? { ...fallback, type: region.trim() }
    : fallback;
}

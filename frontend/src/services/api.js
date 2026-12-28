const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8080/api"
).replace(/\/+$/, "");

async function readJson(response, message) {
  if (!response.ok) {
    throw new Error(`${message} (${response.status})`);
  }
  return response.json();
}

export async function getRegions() {
  const response = await fetch(`${API_BASE_URL}/regions`);
  return readJson(response, "Failed to fetch regions");
}

export async function getExtractionSites() {
  const response = await fetch(`${API_BASE_URL}/extraction-sites`);
  return readJson(response, "Failed to fetch extraction sites");
}

export async function getExtractionSite(siteId) {
  const response = await fetch(`${API_BASE_URL}/extraction-sites/${siteId}`);
  return readJson(response, "Failed to fetch extraction site");
}

export async function getRegion(regionId) {
  const response = await fetch(`${API_BASE_URL}/regions/${regionId}`);
  return readJson(response, "Failed to fetch region");
}

export async function getThreatDashboardDemo({ signal } = {}) {
  const response = await fetch(`${API_BASE_URL}/threats/dashboard/demo`, { signal });
  return readJson(response, "Failed to fetch threat dashboard");
}

export async function getThreatMapDemo(siteIdsByRegion, { signal } = {}) {
  const response = await fetch(`${API_BASE_URL}/threats/map/demo`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ site_ids_by_region: siteIdsByRegion }),
    signal,
  });
  return readJson(response, "Failed to fetch map threat assessment");
}
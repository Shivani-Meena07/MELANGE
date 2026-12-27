const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8080/api";

export async function getRegions() {
  const response = await fetch(`${API_BASE_URL}/regions`);

  if (!response.ok) {
    throw new Error("Failed to fetch regions");
  }

  return response.json();
}

export async function getExtractionSites() {
  const response = await fetch(`${API_BASE_URL}/extraction-sites`);

  if (!response.ok) {
    throw new Error("Failed to fetch extraction sites");
  }

  return response.json();
}

export async function getExtractionSite(siteId) {
  const response = await fetch(
    `${API_BASE_URL}/extraction-sites/${siteId}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch extraction site");
  }

  return response.json();
}

export async function getRegion(regionId) {
  const response = await fetch(
    `${API_BASE_URL}/regions/${regionId}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch region");
  }

  return response.json();
}
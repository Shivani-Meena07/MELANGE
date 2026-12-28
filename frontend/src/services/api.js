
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

// REGIONS

export async function getRegions() {
  const response = await fetch(`${API_BASE_URL}/regions`);
  return readJson(response, "Failed to fetch regions");
}

export async function getRegion(regionId) {
  const response = await fetch(
    `${API_BASE_URL}/regions/${encodeURIComponent(regionId)}`
  );

  return readJson(response, "Failed to fetch region");
}

// EXTRACTION SITES

export async function getExtractionSites() {
  const response = await fetch(`${API_BASE_URL}/extraction-sites`);
  return readJson(response, "Failed to fetch extraction sites");
}

export async function getExtractionSite(siteId) {
  const response = await fetch(
    `${API_BASE_URL}/extraction-sites/${encodeURIComponent(siteId)}`
  );

  return readJson(response, "Failed to fetch extraction site");
}

// THREAT INTELLIGENCE - MEMBER 3

export async function getThreatDashboardDemo({ signal } = {}) {
  const response = await fetch(
    `${API_BASE_URL}/threats/dashboard/demo`,
    { signal }
  );

  return readJson(response, "Failed to fetch threat dashboard");
}

export async function getThreatMapDemo(siteIdsByRegion, { signal } = {}) {
  const response = await fetch(`${API_BASE_URL}/threats/map/demo`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      site_ids_by_region: siteIdsByRegion,
    }),
    signal,
  });

  return readJson(response, "Failed to fetch map threat assessment");
}

// SAVED THREAT ASSESSMENTS - MEMBER 4

export async function getThreatAssessments(siteId) {
  const response = await fetch(
    `${API_BASE_URL}/threat-assessments/${encodeURIComponent(siteId)}`
  );

  return readJson(response, "Failed to fetch threat assessments");
}

export async function createThreatAssessment(payload) {
  const response = await fetch(`${API_BASE_URL}/threat-assessment`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to create threat assessment");
  }

  return response.json();
}

// MACHINERY

export async function getMachinery() {
  const response = await fetch(`${API_BASE_URL}/machinery/`);
  return readJson(response, "Failed to fetch machinery");
}

export async function getMachineryById(equipmentId) {
  const response = await fetch(
    `${API_BASE_URL}/machinery/${encodeURIComponent(equipmentId)}`
  );

  return readJson(response, "Failed to fetch machinery record");
}

export async function createMachinery(payload) {
  const response = await fetch(`${API_BASE_URL}/machinery/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to add machinery");
  }

  return response.json();
}

export async function updateMachinery(equipmentId, payload) {
  const response = await fetch(
    `${API_BASE_URL}/machinery/${encodeURIComponent(equipmentId)}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to update machinery");
  }

  return response.json();
}

export async function updateMachineryStatus(equipmentId, status) {
  const response = await fetch(
    `${API_BASE_URL}/machinery/${encodeURIComponent(equipmentId)}/status?status=${encodeURIComponent(status)}`,
    {
      method: "PATCH",
      headers: {
        Accept: "application/json",
      },
    }
  );

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.detail || "Failed to update machinery status");
  }

  return response.json();
}

// MAINTENANCE

export async function getMaintenanceRecords() {
  const response = await fetch(`${API_BASE_URL}/maintenance/`);
  return readJson(response, "Failed to load maintenance records");
}

export async function createMaintenanceRecord(payload) {
  const response = await fetch(`${API_BASE_URL}/maintenance/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to create maintenance record");
  }

  return data;
}

export async function updateMaintenanceRecord(id, payload) {
  const response = await fetch(
    `${API_BASE_URL}/maintenance/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to update maintenance record");
  }

  return data;
}

export async function updateMaintenanceStatus(id, status) {
  const response = await fetch(
    `${API_BASE_URL}/maintenance/${encodeURIComponent(id)}/status?status=${encodeURIComponent(status)}`,
    {
      method: "PATCH",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to update maintenance status");
  }

  return data;
}

// WATER RESERVES

export async function getWaterSummary() {
  const response = await fetch(`${API_BASE_URL}/water-reserves/summary`);
  return readJson(response, "Failed to load water summary");
}

export async function updateWaterSummary(payload) {
  const response = await fetch(`${API_BASE_URL}/water-reserves/summary`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to update water summary");
  }

  return data;
}

export async function getWaterAllocations() {
  const response = await fetch(`${API_BASE_URL}/water-reserves/allocations`);
  return readJson(response, "Failed to load water allocations");
}

export async function createWaterAllocation(payload) {
  const response = await fetch(`${API_BASE_URL}/water-reserves/allocations`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to create water allocation");
  }

  return data;
}

export async function updateWaterAllocation(id, payload) {
  const response = await fetch(
    `${API_BASE_URL}/water-reserves/allocations/${encodeURIComponent(id)}`,
    {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to update water allocation");
  }

  return data;
}

export async function updateWaterAllocationStatus(id, status) {
  const response = await fetch(
    `${API_BASE_URL}/water-reserves/allocations/${encodeURIComponent(id)}/status?status=${encodeURIComponent(status)}`,
    {
      method: "PATCH",
    }
  );

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.detail || "Failed to update allocation status");
  }

  return data;
}

export async function getWaterTanks() {
  const response = await fetch(`${API_BASE_URL}/water-reserves/tanks`);
  return readJson(response, "Failed to load water tanks");
}

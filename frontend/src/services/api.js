
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  "http://127.0.0.1:8080/api";

// REGIONS

export async function getRegions() {
  const response = await fetch(`${API_BASE_URL}/regions`);

  if (!response.ok) {
    throw new Error("Failed to fetch regions");
  }

  return response.json();
}

// EXTRACTION SITES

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

// THREAT ASSESSMENTS

export async function getThreatAssessments(siteId) {
  const response = await fetch(
    `${API_BASE_URL}/threat-assessments/${siteId}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch threat assessments");
  }

  return response.json();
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

  if (!response.ok) {
    throw new Error("Failed to fetch machinery");
  }

  return response.json();
}

export async function getMachineryById(equipmentId) {
  const response = await fetch(
    `${API_BASE_URL}/machinery/${equipmentId}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch machinery record");
  }

  return response.json();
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
    `${API_BASE_URL}/machinery/${equipmentId}`,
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
    `${API_BASE_URL}/machinery/${equipmentId}/status?status=${encodeURIComponent(status)}`,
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


export async function getMaintenanceRecords() {
  const response = await fetch(`${API_BASE_URL}/maintenance/`);
  if (!response.ok) throw new Error('Failed to load maintenance records');
  return response.json();
}

export async function createMaintenanceRecord(payload) {
  const response = await fetch(`${API_BASE_URL}/maintenance/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || 'Failed to create maintenance record');
  return data;
}

export async function updateMaintenanceRecord(id, payload) {
  const response = await fetch(`${API_BASE_URL}/maintenance/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || 'Failed to update maintenance record');
  return data;
}

export async function updateMaintenanceStatus(id, status) {
  const response = await fetch(
    `${API_BASE_URL}/maintenance/${encodeURIComponent(id)}/status?status=${encodeURIComponent(status)}`,
    { method: 'PATCH' }
  );

  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || 'Failed to update maintenance status');
  return data;
}

export async function getWaterSummary() {
  const response = await fetch(`${API_BASE_URL}/water-reserves/summary`);
  if (!response.ok) throw new Error('Failed to load water summary');
  return response.json();
}

export async function updateWaterSummary(payload) {
  const response = await fetch(`${API_BASE_URL}/water-reserves/summary`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || 'Failed to update water summary');
  return data;
}

export async function getWaterAllocations() {
  const response = await fetch(`${API_BASE_URL}/water-reserves/allocations`);
  if (!response.ok) throw new Error('Failed to load water allocations');
  return response.json();
}

export async function createWaterAllocation(payload) {
  const response = await fetch(`${API_BASE_URL}/water-reserves/allocations`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || 'Failed to create water allocation');
  return data;
}

export async function updateWaterAllocation(id, payload) {
  const response = await fetch(
    `${API_BASE_URL}/water-reserves/allocations/${encodeURIComponent(id)}`,
    {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    }
  );

  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || 'Failed to update water allocation');
  return data;
}

export async function updateWaterAllocationStatus(id, status) {
  const response = await fetch(
    `${API_BASE_URL}/water-reserves/allocations/${encodeURIComponent(id)}/status?status=${encodeURIComponent(status)}`,
    { method: 'PATCH' }
  );

  const data = await response.json();
  if (!response.ok) throw new Error(data.detail || 'Failed to update allocation status');
  return data;
}

export async function getWaterTanks() {
  const response = await fetch(`${API_BASE_URL}/water-reserves/tanks`);
  if (!response.ok) throw new Error('Failed to load water tanks');
  return response.json();
}


// The only wire-format boundary. Ignore unusable records instead of fabricating readings.
export const MAX_PER_KIND = 4;
const states = new Set(['moving', 'harvesting', 'idle', 'unloading', 'evacuating', 'disabled']);
const statuses = new Set(['Active', 'Surveyed', 'Restricted']);
const severities = new Set(['Low', 'Moderate', 'High', 'Critical']);
const text = value => typeof value === 'string' ? value.trim() : '';
const within = (v, max = 1) => Number.isFinite(v) && v >= 0 && v <= max;
const fraction = value => within(value) ? value : null;
const point = p => Number.isFinite(p?.x) && Math.abs(p.x) <= 48 &&
  Number.isFinite(p?.z) && Math.abs(p.z) <= 40;
const riskBand = value => value >= 67 ? 'High' : value >= 34 ? 'Moderate' : 'Low';

function validRiskUpdate(row) {
  return row && typeof row.siteId === 'string' && row.siteId.trim() === row.siteId &&
    row.siteId.length > 0 && within(row.stormRiskIndex, 100) &&
    within(row.wormRiskIndex, 100) && within(row.environmentalRiskLevel, 100) &&
    severities.has(row.severity);
}

function records(rows, parse) {
  const result = new Map();
  if (Array.isArray(rows)) {
    for (const row of rows) {
      const id = text(row?.id);
      if (!id || result.has(id)) continue;
      const item = parse(row);
      if (item) result.set(id, { ...item, id });
    }
  }
  return [...result.values()];
}

export function normalizeSites(rows) {
  return records(rows, row => {
    const p = row.position ?? row;
    if (!point(p)) return;
    const score = row.environmentalRiskLevel;
    return {
      x: p.x, z: p.z, type: text(row.type),
      siteStatus: statuses.has(row.siteStatus) ? row.siteStatus : 'Unknown',
      resourcePotential: within(row.resourcePotential, 100) ? row.resourcePotential : null,
      environmentalRiskLevel: within(score, 100) ? score : null,
      environmentalRisk: !within(score, 100) ? 'Unknown' : score >= 67 ? 'High' : score >= 34 ? 'Moderate' : 'Low',
      estimatedAvailability: text(row.estimatedAvailability), caution: text(row.caution),
    };
  });
}

export function applySiteRiskUpdates(sites, updates) {
  const bySiteId = new Map();
  if (Array.isArray(updates)) {
    for (const update of updates) {
      if (validRiskUpdate(update) && !bySiteId.has(update.siteId)) {
        bySiteId.set(update.siteId, update);
      }
    }
  }

  return sites.map(site => {
    const update = bySiteId.get(site.id);
    if (!update) return site;
    return {
      ...site,
      environmentalRiskLevel: update.environmentalRiskLevel,
      environmentalRisk: riskBand(update.environmentalRiskLevel),
      threatRisk: {
        severity: update.severity,
        stormRiskIndex: update.stormRiskIndex,
        wormRiskIndex: update.wormRiskIndex,
        arrivalMinutes: Number.isInteger(update.arrivalMinutes) && update.arrivalMinutes >= 0
          ? update.arrivalMinutes : null,
      },
    };
  });
}

export function riskUpdatesToThreats(sites, updates) {
  const sitesById = new Map(sites.map(site => [site.id, site]));
  const events = { storm: [], worm: [] };
  if (!Array.isArray(updates)) return [];

  for (const update of updates) {
    if (!validRiskUpdate(update)) continue;
    const site = sitesById.get(update.siteId);
    if (!site || !point(site)) continue;
    for (const [kind, score] of [
      ['storm', update.stormRiskIndex],
      ['worm', update.wormRiskIndex],
    ]) {
      if (score === 0) continue;
      events[kind].push({
        id: `${site.id}-${kind}-risk`,
        kind,
        label: `${kind === 'storm' ? 'Sandstorm' : 'Sandworm'} risk · ${site.id}`,
        active: true,
        position: { x: site.x, z: site.z },
        radius: 2.5,
        severity: score / 100,
      });
    }
  }

  return Object.values(events).flatMap(rows => rows
    .sort((a, b) => b.severity - a.severity || a.id.localeCompare(b.id))
    .slice(0, MAX_PER_KIND));
}

export function normalizeThreats(rows) {
  const counts = { storm: 0, worm: 0 };
  return records(rows, row => {
    const kind = row.kind === 'sandworm' ? 'worm' : row.kind;
    if ((kind !== 'storm' && kind !== 'worm') || row.active !== true ||
        !point(row.position) || !within(row.severity) || !within(row.radius, 128) ||
        row.radius < .01 || counts[kind] >= MAX_PER_KIND) return;
    counts[kind]++;
    return {
      kind, label: text(row.label) || (kind === 'storm' ? 'Sandstorm' : 'Seismic'),
      x: row.position.x, z: row.position.z, radius: row.radius, strength: row.severity,
    };
  });
}

function readShield(row) {
  if (typeof row.active !== 'boolean' || !within(row.energy) ||
      (row.activation != null && !within(row.activation)) ||
      (row.integrity != null && !within(row.integrity)) ||
      (row.radius != null && (!within(row.radius, 48) || row.radius <= 0))) return;
  const hit = row.impact;
  const valid = hit?.active === true && within(hit.intensity) && Number.isFinite(hit.bearing);
  return {
    machineryId: text(row.machineryId), energy: row.energy, integrity: fraction(row.integrity),
    activation: row.active ? row.activation ?? 1 : 0, radius: row.radius ?? 2.1,
    impact: row.active && valid ? hit.intensity : 0, bearing: valid ? hit.bearing : 0,
  };
}

export function normalizeFleet(sites, machinery, shields, missions) {
  const ids = new Set(sites.map(site => site.id));
  const protection = records(shields, readShield);
  const telemetry = records(missions, row => ({
    machineryId: text(row.machineryId), siteId: text(row.siteId), status: text(row.status),
    progress: fraction(row.progress), load: fraction(row.load), remaining: fraction(row.resourceRemaining),
  }));
  return records(machinery, row => {
    const siteId = text(row.siteId);
    const id = text(row.id);
    if (!ids.has(siteId) || !point(row.position) || !Number.isFinite(row.heading) ||
        !states.has(row.status) || (row.type != null && row.type !== 'crawler')) return;
    const status = row.operational === false ? 'disabled' : row.status;
    return {
      siteId, status, x: row.position.x, z: row.position.z, yaw: row.heading,
      shield: protection.find(item => item.machineryId === id),
      mission: telemetry.find(item => item.machineryId === id && (!item.siteId || item.siteId === siteId)
        && (!row.missionId || item.id === row.missionId)),
    };
  });
}

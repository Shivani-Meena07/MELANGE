import React, { useEffect, useState } from 'react';
import { adaptSiteMetadata } from '../arrakis-map/data/siteAdapter.js';
import { demoSites } from '../arrakis-map/data/demo.js';
import { applySiteRiskUpdates } from '../arrakis-map/data/adapter.js';

import ArrakisGlyph from './ArrakisGlyph.jsx';
import ArrakisMap from '../arrakis-map/ArrakisMap.jsx';
import MapSection from './MapSection.jsx';
import SelectedLocationPanel from './SelectedLocationPanel.jsx';

import {
  DEFAULT_ACTIVE_FILTERS,
  MAP_FILTERS,
  MAP_LEGEND_ITEMS,
  RESOURCE_STATS,
  SAMPLE_LOCATION,
} from '../../data/arrakisScanDemo.js';

import {
  getRegions,
  getExtractionSites,
  getExtractionSite,
  getThreatAssessments,
  createThreatAssessment,
  getThreatMapDemo,
} from '../../services/api.js';
import '../../styles/arrakis-scan.css';

const DEMO_SITE_IDS_BY_REGION = {
  ND: 'SP-743',
  EB: 'SP-762',
  CB: 'SP-742',
  SR: 'SP-765',
  WE: 'SP-748',
};

function ArrakisHeader({ onBack }) {
  return (
    <header className="arrakis-header">
      <div className="arrakis-header__brand">
        <ArrakisGlyph
          className="arrakis-header__mark"
          name="brand"
          size={46}
        />
        <div>
          <span className="arrakis-header__wordmark">MELANGE</span>
          <span className="arrakis-header__brand-subtitle">
            SPICE EXTRACTION COMMAND
          </span>
        </div>
      </div>

      <div className="arrakis-header__identity">
        <span className="arrakis-header__emblem">
          <ArrakisGlyph name="globe" size={27} />
        </span>
        <div>
          <h1>ARRAKIS SCAN</h1>
          <p>Resource Mapping</p>
        </div>
      </div>

      <div className="arrakis-header__actions">
        <div className="arrakis-header__system">
          <span className="arrakis-online">
            <span aria-hidden="true" />
            System Online
          </span>
          <span className="arrakis-header__divider" aria-hidden="true" />
          <span className="arrakis-location-indicator">
            <ArrakisGlyph name="pin" size={15} />
            Arrakis, Dune System
          </span>
        </div>
        <button
          className="arrakis-back-button"
          type="button"
          onClick={onBack}
        >
          <ArrakisGlyph name="back" size={15} />
          Back to Command
        </button>
      </div>
    </header>
  );
}

function ResourceStats({ stats, notice }) {
  return (
    <section className="arrakis-stats" aria-label="Resource statistics">
      <div className="arrakis-stats__demo">{notice}</div>
      <div className="arrakis-stats__grid">
        {stats.map((stat) => (
          <article className="arrakis-stat" key={stat.id}>
            <ArrakisGlyph
              className={`arrakis-stat__icon${stat.tone ? ` arrakis-stat__icon--${stat.tone}` : ''}`}
              name={stat.icon}
              size={32}
            />
            <div className="arrakis-stat__copy">
              <span>{stat.label}</span>
              <strong>{stat.value}</strong>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function MapFilters({ filters, selectedFilters, onToggle }) {
  return (
    <section className="arrakis-map-tools__filters" aria-labelledby="filters-title">
      <h2 className="arrakis-section-label" id="filters-title">
        <ArrakisGlyph name="filter" size={15} />
        Map Filters
      </h2>
      <div className="arrakis-filter-list">
        {filters.map((filter) => {
          const selected = selectedFilters.has(filter.id);

          return (
            <button
              className={`arrakis-filter${selected ? ' arrakis-filter--selected' : ''}`}
              key={filter.id}
              type="button"
              aria-pressed={selected}
              onClick={() => onToggle(filter.id)}
            >
              <ArrakisGlyph
                className={`arrakis-filter__icon arrakis-filter__icon--${filter.icon}`}
                name={filter.icon}
                size={20}
              />
              {filter.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}

function MapLegend({ items }) {
  return (
    <section className="arrakis-map-tools__legend" aria-labelledby="legend-title">
      <h2 className="arrakis-section-label" id="legend-title">
        Map Legend
      </h2>
      <ul className="arrakis-legend-list">
        {items.map((item) => (
          <li key={item.id}>
            {item.icon ? (
              <ArrakisGlyph
                className={`arrakis-legend-icon arrakis-legend-icon--${item.icon}`}
                name={item.icon}
                size={17}
              />
            ) : (
              <span
                className={`arrakis-legend-dot arrakis-legend-dot--${item.tone}`}
                aria-hidden="true"
              />
            )}
            <span>{item.label}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

  export default function ArrakisScan({ onBack, onProceed }) {
  const [selectedFilters, setSelectedFilters] = useState(
    () => new Set(DEFAULT_ACTIVE_FILTERS),
  );

const [regions, setRegions] = useState([]);
const [sites, setSites] = useState([]);
const [initialLocation, setInitialLocation] = useState(SAMPLE_LOCATION);
const [selectedSiteId, setSelectedSiteId] = useState(null);
const [loading, setLoading] = useState(true);
const [apiError, setApiError] = useState('');

const [threatAssessments, setThreatAssessments] = useState([]);
const [threatLoading, setThreatLoading] = useState(false);
const [threatError, setThreatError] = useState('');
const [creatingAssessment, setCreatingAssessment] = useState(false);
const [createAssessmentError, setCreateAssessmentError] = useState('');

const [threatRiskUpdates, setThreatRiskUpdates] = useState([]);
const [threatApiState, setThreatApiState] = useState('loading');

const displayedSites = applySiteRiskUpdates(demoSites, threatRiskUpdates);

const selectedMapSite = displayedSites.find(
  (site) => site.id === (selectedSiteId ?? SAMPLE_LOCATION.id),
);

const selectedLocation = selectedMapSite
  ? {
      ...selectedMapSite,
      type: selectedSiteId ? selectedMapSite.type : initialLocation.type,
    }
  : initialLocation;

    async function handleCreateThreatAssessment() {
  if (!selectedLocation?.id) return;

  const databaseSite = sites.find(
    (site) => site.site_id === selectedLocation.id
  );

  if (!databaseSite?.region_id) {
    setCreateAssessmentError(
      'This is a simulated map location, not a registered database extraction site.'
    );
    return;
  }

  try {
    setCreatingAssessment(true);
    setCreateAssessmentError('');

    const now = new Date().toISOString();

    const payload = {
  site_id: databaseSite.site_id,
  region_id: databaseSite.region_id,
  as_of: now,

  weather: [{
    observed_at: now,
    wind_speed_kmh: 45,
    dust_density_pct: 65,
    visibility_m: 1200,
  }],

  signals: [{
    observed_at: now,
    seismic_index: 40,
    vibration_index: 35,
    extraction_intensity_pct: 50,
  }],

  operations: [{
    operation_id: `OP-${databaseSite.site_id}`,
    active: true,
    personnel_count: 4,
    active_harvester_count: 2,
    extraction_tonnes_per_hour: 120,
  }],

  shield: {
    shield_id: `SH-${databaseSite.site_id}`,
    active: false,
    available: true,
    integrity_pct: 100,
    energy_capacity_kwh: 100,
    remaining_kwh: 80,
    rated_strength: 100,
    power_kw: 12,
    coverage_pct: 100,
  },

  storm_minutes: 60,
  worm_minutes: 60,
};

    await createThreatAssessment(payload);

    const result = await getThreatAssessments(selectedLocation.id);
    setThreatAssessments(result.assessments || []);
  } catch (error) {
    console.error('Failed to create threat assessment:', error);
    setCreateAssessmentError(
      error.message || 'Unable to create assessment.',
    );
  } finally {
    setCreatingAssessment(false);
  }
}

useEffect(() => {
  async function loadMappingData() {
    try {
      setLoading(true);
      setApiError('');

      const [regionsData, sitesData] = await Promise.all([
        getRegions(),
        getExtractionSites(),
      ]);

      setRegions(regionsData);
      setSites(sitesData);

      const initialSite = sitesData.find(
        (site) => site.site_id === SAMPLE_LOCATION.id,
      );

      if (initialSite) {
        const siteDetails = await getExtractionSite(initialSite.site_id);
        setInitialLocation(adaptSiteMetadata(siteDetails, SAMPLE_LOCATION));
      }
    } catch (error) {
      console.error('Failed to load Arrakis mapping data:', error);
      setApiError('Unable to connect to the Arrakis database.');
    } finally {
      setLoading(false);
    }
  }

  loadMappingData();

}, []);

useEffect(() => {
  let active = true;

  async function loadThreatAssessments() {
    if (!selectedLocation.id) return;

    try {
      setThreatLoading(true);
      setThreatError('');
      setThreatAssessments([]);

      const result = await getThreatAssessments(selectedLocation.id);
      if (active) setThreatAssessments(result.assessments || []);
    } catch (error) {
      if (!active) return;
      console.error('Failed to load threat assessments:', error);
      setThreatError('Unable to load threat intelligence.');
    } finally {
      if (active) setThreatLoading(false);
    }
  }

  loadThreatAssessments();

  return () => {
    active = false;
  };
}, [selectedLocation.id]);

useEffect(() => {
  let active = true;

  async function loadThreatMapData() {
    try {
      const result = await getThreatMapDemo(DEMO_SITE_IDS_BY_REGION);

      const updates = result?.map?.siteRiskUpdates;
      const expectedIds = Object.values(DEMO_SITE_IDS_BY_REGION);

      const returnedIds = new Set(
        Array.isArray(updates)
          ? updates.map((update) => update.siteId)
          : [],
      );

      if (
        result?.data_source !== 'fictional_simulation' ||
        expectedIds.some((id) => !returnedIds.has(id)) ||
        result?.map?.unresolvedSiteIds?.length
      ) {
        throw new Error(
          'Threat map response does not resolve its declared map sites',
        );
      }

      if (active) {
        setThreatRiskUpdates(updates);
        setThreatApiState('available');
      }
    } catch (error) {
      console.error(
        'Failed to load threat map assessment; retaining local demo overlays:',
        error,
      );

      if (active) {
        setThreatApiState('unavailable');
      }
    }
  }

  loadThreatMapData();

  return () => {
    active = false;
  };
}, []);

  const toggleFilter = (filterId) => {
    setSelectedFilters((current) => {
      const next = new Set(current);
      if (next.has(filterId)) {
        next.delete(filterId);
      } else {
        next.add(filterId);
      }
      return next;
    });
  };

  // The map is in explicit demo mode. Keep its totals tied to the displayed sites.
  const counts = {
    mapped: demoSites.length,
    potential: demoSites.filter(site => site.resourcePotential >= 80).length,
    active: demoSites.filter(site => site.siteStatus === 'Active').length,
    restricted: demoSites.filter(site => site.siteStatus === 'Restricted' ||
      site.environmentalRiskLevel >= 67).length,
  };
  const dynamicStats = RESOURCE_STATS.map(stat => ({ ...stat, value: String(counts[stat.id]) }));
  const databaseNotice = apiError
    ? 'DATABASE OFFLINE · SIMULATED DATA'
    : loading
      ? 'CONNECTING TO ARRAKIS DATABASE...'
      : `DB · ${regions.length} REGIONS · ${sites.length} SITES · SIMULATED MAP`;
  const threatNotice = threatApiState === 'available'
    ? 'THREAT ENGINE · FICTIONAL SIMULATION'
    : threatApiState === 'loading'
      ? 'THREAT ENGINE CONNECTING...'
      : 'THREAT ENGINE OFFLINE · LOCAL DEMO OVERLAYS';
  const dataNotice = `${databaseNotice} · ${threatNotice}`;

  return (
    <main className="arrakis-scan" aria-label="Arrakis Scan resource mapping">
      <div className="arrakis-scan__frame" aria-hidden="true" />
      <div className="arrakis-scan__content">
        <ArrakisHeader onBack={onBack} />
        <ResourceStats stats={dynamicStats} notice={dataNotice} />

        <div className="arrakis-workspace">
          <div className="arrakis-map-column">
            <MapSection>
              <ArrakisMap
                demoMode
                siteRiskUpdates={threatRiskUpdates}
                activeFilters={selectedFilters}
                selectedId={selectedLocation.id}
                onSelect={(site) => setSelectedSiteId(site.id)}
              />
            </MapSection>
            <div className="arrakis-map-tools">
              <MapFilters
                filters={MAP_FILTERS}
                selectedFilters={selectedFilters}
                onToggle={toggleFilter}
              />
              <MapLegend items={MAP_LEGEND_ITEMS} />
            </div>
          </div>
          <SelectedLocationPanel
            location={selectedLocation}
            onProceed={onProceed}
            threatAssessments={threatAssessments}
            threatLoading={threatLoading}
            threatError={threatError}
            creatingAssessment={creatingAssessment}
            createAssessmentError={createAssessmentError}
            onCreateAssessment={handleCreateThreatAssessment}
          />
        </div>
      </div>
    </main>
  );
}


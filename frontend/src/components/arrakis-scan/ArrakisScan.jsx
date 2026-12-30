import React, { useEffect, useReducer, useRef, useState } from 'react';
import { resolveRegistration, siteAssessments, validSiteList } from './siteAssessments.js';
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

function createForSite(databaseSite) {
  const now = new Date().toISOString();
  return createThreatAssessment({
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
  });
}

const assessmentApi = { history: getThreatAssessments, create: createForSite };

function SitePanel({ registration, location, onProceed }) {
  const { site, message } = registration;
  const requests = useRef(null);
  const [state, update] = useReducer((current, patch) => ({ ...current, ...patch }), {
    loading: Boolean(site),
  });

  useEffect(() => {
    if (!site) return;
    const session = siteAssessments(site, assessmentApi, update);
    requests.current = session;
    session.load();
    return () => session.dispose();
  }, [site]);

  return (
    <SelectedLocationPanel
      location={location}
      onProceed={onProceed}
      registrationMessage={message}
      canCreateAssessment={Boolean(site?.region_id)}
      threatAssessments={state.assessments}
      threatLoading={state.loading}
      threatError={state.error}
      creatingAssessment={state.creating}
      createAssessmentError={state.createError}
      onCreateAssessment={() => requests.current?.create()}
    />
  );
}

export default function ArrakisScan({ onBack, onProceed }) {
  const [selectedFilters, setSelectedFilters] = useState(
    () => new Set(DEFAULT_ACTIVE_FILTERS),
  );

const [regions, setRegions] = useState([]);
const [sites, setSites] = useState();
const [initialLocation, setInitialLocation] = useState(SAMPLE_LOCATION);
const [selectedSiteId, setSelectedSiteId] = useState(null);
const [loading, setLoading] = useState(true);
const [apiError, setApiError] = useState('');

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

const registration = resolveRegistration(sites, selectedLocation.id);

useEffect(() => {
  let active = true;
  async function loadSites() {
    try {
      const data = await getExtractionSites();
      if (!active) return;
      if (!validSiteList(data)) {
        throw new Error('Invalid extraction site list');
      }
      setSites(data);
      const initialSite = data.find(site => site.site_id === SAMPLE_LOCATION.id);
      if (initialSite) {
        const details = await getExtractionSite(initialSite.site_id);
        if (active) setInitialLocation(adaptSiteMetadata(details, SAMPLE_LOCATION));
      }
    } catch {
      if (!active) return;
      setSites(current => current ?? null);
      setApiError('Unable to load extraction site data.');
    }
  }

  Promise.all([
    loadSites(),
    getRegions().then(data => {
      if (active) setRegions(data);
    }).catch(() => {
      if (active) setApiError('Unable to load regions.');
    }),
  ]).finally(() => {
    if (active) setLoading(false);
  });
  return () => { active = false; };
}, []);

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
    ? sites ? 'DATABASE METADATA UNAVAILABLE · SIMULATED MAP' : 'DATABASE OFFLINE · SIMULATED DATA'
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
          <SitePanel
            key={selectedLocation.id}
            registration={registration}
            location={selectedLocation}
            onProceed={onProceed}
          />
        </div>
      </div>
    </main>
  );
}


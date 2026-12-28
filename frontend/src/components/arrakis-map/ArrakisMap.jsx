import { demoSites, demoFleet, demoThreats } from './data/demo.js';
import {
  applySiteRiskUpdates,
  normalizeSites,
  normalizeFleet,
  normalizeThreats,
  riskUpdatesToThreats,
} from './data/adapter.js';
import MapFallback from './MapFallback.jsx';
import { Component, lazy, Suspense, useMemo } from 'react';
import './arrakis-map.css';

const MapCanvas = lazy(() => import('./MapCanvas.jsx'));

class MapBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  render() {
    if (this.state.failed) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

// Probe once per page and immediately release the temporary GPU context.
let supported;
function supportsTerrain() {
  if (supported === undefined) {
    try {
      const context = document.createElement('canvas').getContext('webgl2');
      supported = Boolean(context);
      context?.getExtension('WEBGL_lose_context')?.loseContext();
    } catch {
      supported = false;
    }
  }
  return supported;
}

const noop = () => {};
const EMPTY_UPDATES = [];

export default function ArrakisMap({
  sites, machinery, threats, shields, missions, activeFilters, selectedId,
  onSelect, onReady, demoMode = false, siteRiskUpdates,
}) {
  const demo = demoMode === true;
  const riskUpdates = Array.isArray(siteRiskUpdates) ? siteRiskUpdates : EMPTY_UPDATES;
  const baseLocations = useMemo(() => demo ? demoSites : normalizeSites(sites), [demo, sites]);
  const locations = useMemo(
    () => applySiteRiskUpdates(baseLocations, riskUpdates),
    [baseLocations, riskUpdates],
  );
  const fleet = useMemo(() => demo ? demoFleet : normalizeFleet(locations, machinery, shields, missions),
    [demo, locations, machinery, shields, missions]);
  const events = useMemo(() => {
    if (riskUpdates.length) return normalizeThreats(riskUpdatesToThreats(locations, riskUpdates));
    return demo ? demoThreats : normalizeThreats(threats);
  }, [demo, locations, riskUpdates, threats]);
  const filters = useMemo(() => new Set(activeFilters instanceof Set || Array.isArray(activeFilters)
    ? activeFilters : ['resource-rich']), [activeFilters]);
  const props = {
    sites: locations, fleet, events, activeFilters: filters, demoMode: demo,
    selectedId: locations.some(site => site.id === selectedId) ? selectedId : null,
    onSelect: typeof onSelect === 'function' ? onSelect : noop,
    onReady: typeof onReady === 'function' ? onReady : undefined,
  };
  const fallback = <MapFallback {...props} />;
  return (
    <div className="arrakis-terrain" role="group" aria-label="Sector 01 terrain. Drag to pan, scroll or pinch to zoom.">
      <MapBoundary fallback={fallback}>
        <Suspense fallback={<span role="status">Loading sector terrain…</span>}>
          {supportsTerrain() ? <MapCanvas {...props} fallback={fallback} /> : fallback}
        </Suspense>
      </MapBoundary>
    </div>
  );
}

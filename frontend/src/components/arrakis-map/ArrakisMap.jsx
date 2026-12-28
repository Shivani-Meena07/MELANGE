import { demoSites, demoFleet, demoThreats } from './data/demo.js';
import { normalizeSites, normalizeFleet, normalizeThreats } from './data/adapter.js';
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

export default function ArrakisMap({
  sites, machinery, threats, shields, missions, activeFilters, selectedId,
  onSelect, onReady, demoMode = false,
}) {
  const demo = demoMode === true;
  const locations = useMemo(() => demo ? demoSites : normalizeSites(sites), [demo, sites]);
  const fleet = useMemo(() => demo ? demoFleet : normalizeFleet(locations, machinery, shields, missions),
    [demo, locations, machinery, shields, missions]);
  const events = useMemo(() => demo ? demoThreats : normalizeThreats(threats), [demo, threats]);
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

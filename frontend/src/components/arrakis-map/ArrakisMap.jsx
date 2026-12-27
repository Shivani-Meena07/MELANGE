import MapFallback from './MapFallback.jsx';
import { Component, lazy, Suspense } from 'react';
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

export default function ArrakisMap(props) {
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

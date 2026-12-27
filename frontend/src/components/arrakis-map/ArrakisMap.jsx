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
      return <span role="alert">Terrain unavailable · Reload to retry</span>;
    }
    return this.props.children;
  }
}

export default function ArrakisMap(props) {
  return (
    <div className="arrakis-terrain" role="group" aria-label="Sector 01 terrain. Drag to pan, scroll or pinch to zoom.">
      <MapBoundary>
        <Suspense fallback={<span role="status">Loading sector terrain…</span>}>
          <MapCanvas {...props} />
        </Suspense>
      </MapBoundary>
    </div>
  );
}

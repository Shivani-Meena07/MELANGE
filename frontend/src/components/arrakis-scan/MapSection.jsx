import React, { useState } from 'react';
import { CameraContext } from '../arrakis-map/CameraContext.js';
import ArrakisGlyph from './ArrakisGlyph.jsx';

function MapIntegrationPlaceholder() {
  return (
    <div className="arrakis-map-placeholder" role="status">
      <ArrakisGlyph
        className="arrakis-map-placeholder__glyph"
        name="crosshair"
        size={30}
      />
      <span className="arrakis-map-placeholder__eyebrow">
        Interactive Arrakis Map
      </span>
      <strong>MAP INTEGRATION POINT</strong>
      <span className="arrakis-map-placeholder__note">
        Geospatial layer awaiting integration
      </span>
    </div>
  );
}

export default function MapSection({ children }) {
  const [camera, setCamera] = useState(null);
  return (
    <section className="arrakis-map-panel" aria-label="Arrakis resource map">
      <div className="arrakis-map-panel__header">
        <span>RESOURCE INTELLIGENCE</span>
        <span className="arrakis-map-panel__coordinate">
          ARRAKIS / SECTOR 01
        </span>
      </div>
      <div
        className="arrakis-map-canvas"
        id="arrakis-map-integration"
        data-map-integration="arrakis-terrain"
      >
        <div className="arrakis-map-canvas__grid" aria-hidden="true" />
        <div className="arrakis-map-orientation" aria-hidden="true">
          <span>N</span>
          <ArrakisGlyph name="compass" size={30} />
        </div>
        <div className="arrakis-map-controls" role="group" aria-label="Map camera">
          {[
            ['plus', 'Zoom in', 1.3],
            ['minus', 'Zoom out', 1 / 1.3],
            ['crosshair', 'Reset camera', 0],
          ].map(([icon, label, factor]) => (
            <button
              key={icon}
              type="button"
              aria-label={label}
              disabled={!camera}
              onClick={() => camera.adjust(factor)}
            >
              <ArrakisGlyph name={icon} size={icon === 'crosshair' ? 16 : 17} />
            </button>
          ))}
        </div>
        <CameraContext.Provider value={setCamera}>
          {children || <MapIntegrationPlaceholder />}
        </CameraContext.Provider>
        <div className="arrakis-map-scale" aria-hidden="true">
          <span />
        </div>
      </div>
    </section>
  );
}

import React from 'react';
import ArrakisGlyph from './ArrakisGlyph.jsx';

function DataRow({ label, children, className = '' }) {
  return (
    <div className={`arrakis-location-row ${className}`}>
      <dt>{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export default function SelectedLocationPanel({ location, onProceed }) {
  return (
    <aside className="arrakis-location-panel" aria-labelledby="location-title">
      <div className="arrakis-location-panel__image" aria-hidden="true">
        <img src="/images/arrakis-background.png" alt="" />
        <span>FIELD VISUAL / DEMO</span>
      </div>

      <div className="arrakis-location-panel__identity">
        <ArrakisGlyph
          className="arrakis-location-panel__crystal"
          name="spice"
          size={34}
        />
        <div>
          <h2 id="location-title">{location.id}</h2>
          <p>{location.type}</p>
        </div>
      </div>

      <dl className="arrakis-location-data">
        <DataRow label="Resource Potential">
          <span className="arrakis-data-meter">
            <span
              className="arrakis-data-meter__track"
              role="progressbar"
              aria-label="Resource potential"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={location.resourcePotential}
            >
              <span
                className="arrakis-data-meter__fill"
                style={{ width: `${location.resourcePotential}%` }}
              />
            </span>
            <strong>{location.resourcePotential}%</strong>
          </span>
        </DataRow>
        <DataRow label="Estimated Availability">
          <strong>{location.estimatedAvailability}</strong>
        </DataRow>
        <DataRow label="Environmental Risk">
          <span className="arrakis-data-meter">
            <span
              className="arrakis-data-meter__track arrakis-data-meter__track--risk"
              role="progressbar"
              aria-label="Environmental risk level"
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={location.environmentalRiskLevel}
            >
              <span
                className="arrakis-data-meter__fill arrakis-data-meter__fill--risk"
                style={{ width: `${location.environmentalRiskLevel}%` }}
              />
            </span>
            <strong>{location.environmentalRisk}</strong>
          </span>
        </DataRow>
        <DataRow label="Site Status">
          <strong className="arrakis-site-status">
            <span aria-hidden="true" />
            {location.siteStatus}
          </strong>
        </DataRow>
      </dl>

      <p className="arrakis-location-caution">{location.caution}</p>

      <button
        className="arrakis-proceed-button"
        type="button"
        onClick={onProceed}
      >
        <ArrakisGlyph name="proceed" size={17} />
        Proceed to Extraction Planning
      </button>
    </aside>
  );
}

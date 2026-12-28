import React from 'react';
import { THREAT_ZONES } from '../../data/sandstormProtocolDemo.js';
import { ProtocolBadge, ProtocolPanel, ProgressTrack } from './SandstormComponents.jsx';

export default function ThreatZonePanel({ zones = THREAT_ZONES }) {
  return (
    <ProtocolPanel
      className="sandstorm-threat-zones"
      eyebrow="REGIONAL THREAT OVERVIEW"
      title="Threat Zones"
      action={<span className="sandstorm-panel-code">ZONE WATCH · {String(zones.length).padStart(2, '0')}</span>}
    >
      <div className="sandstorm-zone-list">
        {zones.map((zone) => (
          <article className="sandstorm-zone-row" key={zone.regionId || zone.region}>
            <div className="sandstorm-zone-row__title">
              <strong>{zone.region}</strong>
              <ProtocolBadge value={zone.severity} />
            </div>
            <ProgressTrack value={zone.risk} label={`${zone.region} modeled threat index`} />
            <small>Threat index {zone.risk}% <span>·</span> Arrival {zone.arrival}</small>
          </article>
        ))}
      </div>
    </ProtocolPanel>
  );
}

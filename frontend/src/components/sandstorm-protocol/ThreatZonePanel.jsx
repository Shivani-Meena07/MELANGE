import React from 'react';
import { THREAT_ZONES } from '../../data/sandstormProtocolDemo.js';
import { ProtocolBadge, ProtocolPanel, ProgressTrack } from './SandstormComponents.jsx';

export default function ThreatZonePanel() {
  return (
    <ProtocolPanel
      className="sandstorm-threat-zones"
      eyebrow="REGIONAL THREAT OVERVIEW"
      title="Threat Zones"
      action={<span className="sandstorm-panel-code">ZONE WATCH · 05</span>}
    >
      <div className="sandstorm-map-placeholder" aria-label="Threat-zone map integration placeholder">
        <span className="sandstorm-placeholder-mark" aria-hidden="true">＋</span>
        <strong>REGIONAL THREAT OVERLAY</strong>
        <span>Interactive geographic layer reserved for map integration</span>
      </div>
      <div className="sandstorm-zone-list">
        {THREAT_ZONES.map((zone) => (
          <article className="sandstorm-zone-row" key={zone.region}>
            <div className="sandstorm-zone-row__title">
              <strong>{zone.region}</strong>
              <ProtocolBadge value={zone.severity} />
            </div>
            <ProgressTrack value={zone.risk} label={`${zone.region} simulated threat index`} />
            <small>Threat index {zone.risk}% <span>·</span> Arrival {zone.arrival}</small>
          </article>
        ))}
      </div>
    </ProtocolPanel>
  );
}

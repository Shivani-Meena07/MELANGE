import React from 'react';
import {
  FORECAST_STATS,
  FORECAST_TIMELINE,
} from '../../data/sandstormProtocolDemo.js';
import { ActionButton } from '../spice-operations/SpiceUi.jsx';
import { AtmosphericChart } from './SandstormCharts.jsx';
import {
  ProtocolBadge,
  ProtocolHeading,
  ProtocolPanel,
  ProtocolStats,
} from './SandstormComponents.jsx';
import ThreatZonePanel from './ThreatZonePanel.jsx';

const QUICK_CONTROLS = [
  { id: 'shields', label: 'Activate Shields', icon: 'operations' },
  { id: 'secure', label: 'Secure Operations', icon: 'machinery' },
  { id: 'teams', label: 'Alert Teams', icon: 'personnel' },
];

export default function ForecastSection({ controls, onControl, onNavigate }) {
  return (
    <section className="spice-section-page sandstorm-section sandstorm-forecast">
      <ProtocolHeading
        eyebrow="SANDSTORM PROTOCOL / FORECAST"
        title="Environmental Conditions"
        description="Current readings and the modeled storm path across operating regions."
      />
      <ProtocolStats items={FORECAST_STATS.slice(0, 4)} />

      <div className="sandstorm-forecast-grid sandstorm-forecast-grid--primary">
        <ProtocolPanel
          className="sandstorm-forecast-chart"
          eyebrow="FOUR-HOUR PROJECTION / SIMULATED"
          title="Wind, Dust & Visibility"
          action={<span className="sandstorm-panel-code">NOW → +4H</span>}
        >
          <AtmosphericChart data={FORECAST_TIMELINE} />
          <p className="sandstorm-chart-footnote">Peak wind and lowest visibility are modeled near +3 hours.</p>
        </ProtocolPanel>
        <ThreatZonePanel />
      </div>

      <div className="sandstorm-priority-grid">
        <ProtocolPanel
          className="sandstorm-recommendation"
          eyebrow="PRIORITY ACTION / NORTHERN DUNES"
          title="Suspend exposed operations."
        >
          <p className="sandstorm-recommendation__reason">
            Forecasted visibility loss and high surface winds place field teams and equipment at risk.
          </p>
          <div className="sandstorm-recommendation__facts">
            <span><small>THREAT</small><ProtocolBadge value="Critical" /></span>
            <span><small>EXPECTED IMPACT</small><strong>Visibility &lt; 150 m</strong></span>
            <span><small>AFFECTED OPERATIONS</small><strong>3 field operations</strong></span>
          </div>
          <ActionButton variant="primary" icon="arrow" onClick={() => onNavigate('response')}>
            Review Response Plan
          </ActionButton>
        </ProtocolPanel>

        <ProtocolPanel
          className="sandstorm-quick-controls"
          eyebrow="LOCAL DEMONSTRATION CONTROLS"
          title="Readiness Actions"
          action={<span className="sandstorm-panel-code">NO LIVE SYSTEMS CONNECTED</span>}
        >
          <div className="sandstorm-control-grid">
            {QUICK_CONTROLS.map((control) => (
              <ActionButton
                key={control.id}
                icon={control.icon}
                variant={controls[control.id] ? 'primary' : 'secondary'}
                aria-pressed={Boolean(controls[control.id])}
                onClick={() => onControl(control.id, control.label)}
              >
                {controls[control.id] ? `${control.label} · ACTIVE` : control.label}
              </ActionButton>
            ))}
          </div>
          <p className="sandstorm-control-note">Actions update this local demonstration only.</p>
        </ProtocolPanel>
      </div>
    </section>
  );
}

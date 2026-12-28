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

export default function ForecastSection({ threatDashboard, controls, onControl, onNavigate }) {
  const forecastStats = threatDashboard?.forecastStats || FORECAST_STATS.slice(0, 4);
  const forecastTimeline = threatDashboard?.forecastTimeline || FORECAST_TIMELINE;
  const threatZones = threatDashboard?.threatZones || undefined;
  const priorityAction = threatDashboard?.priorityAction;

  return (
    <section className="spice-section-page sandstorm-section sandstorm-forecast">
      <ProtocolHeading
        eyebrow="SANDSTORM PROTOCOL / FORECAST"
        title="Environmental Conditions"
        description="Current readings and the modeled storm path across operating regions."
      />
      <ProtocolStats items={forecastStats} />

      <div className="sandstorm-forecast-grid sandstorm-forecast-grid--primary">
        <ProtocolPanel
          className="sandstorm-forecast-chart"
          eyebrow="FOUR-HOUR PROJECTION / SIMULATED"
          title="Wind, Dust & Visibility"
          action={<span className="sandstorm-panel-code">NOW → +4H</span>}
        >
          <AtmosphericChart
            data={forecastTimeline}
            windMaxKmh={threatDashboard?.windMaxKmh}
          />
          <p className="sandstorm-chart-footnote">
            {threatDashboard
              ? `Model projection based on the ${threatDashboard.displayTime} assessment.`
              : 'Peak wind and lowest visibility are modeled near +3 hours.'}
          </p>
        </ProtocolPanel>
        <ThreatZonePanel zones={threatZones} />
      </div>

      <div className="sandstorm-priority-grid">
        <ProtocolPanel
          className="sandstorm-recommendation"
          eyebrow={`PRIORITY ACTION / ${(priorityAction?.region || 'NORTHERN DUNES').toUpperCase()}`}
          title={priorityAction?.title || 'Suspend exposed operations.'}
        >
          <p className="sandstorm-recommendation__reason">
            {priorityAction?.explanation ||
              'Forecasted visibility loss and high surface winds place field teams and equipment at risk.'}
          </p>
          <div className="sandstorm-recommendation__facts">
            <span>
              <small>THREAT</small>
              <ProtocolBadge value={priorityAction?.severity || 'Critical'} />
            </span>
            <span>
              <small>AVAILABLE WINDOW</small>
              <strong>
                {priorityAction
                  ? priorityAction.availableMinutes == null
                    ? 'Unknown'
                    : `${priorityAction.availableMinutes} min`
                  : 'Visibility < 150 m'}
              </strong>
            </span>
            <span>
              <small>AFFECTED OPERATIONS</small>
              <strong>
                {priorityAction
                  ? `${priorityAction.affectedOperations.length} operation${priorityAction.affectedOperations.length === 1 ? '' : 's'}`
                  : '3 field operations'}
              </strong>
            </span>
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

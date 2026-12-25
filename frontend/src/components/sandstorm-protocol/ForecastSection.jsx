import React from 'react';
import {
  FORECAST_STATS,
  FORECAST_TIMELINE,
} from '../../data/sandstormProtocolDemo.js';
import {
  ActionButton,
} from '../spice-operations/SpiceUi.jsx';
import { AtmosphericChart, HistoryChart } from './SandstormCharts.jsx';
import {
  ProtocolBadge,
  ProtocolHeading,
  ProtocolPanel,
  ProtocolStats,
  ProgressTrack,
} from './SandstormComponents.jsx';
import ThreatZonePanel from './ThreatZonePanel.jsx';

const REGION_IMPACT = [
  { label: 'Northern Dunes', value: 78 },
  { label: 'Eastern Basin', value: 62 },
  { label: 'Southern Ridge', value: 45 },
];

const QUICK_CONTROLS = [
  { id: 'shields', label: 'Activate Shields', icon: 'operations' },
  { id: 'secure', label: 'Secure Operations', icon: 'machinery' },
  { id: 'teams', label: 'Alert Teams', icon: 'personnel' },
];

function StormFrontVisual() {
  return (
    <ProtocolPanel className="sandstorm-storm-visual">
      <div className="sandstorm-storm-art" aria-hidden="true">
        <svg viewBox="0 0 720 280" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="sandstorm-sky" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0" stopColor="#1a100b" />
              <stop offset=".54" stopColor="#67401f" />
              <stop offset="1" stopColor="#b16b35" />
            </linearGradient>
            <linearGradient id="sandstorm-dune" x1="0" x2="1">
              <stop offset="0" stopColor="#392417" />
              <stop offset=".53" stopColor="#9a5d31" />
              <stop offset="1" stopColor="#27170e" />
            </linearGradient>
            <radialGradient id="sandstorm-front">
              <stop offset="0" stopColor="#f0c17c" stopOpacity=".36" />
              <stop offset="1" stopColor="#d18b45" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="720" height="280" fill="url(#sandstorm-sky)" />
          <ellipse cx="490" cy="85" rx="270" ry="138" fill="url(#sandstorm-front)" />
          <path d="M0 174c95-55 174-38 270-6s177 49 270 10 126-44 180-32v134H0Z" fill="#402719" opacity=".78" />
          <path d="M0 224c128-47 228-7 334 9s199-33 386-65v112H0Z" fill="url(#sandstorm-dune)" />
          <path d="M0 251c120-32 223-16 336 4s215-16 384-38v63H0Z" fill="#21150d" opacity=".9" />
          {[0, 1, 2, 3, 4, 5].map((line) => (
            <path
              d={`M${-30 + line * 26} ${74 + line * 18} C 160 ${58 + line * 17}, 356 ${132 + line * 8}, 750 ${80 + line * 14}`}
              fill="none"
              stroke="#e6b36e"
              strokeOpacity={0.12 + line * 0.012}
              strokeWidth={line % 2 ? 1 : 2}
              key={line}
            />
          ))}
        </svg>
        <div className="sandstorm-storm-art__shade" />
      </div>
      <div className="sandstorm-storm-visual__top">
        <span className="spice-eyebrow">STORM FRONT / LIVE SIMULATION</span>
        <ProtocolBadge value="High" />
      </div>
      <div className="sandstorm-storm-visual__copy">
        <span>NORTHERN DUNES · FRONT APPROACH</span>
        <strong>ARRIVAL IN 2H 15M</strong>
        <small>Modeled conditions for demonstration only</small>
      </div>
      <div className="sandstorm-storm-visual__intensity">
        <div><span>STORM INTENSITY</span><strong>74%</strong></div>
        <ProgressTrack value={74} label="Simulated storm intensity" />
      </div>
    </ProtocolPanel>
  );
}

function ForecastTimeline() {
  return (
    <div className="sandstorm-timeline">
      {FORECAST_TIMELINE.map((point) => (
        <article className="sandstorm-timeline__item" key={point.label}>
          <span>{point.label}</span>
          <strong>{point.wind}<small> km/h</small></strong>
          <div className="sandstorm-timeline__track">
            <i style={{ height: `${point.dust}%` }} />
          </div>
          <small>Dust {point.dust}%</small>
          <small>Vis. {point.visibility}%</small>
        </article>
      ))}
    </div>
  );
}

export default function ForecastSection({ controls, onControl, onNavigate }) {
  return (
    <div className="spice-section-page sandstorm-section">
      <ProtocolHeading
        eyebrow="SANDSTORM PROTOCOL / FORECAST"
        title="Environmental Threat Monitor"
        description="Regional storm intelligence and operational readiness across Arrakis."
      />
      <ProtocolStats items={FORECAST_STATS} />

      <div className="sandstorm-forecast-grid">
        <StormFrontVisual />
        <ThreatZonePanel />
      </div>

      <div className="sandstorm-forecast-grid sandstorm-forecast-grid--lower">
        <ProtocolPanel
          className="sandstorm-timeline-panel"
          eyebrow="ENVIRONMENTAL PROJECTION"
          title="Storm Development"
          action={<span className="sandstorm-panel-code">NEXT 4 HOURS</span>}
        >
          <ForecastTimeline />
          <div className="sandstorm-forecast-status">
            <ProtocolBadge value="High" />
            <span>Peak wind and lowest visibility expected near +3H.</span>
          </div>
        </ProtocolPanel>
        <ProtocolPanel
          className="sandstorm-recommendation"
          eyebrow="RECOMMENDED ACTION"
          title="Suspend operations in Northern Dunes Region."
        >
          <p className="sandstorm-recommendation__reason">
            Forecasted visibility loss and high surface winds place exposed teams and equipment at risk.
          </p>
          <div className="sandstorm-recommendation__facts">
            <span><small>THREAT</small><ProtocolBadge value="Critical" /></span>
            <span><small>EXPECTED IMPACT</small><strong>Visibility &lt; 150 m</strong></span>
            <span><small>AFFECTED OPERATIONS</small><strong>3 field operations</strong></span>
          </div>
          <ActionButton variant="primary" icon="arrow" onClick={() => onNavigate('response')}>
            View Response Plan
          </ActionButton>
        </ProtocolPanel>
      </div>

      <div className="sandstorm-forecast-grid sandstorm-forecast-grid--charts">
        <ProtocolPanel
          eyebrow="ATMOSPHERIC CONDITIONS / SIMULATION"
          title="Wind, Dust & Visibility"
          action={<span className="sandstorm-panel-code">NOW → +4H</span>}
        >
          <AtmosphericChart data={FORECAST_TIMELINE} />
        </ProtocolPanel>
        <ProtocolPanel
          eyebrow="REGIONAL EXPOSURE / SIMULATION"
          title="Region Impact"
          action={<span className="sandstorm-panel-code">RISK INDEX</span>}
        >
          <HistoryChart
            type="regions"
            data={REGION_IMPACT}
            label="Simulated storm impact by region"
          />
        </ProtocolPanel>
      </div>

      <ProtocolPanel
        className="sandstorm-quick-controls"
        eyebrow="LOCAL DEMONSTRATION CONTROLS"
        title="Quick Protocol Controls"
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
        <p className="sandstorm-control-note">Changes update this local interface only; no equipment or external alert system is controlled.</p>
      </ProtocolPanel>
    </div>
  );
}

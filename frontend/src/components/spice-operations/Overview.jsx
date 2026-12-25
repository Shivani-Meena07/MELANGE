import React from 'react';
import {
  MACHINERY_UTILIZATION,
  OVERVIEW_STATS,
  RESOURCE_DISTRIBUTION,
  WEEKLY_EXTRACTION,
} from '../../data/spiceOperationsDemo.js';
import SpiceIcon from './SpiceIcon.jsx';
import { BarChart, DonutChart, TrendChart } from './SpiceCharts.jsx';
import {
  ActionButton,
  DemoBadge,
  Panel,
  SectionHeading,
  StatGrid,
} from './SpiceUi.jsx';

const PLANNING_TOOLS = [
  { id: 'select-site', label: 'Select Site', icon: 'sites', action: 'sites' },
  { id: 'schedule-ops', label: 'Schedule Ops', icon: 'schedule', action: 'schedule' },
  { id: 'allocate-resources', label: 'Allocate Resources', icon: 'resources', action: 'resources' },
  { id: 'optimize-plan', label: 'Optimize Plan', icon: 'optimize', action: 'optimize' },
];

function OperationsScene() {
  return (
    <Panel className="spice-operations-scene">
      <img src="/images/arrakis-background.png" alt="" />
      <div className="spice-operations-scene__shade" />
      <div className="spice-operations-scene__coordinates">
        <span>ARRAKIS / NORTHERN DUNES</span>
        <span>FIELD VISUAL · SIMULATION</span>
      </div>
      <div className="spice-operations-scene__copy">
        <span className="spice-eyebrow">EXTRACTION COMMAND / LIVE SIMULATION</span>
        <h3>EXTRACTION OPERATIONS</h3>
        <p>PLAN. COORDINATE. OPTIMIZE.</p>
      </div>
      <div className="spice-efficiency">
        <div>
          <span>OPERATIONS EFFICIENCY</span>
          <strong>87%</strong>
        </div>
        <span className="spice-efficiency__track">
          <span />
        </span>
      </div>
    </Panel>
  );
}

function OperationalStatus({ onViewPlan }) {
  return (
    <Panel
      className="spice-operations-status"
      eyebrow="COMMAND STATUS"
      title="All Systems Nominal"
      action={<span className="spice-status-light" aria-label="Nominal" />}
    >
      <div className="spice-status-list">
        <div>
          <span>Active Extraction Sites</span>
          <strong>6<span> / 18</span></strong>
        </div>
        <div>
          <span>Estimated Resource Output</span>
          <strong>72%</strong>
        </div>
        <div>
          <span>Next Scheduled Operation</span>
          <strong>2h 30m</strong>
        </div>
      </div>
      <p className="spice-operation-notice">
        <SpiceIcon name="warning" size={16} />
        Optimal extraction window for Northern Dunes Region.
      </p>
      <ActionButton icon="arrow" variant="secondary" onClick={onViewPlan}>
        View Extraction Plan
      </ActionButton>
    </Panel>
  );
}

function PlanningTools({ onAction }) {
  return (
    <Panel className="spice-planning-tools" eyebrow="FIELD CONTROL" title="Planning Tools">
      <div className="spice-planning-tools__grid">
        {PLANNING_TOOLS.map((tool) => (
          <button
            className="spice-tool-tile"
            key={tool.id}
            type="button"
            onClick={() => onAction(tool.action)}
          >
            <SpiceIcon name={tool.icon} size={19} />
            <span>{tool.label}</span>
            <SpiceIcon className="spice-tool-tile__arrow" name="arrow" size={14} />
          </button>
        ))}
      </div>
    </Panel>
  );
}

export default function Overview({
  onNavigate,
  onSchedule,
  onOptimize,
}) {
  return (
    <div className="spice-section-page spice-overview">
      <SectionHeading
        eyebrow="SPICE OPERATIONS / OVERVIEW"
        title="Extraction Command"
        description="A unified view of field activity, resources, and operational readiness."
        actions={<DemoBadge />}
      />
      <StatGrid items={OVERVIEW_STATS} />

      <div className="spice-overview__hero-grid">
        <OperationsScene />
        <OperationalStatus onViewPlan={() => onNavigate('sites')} />
      </div>

      <div className="spice-overview__lower-grid">
        <PlanningTools
          onAction={(action) => {
            if (action === 'sites' || action === 'resources') {
              onNavigate(action);
            } else if (action === 'schedule') {
              onSchedule();
            } else {
              onOptimize();
            }
          }}
        />
        <Panel
          className="spice-overview__distribution"
          eyebrow="RESOURCE INTELLIGENCE"
          title="Resource Distribution"
        >
          <DonutChart
            data={RESOURCE_DISTRIBUTION}
            value={72}
            centerLabel="EXTRACTED"
            label="Simulated spice resource distribution: 72 percent extracted, 18 percent available, 10 percent reserved"
          />
        </Panel>
        <Panel
          className="spice-overview__trend"
          eyebrow="WEEKLY OUTPUT / SIMULATION"
          title="Spice Extraction Trend"
          action={<span className="spice-chart-unit">M TONS / DAY</span>}
        >
          <TrendChart
            data={WEEKLY_EXTRACTION}
            label="Simulated spice extraction trend from Monday to Sunday"
          />
        </Panel>
      </div>
    </div>
  );
}

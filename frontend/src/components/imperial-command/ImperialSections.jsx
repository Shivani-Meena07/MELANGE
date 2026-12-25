import React, { useMemo, useState } from 'react';
import {
  COMMAND_PERSONNEL,
  COMMAND_REPORTS,
  ENVIRONMENTAL_REGIONS,
  IMPERIAL_ALERTS,
  IMPERIAL_STATS,
  OPERATIONS_CONFIG,
  OPERATION_RECORDS,
  PERSONNEL_CONFIG,
  REPORT_CATEGORIES,
  SPICE_DISTRIBUTION,
  SPICE_TREND,
  WATER_TREND,
} from '../../data/imperialCommandDemo.js';
import { BarChart, DonutChart, HorizontalBarChart, TrendChart } from '../spice-operations/SpiceCharts.jsx';
import { DataTable, DetailList, FilterSelect, SearchField } from '../spice-operations/SpiceTable.jsx';
import {
  ActionButton,
  ModulePage,
  Panel,
  QuickLinks,
  RecordsSection,
  StatusPill,
  exportCsv,
} from '../module-shared/ModuleSupport.jsx';
import SpiceIcon from '../spice-operations/SpiceIcon.jsx';

const ROUTES = {
  mapping: 'resource-mapping',
  extraction: 'extraction-planning',
  environment: 'environmental-threats',
  machinery: 'machinery-allocation',
  archives: 'maintenance-history',
  command: 'command-centre',
};

function OperationsScene() {
  return (
    <Panel className="imperial-operations-scene">
      <img src="/images/arrakis-background.png" alt="" />
      <div className="imperial-operations-scene__shade" />
      <div className="imperial-operations-scene__coordinates">
        <span>ARRAKIS / NORTHERN DUNES</span>
        <span>FIELD VISUAL · SIMULATED OPERATIONS</span>
      </div>
      <svg className="imperial-harvester-art" viewBox="0 0 520 190" role="img" aria-label="Illustrated spice harvester silhouette on the Arrakis dunes">
        <path className="imperial-harvester-art__dune" d="M0 150c70-23 110-10 168-28 52-16 77-3 130-18 74-22 130 5 222-24v110H0Z" />
        <path className="imperial-harvester-art__body" d="M172 111h151l29 23H156l16-23Zm46-30h82l26 30H203l15-30Zm-53 53h218v13H165z" />
        <path className="imperial-harvester-art__glass" d="m226 87 25-1 16 23h-52l11-22Z" />
        <path className="imperial-harvester-art__wheel" d="M196 132a17 17 0 1 0 34 0m83 0a17 17 0 1 0 34 0" />
        <path className="imperial-harvester-art__arm" d="m346 108 45-17 28 8m-72 10 48-15" />
        <path className="imperial-harvester-art__fine" d="M0 168c85-8 125 11 212 1 73-8 147-17 308-5M70 143l47-5m286 5 54-10" />
      </svg>
      <div className="imperial-scene-copy">
        <span>COMMAND CENTRE / LIVE SIMULATION</span>
        <h3>EXTRACTION OPERATIONS</h3>
        <p>COORDINATED FIELD ACTIVITY · NORTHERN DUNES</p>
      </div>
      <div className="imperial-efficiency">
        <div><span>OPERATIONAL EFFICIENCY</span><strong>87%</strong></div>
        <span className="imperial-efficiency__track"><span /></span>
      </div>
    </Panel>
  );
}

function OverviewStatus({ onNavigate }) {
  const modules = [
    { label: 'Resource Mapping', status: 'Online', route: ROUTES.mapping, icon: 'sites' },
    { label: 'Extraction Planning', status: 'Online', route: ROUTES.extraction, icon: 'operations' },
    { label: 'Environmental Monitoring', status: 'Warning', route: ROUTES.environment, icon: 'pulse' },
    { label: 'Machinery Management', status: 'Online', route: ROUTES.machinery, icon: 'machinery' },
    { label: 'Maintenance Records', status: 'Online', route: ROUTES.archives, icon: 'reports' },
  ];
  return (
    <Panel eyebrow="LIVE SYSTEM STATUS" title="Operational Network">
      <div className="imperial-system-status">
        {modules.map((item) => (
          <button type="button" key={item.label} onClick={() => onNavigate(item.route)}>
            <SpiceIcon name={item.icon} size={16} />
            <span>{item.label}</span>
            <StatusPill value={item.status} />
          </button>
        ))}
      </div>
    </Panel>
  );
}

function CriticalAlerts() {
  return (
    <Panel eyebrow="PRIORITY QUEUE" title="Critical Alerts">
      <ul className="imperial-alert-list">
        {IMPERIAL_ALERTS.map((alert) => (
          <li key={alert.id}>
            <SpiceIcon name="warning" size={16} />
            <div><strong>{alert.title}</strong><span>{alert.region} · {alert.id}</span></div>
            <StatusPill value={alert.severity} />
          </li>
        ))}
      </ul>
    </Panel>
  );
}

export function CommandOverview({ onRouteNavigate }) {
  return (
    <ModulePage
      eyebrow="IMPERIAL COMMAND / OVERVIEW"
      title="Command Overview"
      description="A consolidated operational picture for extraction, resources, personnel, and environmental conditions."
      stats={IMPERIAL_STATS}
    >
      <div className="imperial-overview__primary">
        <OperationsScene />
        <Panel eyebrow="CURRENT PRODUCTION" title="Field Readiness">
          <div className="imperial-readiness">
            <div><span>Active extraction sites</span><strong>6 <small>/ 18 registered</small></strong></div>
            <div><span>Spice production</span><strong>5.9M <small>tons / day</small></strong></div>
            <div><span>Pending operational tasks</span><strong>07</strong></div>
            <div><span>Command efficiency</span><strong>87%</strong></div>
          </div>
        </Panel>
      </div>
      <div className="imperial-overview__secondary">
        <OverviewStatus onNavigate={onRouteNavigate} />
        <CriticalAlerts />
        <QuickLinks
          title="Quick Actions"
          links={[
            { label: 'View Resource Map', route: ROUTES.mapping, icon: 'sites' },
            { label: 'Open Extraction Planning', route: ROUTES.extraction, icon: 'operations' },
            { label: 'View Environmental Threats', route: ROUTES.environment, icon: 'warning' },
            { label: 'Manage Machinery', route: ROUTES.machinery, icon: 'machinery' },
            { label: 'View Incident History', route: ROUTES.archives, icon: 'reports' },
          ]}
          onNavigate={onRouteNavigate}
        />
      </div>
    </ModulePage>
  );
}

export function OperationsMonitor({ records }) {
  return (
    <RecordsSection
      title="Operations Monitor"
      eyebrow="IMPERIAL COMMAND / FIELD REGISTER"
      description="Monitor extraction-site readiness, production, assigned machinery, and environmental exposure."
      records={records}
      config={OPERATIONS_CONFIG}
      note="18 registered sites · production and risk values are simulated."
    />
  );
}

const RESOURCE_STATS = [
  { label: 'Total Spice Reserves', value: '8.2M tons', icon: 'resources' },
  { label: 'Extracted Spice', value: '5.9M tons', icon: 'operations' },
  { label: 'Available Spice', value: '1.5M tons', icon: 'resources' },
  { label: 'Reserved Spice', value: '0.8M tons', icon: 'schedule' },
  { label: 'Total Water Reserves', value: '12.4K L', icon: 'water' },
  { label: 'Current Water Consumption', value: '1.84K L/day', icon: 'pulse' },
  { label: 'Estimated Water Remaining', value: '6.7 days', icon: 'clock' },
  { label: 'Allocated to Active Operations', value: '7.72K L', icon: 'sites' },
];

export function ResourceIntelligence() {
  return (
    <ModulePage
      eyebrow="IMPERIAL COMMAND / RESOURCE INTELLIGENCE"
      title="Consolidated Resource Picture"
      description="Spice reserves and water capacity across active Arrakis operations."
      stats={RESOURCE_STATS}
    >
      <div className="imperial-resource-grid">
        <Panel eyebrow="SPICE RESERVES / SIMULATION" title="Spice Distribution">
          <DonutChart data={SPICE_DISTRIBUTION} value={72} centerLabel="EXTRACTED" label="Simulated total spice reserve distribution" />
          <p className="spice-table-note">Total estimated reserve: 8.2 million tons.</p>
        </Panel>
        <Panel eyebrow="OUTPUT / MONTHLY" title="Extraction Performance">
          <TrendChart data={SPICE_TREND} label="Simulated monthly spice extraction performance" />
        </Panel>
        <Panel eyebrow="WATER RESERVES / LITRES" title="Water Allocation">
          <dl className="imperial-resource-facts">
            <div><dt>Total reserves</dt><dd>12,400 L</dd></div>
            <div><dt>Available</dt><dd>4,680 L</dd></div>
            <div><dt>Reserved for operations</dt><dd>7,720 L</dd></div>
            <div><dt>Daily consumption</dt><dd>1,840 L</dd></div>
            <div><dt>Remaining at current use</dt><dd>6.7 days</dd></div>
          </dl>
        </Panel>
        <Panel eyebrow="WATER USAGE / MONTHLY" title="Consumption Trend">
          <TrendChart data={WATER_TREND} label="Simulated monthly water consumption across active operations" />
        </Panel>
      </div>
    </ModulePage>
  );
}

export function EnvironmentalStatus({ onOpenProtocol }) {
  return (
    <ModulePage
      eyebrow="IMPERIAL COMMAND / ENVIRONMENTAL MONITORING"
      title="Environmental Status"
      description="Consolidated demo telemetry and regional exposure overview. Forecasting is handled by Sandstorm Protocol."
      actions={<ActionButton icon="pulse" variant="primary" onClick={onOpenProtocol}>Open Sandstorm Protocol</ActionButton>}
    >
      <div className="imperial-environment-grid">
        <Panel eyebrow="NORTHERN DUNES / CURRENT CONDITIONS" title="Storm Conditions">
          <div className="imperial-condition-grid">
            <div><span>Wind Speed</span><strong>42 <small>km/h</small></strong></div>
            <div><span>Dust Density</span><strong>68<small>%</small></strong></div>
            <div><span>Visibility</span><strong>420 <small>m</small></strong></div>
            <div><span>Regional Risk</span><StatusPill value="High" /></div>
          </div>
          <p className="imperial-warning-note"><SpiceIcon name="warning" size={16} />Northern Dunes operations require elevated monitoring.</p>
        </Panel>
        <Panel eyebrow="REGIONAL EXPOSURE / SIMULATED" title="Threatened Extraction Regions">
          <HorizontalBarChart data={ENVIRONMENTAL_REGIONS} label="Simulated environmental risk by extraction region" />
        </Panel>
        <Panel eyebrow="ACTIVE ENVIRONMENTAL ALERTS" title="Priority Conditions">
          <ul className="imperial-alert-list">
            {IMPERIAL_ALERTS.filter((alert) => alert.id !== 'CMD-03').map((alert) => (
              <li key={alert.id}><SpiceIcon name="warning" size={15} /><div><strong>{alert.title}</strong><span>{alert.region}</span></div><StatusPill value={alert.severity} /></li>
            ))}
          </ul>
        </Panel>
        <Panel eyebrow="INTEGRATION BOUNDARY" title="Prediction & Response">
          <p className="module-copy">Live weather sensors and prediction services are not connected. Open the existing SANDSTORM PROTOCOL interface for simulated forecast, alert, response, and safety workflows.</p>
          <ActionButton icon="arrow" variant="secondary" onClick={onOpenProtocol}>Review Threat Response</ActionButton>
        </Panel>
      </div>
    </ModulePage>
  );
}

export function PersonnelSecurity() {
  const stats = [
    { label: 'Total Personnel', value: '148', icon: 'personnel' },
    { label: 'On Duty', value: '96', icon: 'operations', tone: 'green' },
    { label: 'Unavailable', value: '12', icon: 'warning', tone: 'red' },
    { label: 'In High-Risk Regions', value: '18', icon: 'pulse', tone: 'red' },
  ];
  return (
    <RecordsSection
      title="Personnel & Security"
      eyebrow="IMPERIAL COMMAND / PERSONNEL INTELLIGENCE"
      description="Review a simulated field directory, current duty status, and regional safety exposure."
      records={COMMAND_PERSONNEL}
      config={PERSONNEL_CONFIG}
      stats={stats}
      note="Showing a fictional directory sample. Security status: ELEVATED MONITORING."
    />
  );
}

const REPORT_FIELDS = [
  { key: 'id', label: 'Report ID' },
  { key: 'name', label: 'Report Name' },
  { key: 'category', label: 'Category' },
  { key: 'date', label: 'Generated Date' },
  { key: 'status', label: 'Status' },
];

export function SystemReports({ reports, onGenerate }) {
  const [draft, setDraft] = useState({ category: '', from: '', to: '' });
  const [applied, setApplied] = useState({ category: '', from: '', to: '' });
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(reports[0]?.id || '');
  const filtered = useMemo(() => reports.filter((report) => {
    const day = report.date.slice(0, 10);
    const query = search.trim().toLowerCase();
    return (!applied.category || report.category === applied.category)
      && (!applied.from || day >= applied.from)
      && (!applied.to || day <= applied.to)
      && (!query || `${report.id} ${report.name} ${report.category} ${report.status}`.toLowerCase().includes(query));
  }), [applied, reports, search]);
  const selected = filtered.find((record) => record.id === selectedId) || filtered[0];

  return (
    <ModulePage
      eyebrow="IMPERIAL COMMAND / SYSTEM REPORTS"
      title="Operational Intelligence Reports"
      description="Review simulated performance and generate local reports by category and date range."
      actions={
        <ActionButton
          icon="export"
          variant="secondary"
          disabled={filtered.length === 0}
          onClick={() => exportCsv(filtered, REPORT_FIELDS, 'melange-imperial-command-reports.csv')}
        >
          Export CSV
        </ActionButton>
      }
    >
      <div className="imperial-report-charts">
        <Panel eyebrow="OPERATIONS" title="Extraction Performance"><TrendChart data={SPICE_TREND} label="Simulated extraction performance trend" /></Panel>
        <Panel eyebrow="RESOURCES" title="Water Usage"><TrendChart data={WATER_TREND} label="Simulated water consumption trend" /></Panel>
        <Panel eyebrow="MACHINERY" title="Fleet Efficiency"><BarChart data={[{ label: 'HARV', value: 86 }, { label: 'CARRY', value: 72 }, { label: 'DRILL', value: 64 }, { label: 'PROC', value: 77 }]} label="Simulated machinery efficiency by type" /></Panel>
        <Panel eyebrow="ENVIRONMENT / PERSONNEL" title="Risk & Availability">
          <dl className="imperial-resource-facts">
            <div><dt>Environmental incidents</dt><dd>12 this cycle</dd></div>
            <div><dt>Average personnel availability</dt><dd>91%</dd></div>
            <div><dt>High-risk regional personnel</dt><dd>18</dd></div>
            <div><dt>Report basis</dt><dd>Simulated data</dd></div>
          </dl>
        </Panel>
      </div>
      <Panel eyebrow="REPORT GENERATION / LOCAL DEMO" title="Report Register">
        <div className="spice-report-filters">
          <FilterSelect label="Report category" value={draft.category} options={REPORT_CATEGORIES} onChange={(value) => setDraft((current) => ({ ...current, category: value }))} />
          <label className="spice-form-field module-date-field"><span>From</span><input type="date" value={draft.from} onChange={(event) => setDraft((current) => ({ ...current, from: event.target.value }))} /></label>
          <label className="spice-form-field module-date-field"><span>To</span><input type="date" value={draft.to} onChange={(event) => setDraft((current) => ({ ...current, to: event.target.value }))} /></label>
          <ActionButton icon="filter" onClick={() => setApplied(draft)}>Apply Filters</ActionButton>
          <ActionButton icon="plus" variant="primary" onClick={() => onGenerate(applied.category || 'Operations')}>Generate Demo Report</ActionButton>
        </div>
        <div className="spice-toolbar">
          <SearchField value={search} onChange={setSearch} placeholder="Search report ID, name, or category" />
          <span className="spice-record-count">{filtered.length} REPORTS</span>
        </div>
        <DataTable columns={REPORT_FIELDS} records={filtered} selectedId={selected?.id} onSelect={(record) => setSelectedId(record.id)} />
        {selected && <DetailList record={selected} fields={REPORT_FIELDS.filter((field) => field.key !== 'id').map(({ key, label }) => ({ key, label }))} />}
        <p className="spice-table-note">CSV export contains the selected date/category-filtered demo records. No external report service is connected.</p>
      </Panel>
    </ModulePage>
  );
}

export { ROUTES as IMPERIAL_ROUTES };

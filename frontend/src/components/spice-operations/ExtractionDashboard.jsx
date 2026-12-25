import React, { useMemo, useState } from 'react';
import {
  EXTRACTION_ALERTS,
  EXTRACTION_EXPECTED,
  MACHINERY_RECORDS,
  SITE_CONFIG,
  SITE_RECORDS,
  WEEKLY_EXTRACTION,
} from '../../data/spiceOperationsDemo.js';
import { BarChart, TrendChart } from './SpiceCharts.jsx';
import { DataTable, DetailList, FilterSelect, SearchField } from './SpiceTable.jsx';
import { ActionButton, ModulePage, Panel, StatusPill } from '../module-shared/ModuleSupport.jsx';

const SITE_PROGRESS = {
  'SP-742': 78,
  'SP-615': 64,
  'SP-510': 51,
  'SP-389': 18,
  'SP-824': 0,
  'SP-933': 12,
};

const SITE_COLUMNS = [
  { key: 'id', label: 'Site ID' },
  { key: 'name', label: 'Extraction Site' },
  { key: 'status', label: 'Status', variant: 'status' },
  { key: 'currentOutput', label: 'Spice Output' },
  { key: 'progress', label: 'Progress', render: (site) => <ProgressCell value={SITE_PROGRESS[site.id] || 0} /> },
  { key: 'risk', label: 'Site Risk', variant: 'risk' },
];

function ProgressCell({ value }) {
  return (
    <span className="spice-extraction-progress">
      <i><span style={{ width: `${value}%` }} /></i>
      <strong>{value}%</strong>
    </span>
  );
}

function ScheduleList({ schedules, onEdit }) {
  return (
    <ul className="spice-extraction-schedules">
      {schedules.map((schedule) => (
        <li key={schedule.id}>
          <span className="spice-extraction-schedules__mark" />
          <div>
            <strong>{schedule.site}</strong>
            <span>{schedule.date} · {schedule.startTime} · {schedule.duration}</span>
          </div>
          <StatusPill value={schedule.status} />
          <button type="button" aria-label={`Edit schedule ${schedule.id}`} onClick={() => onEdit(schedule)}>
            Edit
          </button>
        </li>
      ))}
      {schedules.length === 0 && <li className="spice-empty-note">No extraction schedules are registered yet.</li>}
    </ul>
  );
}

function DeployedMachinery() {
  const deployed = MACHINERY_RECORDS.filter((record) => record.status === 'Deployed');
  return (
    <ul className="spice-extraction-machinery">
      {deployed.map((machine) => (
        <li key={machine.id}>
          <span className="spice-extraction-machinery__signal" />
          <div><strong>{machine.name}</strong><span>{machine.id} · {machine.type}</span></div>
          <span>{machine.site.replace(/^SP-\d+ · /, '')}</span>
        </li>
      ))}
    </ul>
  );
}

function OperationalAlerts() {
  return (
    <ul className="spice-extraction-alerts">
      {EXTRACTION_ALERTS.map((alert) => (
        <li key={alert.id}>
          <span className={`spice-extraction-alerts__mark spice-extraction-alerts__mark--${alert.status.toLowerCase()}`} />
          <div><strong>{alert.title}</strong><span>{alert.site} · {alert.detail}</span></div>
          <StatusPill value={alert.status} />
        </li>
      ))}
    </ul>
  );
}

export default function ExtractionDashboard({
  sites,
  schedules,
  onAddSite,
  onEditSite,
  onUpdateSiteStatus,
  onSchedule,
  onEditSchedule,
}) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedId, setSelectedId] = useState(sites[0]?.id || null);

  const filteredSites = useMemo(() => {
    const text = query.trim().toLowerCase();
    return sites.filter((site) => (
      (!text || `${site.id} ${site.name} ${site.region}`.toLowerCase().includes(text))
      && (!statusFilter || site.status === statusFilter)
    ));
  }, [query, sites, statusFilter]);
  const selectedSite = filteredSites.find((site) => site.id === selectedId) || filteredSites[0];
  const stats = [
    { label: 'Sites in Register', value: String(sites.length), icon: 'sites' },
    { label: 'Active Sites', value: String(sites.filter((site) => site.status === 'Active').length), icon: 'operations', tone: 'green' },
    { label: 'Current Production', value: '5.9M t/day', icon: 'resources' },
    { label: 'Production Efficiency', value: '87%', icon: 'pulse' },
  ];

  return (
    <ModulePage
      eyebrow="SPICE OPERATIONS / EXTRACTION PLANNING"
      title="Production & Extraction Status"
      description="Review site output, upcoming operating windows and current field readiness."
      stats={stats}
      actions={<ActionButton icon="plus" variant="primary" onClick={() => onSchedule()}>Schedule Extraction</ActionButton>}
    >
      <div className="spice-extraction-dashboard-grid">
        <Panel eyebrow="PRODUCTION MONITOR / SIMULATION" title="Weekly Spice Output">
          <div className="spice-extraction-chart-legend">
            <span><i /> Actual output index</span>
            <span><i /> Expected yield index</span>
          </div>
          <div className="spice-extraction-trend-pair">
            <TrendChart data={WEEKLY_EXTRACTION} label="Simulated actual weekly spice production index" />
            <TrendChart data={EXTRACTION_EXPECTED} label="Simulated expected weekly spice yield index" />
          </div>
          <p className="spice-table-note">Actual and expected output are illustrative indexes, not live production telemetry.</p>
        </Panel>

        <Panel eyebrow="OPERATION SCHEDULING / LOCAL DEMO" title="Extraction Windows">
          <ScheduleList schedules={schedules} onEdit={onEditSchedule} />
          <ActionButton icon="plus" variant="secondary" onClick={() => onSchedule()}>Add Operation Window</ActionButton>
        </Panel>
      </div>

      <div className="spice-extraction-dashboard-grid spice-extraction-dashboard-grid--lower">
        <Panel
          className="spice-extraction-sites"
          eyebrow="FIELD REGISTER / SIMULATED SITES"
          title="Extraction Site Performance"
          action={<ActionButton icon="plus" variant="quiet" onClick={onAddSite}>Add Site</ActionButton>}
        >
          <div className="spice-toolbar">
            <SearchField value={query} onChange={setQuery} placeholder="Search site ID or location" />
            <FilterSelect
              label="All site statuses"
              value={statusFilter}
              options={['Active', 'Planned', 'Restricted']}
              onChange={setStatusFilter}
            />
          </div>
          <div className="spice-extraction-site-workspace">
            <DataTable
              columns={SITE_COLUMNS}
              records={filteredSites}
              selectedId={selectedSite?.id}
              onSelect={(site) => setSelectedId(site.id)}
              onView={(site) => setSelectedId(site.id)}
              onEdit={onEditSite}
              emptyMessage="No extraction sites match the selected filters."
            />
            {selectedSite && (
              <aside className="spice-extraction-site-detail" aria-label={`Selected site ${selectedSite.id}`}>
                <div>
                  <span>SELECTED SITE · {selectedSite.id}</span>
                  <strong>{selectedSite.name}</strong>
                </div>
                <DetailList
                  record={selectedSite}
                  fields={SITE_CONFIG.detailFields.filter((field) => field.key !== 'status')}
                />
                <label>
                  <span>Operation status</span>
                  <select value={selectedSite.status} onChange={(event) => onUpdateSiteStatus(selectedSite, event.target.value)}>
                    {['Active', 'Planned', 'Restricted'].map((status) => <option key={status}>{status}</option>)}
                  </select>
                </label>
              </aside>
            )}
          </div>
        </Panel>

        <div className="spice-extraction-sidebar">
          <Panel eyebrow="DEPLOYED FIELD SYSTEMS" title="Machinery by Active Site">
            <DeployedMachinery />
            <p className="spice-table-note">Fleet inventory and equipment assignment controls are managed in HARVESTER CONTROL.</p>
          </Panel>
          <Panel eyebrow="OPERATIONAL ALERTS / DEMO" title="Production Watch">
            <OperationalAlerts />
            <p className="spice-table-note">Site interruptions and production warnings are simulated local data.</p>
          </Panel>
        </div>
      </div>
    </ModulePage>
  );
}

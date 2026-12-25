import React, { useMemo, useState } from 'react';
import {
  ARCHIVE_REPORT_CATEGORIES,
  ARCHIVE_REPORTS,
  ARCHIVE_REPORT_CONFIG,
  EXTRACTION_TREND,
  INCIDENT_CATEGORIES,
  INCIDENT_CATEGORY_CHART,
  INCIDENT_CONFIG,
  INCIDENT_TREND,
  MAINTENANCE_LOG_CONFIG,
  MAINTENANCE_LOGS,
  MAINTENANCE_TREND,
  OPERATION_HISTORY_CONFIG,
  OPERATION_HISTORY,
} from '../../data/duneArchivesDemo.js';
import { HorizontalBarChart, TrendChart } from '../spice-operations/SpiceCharts.jsx';
import {
  ActionButton,
  FilterSelect,
  ModulePage,
  Panel,
  RecordsSection,
  StatusPill,
  exportCsv,
} from '../module-shared/ModuleSupport.jsx';

const RELATED_ROUTES = { harvester: 'machinery-allocation', command: 'command-centre' };

function ArchiveTimeline({ incidents, maintenance }) {
  const timeline = useMemo(() => [
    ...incidents.map((record) => ({
      id: record.id,
      title: record.title,
      type: 'INCIDENT',
      date: record.date.slice(0, 10),
      status: record.status,
    })),
    ...maintenance.map((record) => ({
      id: record.id,
      title: `${record.equipmentName} · ${record.category}`,
      type: 'MAINTENANCE',
      date: record.date,
      status: record.status,
    })),
  ].sort((left, right) => right.date.localeCompare(left.date)).slice(0, 6), [incidents, maintenance]);

  return (
    <Panel eyebrow="RECENT ARCHIVE ACTIVITY" title="Incident Activity Timeline">
      <ol className="archive-timeline">
        {timeline.map((record) => (
          <li key={record.id}>
            <span className="archive-timeline__mark" />
            <div>
              <small>{record.type} · {record.date} · {record.id}</small>
              <strong>{record.title}</strong>
            </div>
            <StatusPill value={record.status} />
          </li>
        ))}
      </ol>
    </Panel>
  );
}

export function ArchiveOverview({ incidents, maintenance, onNavigateModule }) {
  const activeIncidents = incidents.filter((record) => ['Open', 'Investigating'].includes(record.status));
  const criticalOutstanding = activeIncidents.filter((record) => record.severity === 'Critical').length;
  const severityDistribution = ['Critical', 'High', 'Moderate', 'Low'].map((severity) => ({
    label: severity,
    value: incidents.filter((record) => record.severity === severity).length,
  }));
  const maxSeverityCount = Math.max(1, ...severityDistribution.map((item) => item.value));
  const stats = [
    { label: 'Records Indexed', value: String(incidents.length + maintenance.length + OPERATION_HISTORY.length), icon: 'reports' },
    { label: 'Incidents Requiring Action', value: String(activeIncidents.length), icon: 'warning', tone: activeIncidents.length ? 'red' : 'green' },
    { label: 'Critical Outstanding', value: String(criticalOutstanding), icon: 'pulse', tone: criticalOutstanding ? 'red' : 'green' },
    { label: 'Open Service Records', value: String(maintenance.filter((record) => record.status !== 'Complete').length), icon: 'machinery' },
  ];

  return (
    <ModulePage
      eyebrow="DUNE ARCHIVES / SECURE RECORD"
      title="Archive Overview"
      description="A current index of retained incident, maintenance and operational records."
      stats={stats}
      actions={
        <div className="archive-overview-actions">
          <ActionButton icon="machinery" variant="quiet" onClick={() => onNavigateModule(RELATED_ROUTES.harvester)}>
            Harvester Control
          </ActionButton>
          <ActionButton icon="overview" variant="quiet" onClick={() => onNavigateModule(RELATED_ROUTES.command)}>
            Imperial Command
          </ActionButton>
        </div>
      }
    >
      <div className="archive-overview-grid">
        <ArchiveTimeline incidents={incidents} maintenance={maintenance} />
        <Panel eyebrow="INCIDENTS / CURRENT REGISTER" title="Records by Severity">
          <div className="archive-severity-list" role="list" aria-label="Current incident count by severity">
            {severityDistribution.map((item) => (
              <div className="archive-severity-row" role="listitem" key={item.label}>
                <span>{item.label}</span>
                <span className="archive-severity-row__track" aria-hidden="true">
                  <i style={{ width: `${(item.value / maxSeverityCount) * 100}%` }} />
                </span>
                <strong>{item.value}</strong>
              </div>
            ))}
          </div>
          <p className="spice-table-note">Counts reflect the incident records currently shown in this local archive.</p>
        </Panel>
      </div>
    </ModulePage>
  );
}

export function IncidentRecords({ records, onAdd, onEdit, onUpdateStatus, onResolve }) {
  const stats = [
    { label: 'Open', value: String(records.filter((record) => record.status === 'Open').length), icon: 'warning', tone: 'red' },
    { label: 'Investigating', value: String(records.filter((record) => record.status === 'Investigating').length), icon: 'pulse' },
    { label: 'Resolved', value: String(records.filter((record) => record.status === 'Resolved').length), icon: 'operations', tone: 'green' },
    { label: 'Categories', value: String(INCIDENT_CATEGORIES.length), icon: 'reports' },
  ];
  return (
    <RecordsSection
      title="Incident Records"
      eyebrow="DUNE ARCHIVES / INCIDENT REGISTER"
      description="Search, triage, edit, and resolve fictional environmental, machinery, resource, safety, and operational incidents."
      records={records}
      config={INCIDENT_CONFIG}
      stats={stats}
      addLabel="Add Incident"
      onAdd={onAdd}
      onEdit={onEdit}
      onUpdateStatus={onUpdateStatus}
      detailActions={[{
        label: 'Mark Resolved',
        icon: 'check',
        variant: 'primary',
        disabled: (record) => record.status === 'Resolved' || record.status === 'Closed',
        onClick: onResolve,
      }]}
      note="All incidents and resolution actions are simulated and remain local to this demo."
    />
  );
}

export function MaintenanceLogs({ records, onAdd, onEdit, onUpdateStatus, onComplete }) {
  const stats = [
    { label: 'Completed Records', value: String(records.filter((record) => record.status === 'Complete').length), icon: 'operations', tone: 'green' },
    { label: 'Pending Service', value: String(records.filter((record) => record.status === 'Pending').length), icon: 'clock' },
    { label: 'Emergency Repairs', value: String(records.filter((record) => record.status === 'Emergency').length), icon: 'warning', tone: 'red' },
    { label: 'Equipment IDs Linked', value: String(new Set(records.map((record) => record.equipmentId)).size), icon: 'machinery' },
  ];
  return (
    <RecordsSection
      title="Maintenance Logs"
      eyebrow="DUNE ARCHIVES / FLEET SERVICE RECORD"
      description="Historical maintenance records linked to the same equipment IDs used in Harvester Control."
      records={records}
      config={MAINTENANCE_LOG_CONFIG}
      stats={stats}
      addLabel="Add Maintenance Log"
      onAdd={onAdd}
      onEdit={onEdit}
      onUpdateStatus={onUpdateStatus}
      detailActions={[{
        label: 'Mark Complete',
        icon: 'check',
        variant: 'primary',
        disabled: (record) => record.status === 'Complete',
        onClick: onComplete,
      }]}
      note="Equipment IDs (MH-204, DU-032, RP-077, MH-219, CA-056) correspond to Harvester Control demo inventory."
    />
  );
}

export function OperationalHistory({ records }) {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const recordFilter = (record) => (!from || record.start >= from) && (!to || record.end <= to);
  return (
    <RecordsSection
      title="Operational History"
      eyebrow="DUNE ARCHIVES / EXTRACTION LOG"
      description="Review completed, suspended, and cancelled extraction operations in chronological order."
      records={records}
      config={OPERATION_HISTORY_CONFIG}
      recordFilter={recordFilter}
      tableActions={false}
      note="Select a row for operational details. Date controls apply an inclusive range to simulated history."
    >
      <div className="archive-date-range">
        <label className="spice-form-field"><span>Start date</span><input type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
        <label className="spice-form-field"><span>End date</span><input type="date" value={to} onChange={(event) => setTo(event.target.value)} /></label>
      </div>
    </RecordsSection>
  );
}

const ANALYTIC_PANELS = [
  { eyebrow: 'MONTHLY HISTORY', title: 'Incident Trends', type: 'trend', data: INCIDENT_TREND, label: 'Monthly simulated incident counts' },
  { eyebrow: 'CATEGORY / SIMULATION', title: 'Incident Categories', type: 'regions', data: INCIDENT_CATEGORY_CHART, label: 'Simulated incident frequency by category' },
  { eyebrow: 'FLEET SERVICE / MONTHLY', title: 'Maintenance Frequency', type: 'trend', data: MAINTENANCE_TREND, label: 'Simulated monthly maintenance frequency' },
  { eyebrow: 'OPERATIONS / YIELD INDEX', title: 'Monthly Extraction Performance', type: 'trend', data: EXTRACTION_TREND, label: 'Simulated monthly extraction performance' },
];

export function ArchiveAnalytics() {
  const [period, setPeriod] = useState('Six months');
  return (
    <ModulePage
      eyebrow="DUNE ARCHIVES / HISTORICAL ANALYTICS"
      title="Analytics & Trends"
      description="Historical metrics derived from the fictional archive dataset; these charts do not connect to live operations."
      actions={
        <label className="spice-filter-select archive-chart-period">
          <span className="visually-hidden">Chart date range</span>
          <select value={period} onChange={(event) => setPeriod(event.target.value)}>
            <option>Three months</option>
            <option>Six months</option>
          </select>
        </label>
      }
    >
      <div className="archive-analytics-grid">
        {ANALYTIC_PANELS.map((panel) => {
          const data = period === 'Three months' ? panel.data.slice(-3) : panel.data;
          return (
            <Panel eyebrow={panel.eyebrow} title={panel.title} key={panel.title}>
              {panel.type === 'trend'
                ? <TrendChart data={data} label={panel.label} />
                : <HorizontalBarChart data={data} label={panel.label} />}
            </Panel>
          );
        })}
      </div>
    </ModulePage>
  );
}

export function ReportsExport({ records, onGenerate }) {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [category, setCategory] = useState('');
  const recordFilter = (record) => (!category || record.category === category)
    && (!from || record.date >= from)
    && (!to || record.date <= to);
  const visibleRecords = records.filter(recordFilter);
  return (
    <RecordsSection
      title="Reports & Export"
      eyebrow="DUNE ARCHIVES / REPORT MANAGEMENT"
      description="Generate local historical reports by category and date range, inspect the register, and export filtered CSV records."
      records={records}
      config={{ ...ARCHIVE_REPORT_CONFIG, filters: [] }}
      recordFilter={recordFilter}
      actions={
        <>
          <ActionButton
            icon="export"
            variant="secondary"
            disabled={visibleRecords.length === 0}
            onClick={() => exportCsv(visibleRecords, ARCHIVE_REPORT_CONFIG.columns, 'melange-archive-reports.csv')}
          >
            Export CSV
          </ActionButton>
          <ActionButton icon="plus" variant="primary" onClick={() => onGenerate(category, from, to)}>Generate Report</ActionButton>
        </>
      }
      note="CSV contains filtered simulated report-register records. No PDF service or external report system is connected."
    >
      <div className="archive-date-range">
        <FilterSelect
          label="Report category"
          value={category}
          options={ARCHIVE_REPORT_CATEGORIES}
          onChange={setCategory}
        />
        <label className="spice-form-field"><span>From date</span><input type="date" value={from} onChange={(event) => setFrom(event.target.value)} /></label>
        <label className="spice-form-field"><span>To date</span><input type="date" value={to} onChange={(event) => setTo(event.target.value)} /></label>
        <span className="spice-record-count">{visibleRecords.length} MATCHING REPORTS</span>
      </div>
    </RecordsSection>
  );
}

export { ARCHIVE_REPORTS };

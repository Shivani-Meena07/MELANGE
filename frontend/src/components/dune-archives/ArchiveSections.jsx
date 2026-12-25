import React, { useMemo, useState } from 'react';
import {
  ARCHIVE_REPORT_CATEGORIES,
  ARCHIVE_REPORTS,
  ARCHIVE_REPORT_CONFIG,
  ARCHIVE_STATS,
  ARCHIVE_WATER_TREND,
  EXTRACTION_TREND,
  INCIDENT_CATEGORIES,
  INCIDENT_CATEGORY_CHART,
  INCIDENT_CONFIG,
  INCIDENT_SEVERITY_CHART,
  INCIDENT_TREND,
  MACHINERY_FAILURE_TREND,
  MAINTENANCE_LOG_CONFIG,
  MAINTENANCE_LOGS,
  MAINTENANCE_TREND,
  OPERATION_HISTORY_CONFIG,
  OPERATION_HISTORY,
  RESOLUTION_TREND,
} from '../../data/duneArchivesDemo.js';
import { BarChart, DonutChart, HorizontalBarChart, TrendChart } from '../spice-operations/SpiceCharts.jsx';
import { DataTable } from '../spice-operations/SpiceTable.jsx';
import {
  ActionButton,
  FilterSelect,
  ModulePage,
  Panel,
  QuickLinks,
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

function RecentArchiveRecords({ incidents, maintenance }) {
  const records = [
    ...incidents.slice(0, 4).map((record) => ({
      id: record.id,
      recordType: 'Incident',
      title: record.title,
      date: record.date.slice(0, 10),
      status: record.status,
    })),
    ...maintenance.slice(0, 4).map((record) => ({
      id: record.id,
      recordType: 'Maintenance',
      title: record.equipmentName,
      date: record.date,
      status: record.status,
    })),
  ].sort((left, right) => right.date.localeCompare(left.date)).slice(0, 6);
  const columns = [
    { key: 'id', label: 'Record ID' },
    { key: 'recordType', label: 'Record Type' },
    { key: 'title', label: 'Record' },
    { key: 'date', label: 'Date' },
    { key: 'status', label: 'Status', variant: 'status' },
  ];
  return (
    <Panel eyebrow="ARCHIVE INDEX / SIMULATION" title="Recent Records">
      <DataTable columns={columns} records={records} />
    </Panel>
  );
}

export function ArchiveOverview({ incidents, maintenance, onNavigateModule }) {
  return (
    <ModulePage
      eyebrow="DUNE ARCHIVES / SECURE RECORD"
      title="Archive Overview"
      description="Historical incident, maintenance, and operational records for the Arrakis extraction system."
      stats={ARCHIVE_STATS}
    >
      <div className="archive-overview-grid">
        <ArchiveTimeline incidents={incidents} maintenance={maintenance} />
        <Panel eyebrow="INCIDENTS BY SEVERITY" title="Severity Distribution">
          <DonutChart data={INCIDENT_SEVERITY_CHART.map((item, index) => ({ ...item, tone: ['extracted', 'available', 'reserved', 'reserved'][index] }))} value={86} centerLabel="RESOLVED" label="Simulated incident distribution by severity" />
        </Panel>
        <Panel eyebrow="REGIONAL ARCHIVE" title="Incident Activity by Region">
          <HorizontalBarChart data={[{ label: 'Northern Dunes', value: 86 }, { label: 'Eastern Basin', value: 68 }, { label: 'Central Basin', value: 55 }, { label: 'Southern Ridge', value: 43 }, { label: 'Western Expanse', value: 31 }]} label="Simulated incident counts by region" />
        </Panel>
        <Panel eyebrow="FLEET SERVICE / SIMULATION" title="Maintenance by Machinery Type">
          <BarChart data={[{ label: 'HARV', value: 28 }, { label: 'CARRY', value: 16 }, { label: 'DRILL', value: 14 }, { label: 'PROC', value: 18 }, { label: 'SUPP', value: 8 }]} label="Simulated maintenance count by machinery type" />
        </Panel>
        <Panel eyebrow="RESOLUTION PERFORMANCE" title="Incident Resolution Rate">
          <div className="archive-resolution">
            <strong>85.7%</strong>
            <span className="archive-resolution__track"><i /></span>
            <small>108 of 126 records resolved · simulated archive totals</small>
          </div>
        </Panel>
        <RecentArchiveRecords incidents={incidents} maintenance={maintenance} />
      </div>
      <QuickLinks
        title="Related Command Systems"
        links={[
          { label: 'HARVESTER CONTROL', route: RELATED_ROUTES.harvester, icon: 'machinery' },
          { label: 'IMPERIAL COMMAND', route: RELATED_ROUTES.command, icon: 'overview' },
        ]}
        onNavigate={onNavigateModule}
      />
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
  { eyebrow: 'SEVERITY / SIMULATION', title: 'Incident Severity Distribution', type: 'bars', data: INCIDENT_SEVERITY_CHART, label: 'Simulated incidents by severity' },
  { eyebrow: 'CATEGORY / SIMULATION', title: 'Incident Categories', type: 'regions', data: INCIDENT_CATEGORY_CHART, label: 'Simulated incident frequency by category' },
  { eyebrow: 'FLEET SERVICE / MONTHLY', title: 'Maintenance Frequency', type: 'trend', data: MAINTENANCE_TREND, label: 'Simulated monthly maintenance frequency' },
  { eyebrow: 'EQUIPMENT / MONTHLY', title: 'Machinery Failure Trends', type: 'trend', data: MACHINERY_FAILURE_TREND, label: 'Simulated monthly machinery failures' },
  { eyebrow: 'RESPONSE / HOURS', title: 'Average Incident Resolution Time', type: 'trend', data: RESOLUTION_TREND, label: 'Simulated average incident resolution time in hours' },
  { eyebrow: 'OPERATIONS / YIELD INDEX', title: 'Monthly Extraction Performance', type: 'trend', data: EXTRACTION_TREND, label: 'Simulated monthly extraction performance' },
  { eyebrow: 'WATER / CONSUMPTION INDEX', title: 'Water Consumption History', type: 'trend', data: ARCHIVE_WATER_TREND, label: 'Simulated monthly water consumption history' },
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
                : panel.type === 'bars'
                  ? <BarChart data={data} label={panel.label} />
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

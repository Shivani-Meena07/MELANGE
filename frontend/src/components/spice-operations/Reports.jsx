import React, { useMemo, useState } from 'react';
import {
  MACHINERY_UTILIZATION,
  MONTHLY_EXTRACTION,
  REPORT_CATEGORIES,
  REPORT_STATUSES,
  REPORT_SUMMARY,
  RESOURCE_DISTRIBUTION,
  SITE_OUTPUT,
  WEEKLY_EXTRACTION,
  WEEKLY_WATER,
} from '../../data/spiceOperationsDemo.js';
import { BarChart, DonutChart, HorizontalBarChart, TrendChart } from './SpiceCharts.jsx';
import {
  ActionButton,
  Panel,
  SectionHeading,
  StatGrid,
} from './SpiceUi.jsx';
import { DataTable, FilterSelect } from './SpiceTable.jsx';

const REPORT_COLUMNS = [
  { key: 'id', label: 'Report ID' },
  { key: 'name', label: 'Report Name' },
  { key: 'category', label: 'Category' },
  { key: 'date', label: 'Generated Date' },
  { key: 'site', label: 'Related Site' },
  { key: 'status', label: 'Status', variant: 'status' },
];

const ANALYTICS = [
  { id: 'weekly', title: 'Weekly Spice Production', type: 'weekly' },
  { id: 'monthly', title: 'Monthly Extraction Performance', type: 'monthly' },
  { id: 'site-output', title: 'Extraction Output by Site', type: 'site-output' },
  { id: 'machinery', title: 'Machinery Utilization', type: 'machinery' },
  { id: 'water', title: 'Water Consumption Trend', type: 'water' },
  { id: 'distribution', title: 'Resource Distribution', type: 'distribution' },
];

function AnalyticsChart({ type }) {
  if (type === 'weekly') {
    return <TrendChart data={WEEKLY_EXTRACTION} label="Simulated weekly spice production" />;
  }
  if (type === 'monthly') {
    return <BarChart data={MONTHLY_EXTRACTION} label="Simulated monthly extraction performance" />;
  }
  if (type === 'site-output') {
    return <HorizontalBarChart data={SITE_OUTPUT} label="Simulated extraction output by site" />;
  }
  if (type === 'machinery') {
    return <HorizontalBarChart data={MACHINERY_UTILIZATION} label="Simulated machinery utilization" />;
  }
  if (type === 'water') {
    return <TrendChart data={WEEKLY_WATER} label="Simulated weekly water consumption" />;
  }
  return (
    <DonutChart
      data={RESOURCE_DISTRIBUTION}
      value={72}
      centerLabel="EXTRACTED"
      label="Simulated resource distribution"
    />
  );
}

function exportReports(records) {
  const fields = ['id', 'name', 'category', 'date', 'site', 'status'];
  const escapeCsv = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const csv = [
    fields.join(','),
    ...records.map((record) => fields.map((field) => escapeCsv(record[field])).join(',')),
  ].join('\r\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'melange-simulated-reports.csv';
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

export default function Reports({
  records,
  onViewReport,
  onGenerate,
  sites,
}) {
  const [draft, setDraft] = useState({ date: '', site: '', category: '', status: '' });
  const [applied, setApplied] = useState({ date: '', site: '', category: '', status: '' });
  const [notice, setNotice] = useState('');

  const filteredReports = useMemo(() => {
    const now = new Date('2026-12-25T12:00:00');
    const daysForRange = { 'Last 7 days': 7, 'Last 30 days': 30, 'This quarter': 92 };
    return records.filter((record) => {
      const date = new Date(record.isoDate || record.date);
      const age = Math.floor((now.getTime() - date.getTime()) / 86400000);
      const range = daysForRange[applied.date];
      return (
        (!range || (age >= 0 && age <= range)) &&
        (!applied.site || record.site === applied.site) &&
        (!applied.category || record.category === applied.category) &&
        (!applied.status || record.status === applied.status)
      );
    });
  }, [applied, records]);

  const updateDraft = (key, value) => setDraft((current) => ({ ...current, [key]: value }));
  const generateReport = () => {
    onGenerate();
    setNotice('A simulated report has been added to the register.');
    window.setTimeout(() => setNotice(''), 4000);
  };

  return (
    <div className="spice-section-page spice-reports">
      <SectionHeading
        eyebrow="INTELLIGENCE & ANALYTICS / SIMULATION"
        title="Operations Reports"
        description="Review simulated extraction performance and resource utilization."
        actions={
          <>
            <ActionButton
              icon="export"
              variant="secondary"
              onClick={() => exportReports(filteredReports)}
              disabled={filteredReports.length === 0}
            >
              Export CSV
            </ActionButton>
            <ActionButton icon="plus" variant="primary" onClick={generateReport}>
              Generate Report
            </ActionButton>
          </>
        }
      />
      <StatGrid items={REPORT_SUMMARY} />

      <section className="spice-analytics-grid" aria-label="Simulated analytics panels">
        {ANALYTICS.map((panel) => (
          <Panel
            className="spice-analytics-panel"
            eyebrow="DEMO ANALYTICS"
            title={panel.title}
            key={panel.id}
          >
            <AnalyticsChart type={panel.type} />
          </Panel>
        ))}
      </section>

      <Panel
        className="spice-report-register"
        eyebrow="LOCAL DEMO REGISTER"
        title="Generated Reports"
      >
        <div className="spice-report-filters">
          <FilterSelect
            label="Date range"
            value={draft.date}
            options={['Last 7 days', 'Last 30 days', 'This quarter']}
            onChange={(value) => updateDraft('date', value)}
          />
          <FilterSelect
            label="Extraction site"
            value={draft.site}
            options={sites}
            onChange={(value) => updateDraft('site', value)}
          />
          <FilterSelect
            label="Report category"
            value={draft.category}
            options={REPORT_CATEGORIES}
            onChange={(value) => updateDraft('category', value)}
          />
          <FilterSelect
            label="Operational status"
            value={draft.status}
            options={REPORT_STATUSES}
            onChange={(value) => updateDraft('status', value)}
          />
          <ActionButton
            icon="filter"
            variant="secondary"
            onClick={() => {
              setApplied(draft);
              setNotice('Report filters applied.');
              window.setTimeout(() => setNotice(''), 3000);
            }}
          >
            Apply Filters
          </ActionButton>
        </div>
        {notice && <p className="spice-inline-notice" role="status">{notice}</p>}
        <DataTable
          columns={REPORT_COLUMNS}
          records={filteredReports}
          onView={onViewReport}
          emptyMessage="No simulated reports match the selected filters."
        />
        <p className="spice-table-note">
          Report values are simulated and do not represent live extraction operations.
        </p>
      </Panel>
    </div>
  );
}

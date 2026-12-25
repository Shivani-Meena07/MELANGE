import React, { useMemo, useState } from 'react';
import {
  INCIDENT_HISTORY,
  REGION_INCIDENT_FREQUENCY,
  RESPONSE_DURATION,
  SEVERITY_DISTRIBUTION,
  STORM_FREQUENCY,
  REGIONS,
  THREAT_LEVELS,
} from '../../data/sandstormProtocolDemo.js';
import { FilterSelect, SearchField } from '../spice-operations/SpiceTable.jsx';
import {
  DetailRows,
  ProtocolBadge,
  ProtocolHeading,
  ProtocolPanel,
  ProtocolStats,
  ProtocolTable,
} from './SandstormComponents.jsx';
import { HistoryChart } from './SandstormCharts.jsx';

const HISTORY_COLUMNS = [
  { key: 'id', label: 'Incident ID' },
  { key: 'name', label: 'Incident Name' },
  { key: 'region', label: 'Region' },
  { key: 'severity', label: 'Severity', status: true },
  {
    key: 'date',
    label: 'Date',
    render: (incident) => new Date(`${incident.date}T12:00:00`).toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }),
  },
  { key: 'duration', label: 'Duration' },
  { key: 'status', label: 'Final Status', status: true },
];

export default function HistorySection({
  incidents,
  selectedIncidentId,
  onSelectIncident,
  onViewIncident,
}) {
  const [search, setSearch] = useState('');
  const [range, setRange] = useState('');
  const [severity, setSeverity] = useState('');
  const [region, setRegion] = useState('');

  const filteredIncidents = useMemo(() => {
    const query = search.trim().toLowerCase();
    const days = { 'Last 30 days': 30, 'Last 90 days': 90, 'Last 12 months': 365 };
    const now = new Date();
    return incidents.filter((incident) => {
      const age = (now.getTime() - new Date(`${incident.date}T12:00:00`).getTime()) / 86400000;
      return (
        (!query || `${incident.id} ${incident.name} ${incident.region}`.toLowerCase().includes(query)) &&
        (!days[range] || (age >= 0 && age <= days[range])) &&
        (!severity || incident.severity === severity) &&
        (!region || incident.region === region)
      );
    });
  }, [incidents, range, region, search, severity]);

  const selectedIncident = filteredIncidents.find((incident) => incident.id === selectedIncidentId) || filteredIncidents[0];
  const summary = [
    { label: 'Total Recorded Incidents', value: incidents.length, icon: 'reports' },
    { label: 'Major Storm Events', value: incidents.filter((incident) => ['Critical', 'High'].includes(incident.severity)).length, icon: 'warning', tone: 'red' },
    { label: 'Resolved Incidents', value: incidents.filter((incident) => incident.status === 'Resolved').length, icon: 'operations', tone: 'green' },
    { label: 'Average Response Time', value: '1h 56m', icon: 'clock', tone: 'amber' },
  ];

  return (
    <div className="spice-section-page sandstorm-section">
      <ProtocolHeading
        eyebrow="SANDSTORM PROTOCOL / HISTORY"
        title="Environmental Incident Archive"
        description="Review simulated storm events, operational impacts, and response outcomes."
      />
      <ProtocolStats items={summary} />

      <ProtocolPanel
        className="sandstorm-history-register"
        eyebrow="LOCAL DEMONSTRATION ARCHIVE"
        title="Incident History"
        action={<span className="sandstorm-panel-code">{filteredIncidents.length} MATCHING</span>}
      >
        <div className="sandstorm-filters">
          <SearchField value={search} onChange={setSearch} placeholder="Search incidents or regions" />
          <FilterSelect label="All date ranges" value={range} options={['Last 30 days', 'Last 90 days', 'Last 12 months']} onChange={setRange} />
          <FilterSelect label="All severities" value={severity} options={THREAT_LEVELS} onChange={setSeverity} />
          <FilterSelect label="All regions" value={region} options={REGIONS} onChange={setRegion} />
        </div>
        <ProtocolTable
          columns={HISTORY_COLUMNS}
          records={filteredIncidents}
          selectedId={selectedIncident?.id}
          onSelect={onSelectIncident}
          emptyMessage="No incidents match the selected date range and filters."
        />
        {selectedIncident && (
          <button
            type="button"
            className="sandstorm-text-action"
            onClick={() => onViewIncident(selectedIncident)}
          >
            Open full incident report <span aria-hidden="true">→</span>
          </button>
        )}
      </ProtocolPanel>

      {selectedIncident && (
        <ProtocolPanel
          className="sandstorm-incident-detail"
          eyebrow={`SELECTED INCIDENT · ${selectedIncident.id}`}
          title={selectedIncident.name}
          action={<ProtocolBadge value={selectedIncident.severity} />}
        >
          <p className="sandstorm-detail-copy">{selectedIncident.description}</p>
          <DetailRows
            items={[
              { label: 'Environmental Conditions', value: selectedIncident.conditions },
              { label: 'Affected Regions', value: selectedIncident.region },
              { label: 'Operations Impacted', value: selectedIncident.operations },
              { label: 'Response Actions', value: selectedIncident.response },
              { label: 'Personnel Safety Outcome', value: selectedIncident.outcome },
              { label: 'Resolution Summary', value: `${selectedIncident.status} · ${selectedIncident.duration}` },
            ]}
          />
        </ProtocolPanel>
      )}

      <section className="sandstorm-history-charts" aria-label="Simulated historical analytics">
        <ProtocolPanel eyebrow="STORM FREQUENCY / SIMULATION" title="Storm Events by Month">
          <HistoryChart type="count" data={STORM_FREQUENCY} label="Simulated storm event frequency by month" />
        </ProtocolPanel>
        <ProtocolPanel eyebrow="SEVERITY MIX / SIMULATION" title="Severity Distribution">
          <HistoryChart type="percent" data={SEVERITY_DISTRIBUTION} label="Simulated storm severity distribution" />
        </ProtocolPanel>
        <ProtocolPanel eyebrow="REGIONAL ACTIVITY / SIMULATION" title="Region Incident Frequency">
          <HistoryChart type="regions" data={REGION_INCIDENT_FREQUENCY} label="Simulated regional incident frequency" />
        </ProtocolPanel>
        <ProtocolPanel eyebrow="RESPONSE PERFORMANCE / SIMULATION" title="Average Response Duration">
          <HistoryChart type="count" data={RESPONSE_DURATION} label="Simulated average response duration in minutes" />
          <span className="sandstorm-chart-footnote">MINUTES · MONTHLY AVERAGE</span>
        </ProtocolPanel>
      </section>
    </div>
  );
}

import React, { useMemo, useState } from 'react';
import { ALERT_RECORDS, REGIONS, THREAT_LEVELS } from '../../data/sandstormProtocolDemo.js';
import { ActionButton } from '../spice-operations/SpiceUi.jsx';
import { FilterSelect, SearchField } from '../spice-operations/SpiceTable.jsx';
import {
  DetailRows,
  ProtocolBadge,
  ProtocolPanel,
  ProtocolTable,
} from './SandstormComponents.jsx';

const ALERT_COLUMNS = [
  { key: 'id', label: 'Alert ID' },
  { key: 'title', label: 'Alert Title' },
  { key: 'region', label: 'Affected Region' },
  { key: 'severity', label: 'Severity', status: true },
  { key: 'detected', label: 'Time Detected' },
  { key: 'status', label: 'Current Status', status: true },
];

export default function AlertsSection({
  sectionRef,
  alerts,
  alertSource,
  selectedAlertId,
  onSelectAlert,
  onUpdateStatus,
  onViewDetails,
  onViewOperations,
}) {
  const [search, setSearch] = useState('');
  const [severity, setSeverity] = useState('');
  const [region, setRegion] = useState('');
  const [status, setStatus] = useState('');

  const filteredAlerts = useMemo(() => {
    const query = search.trim().toLowerCase();
    return alerts.filter((alert) => {
      return (
        (!query || `${alert.id} ${alert.title} ${alert.region}`.toLowerCase().includes(query)) &&
        (!severity || alert.severity === severity) &&
        (!region || alert.region === region) &&
        (!status || alert.status === status)
      );
    });
  }, [alerts, region, search, severity, status]);

  const selectedAlert = filteredAlerts.find((alert) => alert.id === selectedAlertId) || filteredAlerts[0];

  const columns = [
    ...ALERT_COLUMNS,
    {
      key: 'actions',
      label: 'Actions',
      render: (alert) => (
        <div className="sandstorm-row-actions">
          <button
            type="button"
            disabled={alert.status === 'Acknowledged' || alert.status === 'Resolved'}
            onClick={(event) => {
              event.stopPropagation();
              onUpdateStatus(alert.id, 'Acknowledged');
            }}
          >
            Ack
          </button>
          <button
            type="button"
            disabled={alert.status === 'Resolved'}
            onClick={(event) => {
              event.stopPropagation();
              onUpdateStatus(alert.id, 'Resolved');
            }}
          >
            Resolve
          </button>
        </div>
      ),
    },
  ];

  return (
    <section
      className="sandstorm-module-section sandstorm-section"
      id="sandstorm-alerts"
      ref={sectionRef}
      aria-label="Environmental alerts"
    >
      <div className="sandstorm-management-grid">
        <ProtocolPanel
          className="sandstorm-list-panel"
          eyebrow={alertSource === 'api' ? 'THREAT ENGINE PREDICTIONS' : 'LOCAL DEMO REGISTER'}
          title="Environmental Alerts"
          action={<span className="sandstorm-panel-code">{filteredAlerts.length} MATCHING</span>}
        >
          <div className="sandstorm-filters">
            <SearchField value={search} onChange={setSearch} placeholder="Search alerts or regions" />
            <FilterSelect label="All severities" value={severity} options={THREAT_LEVELS} onChange={setSeverity} />
            <FilterSelect label="All regions" value={region} options={REGIONS} onChange={setRegion} />
            <FilterSelect
              label="All statuses"
              value={status}
              options={alertSource === 'api'
                ? ['Predicted', 'Acknowledged', 'Resolved']
                : ['Active', 'Acknowledged', 'Resolved']}
              onChange={setStatus}
            />
          </div>
          <ProtocolTable
            columns={columns}
            records={filteredAlerts}
            selectedId={selectedAlert?.id}
            onSelect={onSelectAlert}
            emptyMessage="No alerts match the current search and filters."
          />
          <p className="spice-table-note">
            {alertSource === 'api'
              ? 'Predictions come from the fictional threat-engine API. Acknowledgements and resolutions remain local; no alert lifecycle service is connected.'
              : 'Alert records are simulated and remain local to this interface.'}
          </p>
        </ProtocolPanel>

        <ProtocolPanel
          className="sandstorm-detail-panel"
          eyebrow="SELECTED ALERT"
          title={selectedAlert?.title || 'Alert Details'}
          action={selectedAlert && <ProtocolBadge value={selectedAlert.severity} />}
        >
          {selectedAlert ? (
            <>
              <span className="spice-detail-panel__id">{selectedAlert.id}</span>
              <p className="sandstorm-detail-copy">{selectedAlert.description}</p>
              <DetailRows
                items={[
                  { label: 'Affected Region', value: selectedAlert.region },
                  { label: 'Threat Type', value: selectedAlert.threatKind || 'Environmental' },
                  { label: 'Detected', value: selectedAlert.detected },
                  ...(selectedAlert.arrival ? [{ label: 'Forecast Arrival', value: selectedAlert.arrival }] : []),
                  { label: 'Status', value: <ProtocolBadge value={selectedAlert.status} /> },
                  { label: 'Potential Consequences', value: selectedAlert.consequences },
                  { label: 'Recommended Precautions', value: selectedAlert.precautions },
                ]}
              />
              <div className="sandstorm-detail-actions">
                <ActionButton
                  icon="eye"
                  variant="secondary"
                  onClick={() => onViewDetails(selectedAlert)}
                >
                  Open Alert Details
                </ActionButton>
                <ActionButton
                  icon="sites"
                  variant="quiet"
                  onClick={() => onViewOperations(selectedAlert)}
                >
                  View Affected Operations
                </ActionButton>
                {selectedAlert.status === 'Active' && (
                  <ActionButton
                    icon="operations"
                    variant="primary"
                    onClick={() => onUpdateStatus(selectedAlert.id, 'Acknowledged')}
                  >
                    Acknowledge Alert
                  </ActionButton>
                )}
                {selectedAlert.status !== 'Resolved' && (
                  <ActionButton
                    icon="operations"
                    variant="quiet"
                    onClick={() => onUpdateStatus(selectedAlert.id, 'Resolved')}
                  >
                    Resolve Alert
                  </ActionButton>
                )}
              </div>
            </>
          ) : (
            <p className="spice-empty-note">Select an alert to inspect its simulated response details.</p>
          )}
        </ProtocolPanel>
      </div>
    </section>
  );
}

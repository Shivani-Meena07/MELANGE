import React, { useMemo, useState } from 'react';
import { SAFETY_PROTOCOLS, SAFETY_ZONES } from '../../data/sandstormProtocolDemo.js';
import { ActionButton } from '../spice-operations/SpiceUi.jsx';
import { FilterSelect, SearchField } from '../spice-operations/SpiceTable.jsx';
import {
  DetailRows,
  ProtocolBadge,
  ProtocolHeading,
  ProtocolPanel,
  ProtocolStats,
  ProtocolTable,
} from './SandstormComponents.jsx';

const SAFETY_STATUSES = ['Safe', 'At Risk', 'Evacuating', 'Unconfirmed'];

export default function SafetySection({
  personnel,
  selectedPersonnelId,
  onSelectPersonnel,
  onUpdateStatus,
  onCheckIn,
  onViewPerson,
  onViewProtocol,
}) {
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');

  const filteredPersonnel = useMemo(() => {
    const query = search.trim().toLowerCase();
    return personnel.filter((person) => (
      (!query || `${person.id} ${person.name} ${person.region} ${person.operation}`.toLowerCase().includes(query)) &&
      (!status || person.status === status)
    ));
  }, [personnel, search, status]);

  const selectedPerson = filteredPersonnel.find((person) => person.id === selectedPersonnelId) || filteredPersonnel[0];
  const summary = [
    { label: 'Personnel at Risk', value: personnel.filter((person) => person.status === 'At Risk').length, icon: 'warning', tone: 'red' },
    { label: 'Safe Zones', value: SAFETY_ZONES.filter((zone) => zone.status === 'Safe').length, icon: 'operations', tone: 'green' },
    { label: 'Restricted Zones', value: SAFETY_ZONES.filter((zone) => zone.status === 'Restricted' || zone.status === 'Critical').length, icon: 'sites', tone: 'amber' },
    { label: 'Active Safety Protocols', value: SAFETY_PROTOCOLS.length, icon: 'pulse' },
  ];
  const columns = [
    { key: 'id', label: 'Personnel ID' },
    { key: 'name', label: 'Name' },
    { key: 'region', label: 'Assigned Region' },
    { key: 'status', label: 'Safety Status', status: true },
    { key: 'checkIn', label: 'Last Check-in' },
    { key: 'operation', label: 'Assigned Operation' },
  ];

  return (
    <div className="spice-section-page sandstorm-section">
      <ProtocolHeading
        eyebrow="SANDSTORM PROTOCOL / SAFETY"
        title="Personnel & Zone Safety"
        description="Monitor simulated field safety and maintain regional readiness."
      />
      <ProtocolStats items={summary} />

      <div className="sandstorm-management-grid">
        <ProtocolPanel
          className="sandstorm-list-panel"
          eyebrow="LOCAL PERSONNEL REGISTER"
          title="Personnel Safety Monitoring"
          action={<span className="sandstorm-panel-code">{filteredPersonnel.length} MATCHING</span>}
        >
          <div className="sandstorm-filters sandstorm-filters--compact">
            <SearchField value={search} onChange={setSearch} placeholder="Search personnel or operation" />
            <FilterSelect label="All safety statuses" value={status} options={SAFETY_STATUSES} onChange={setStatus} />
          </div>
          <ProtocolTable
            columns={columns}
            records={filteredPersonnel}
            selectedId={selectedPerson?.id}
            onSelect={onSelectPersonnel}
            emptyMessage="No personnel match the current search and status filter."
          />
          <p className="spice-table-note">Personnel records and check-ins are simulated demonstration data.</p>
        </ProtocolPanel>

        <ProtocolPanel
          className="sandstorm-detail-panel"
          eyebrow="SELECTED PERSONNEL"
          title={selectedPerson?.name || 'Personnel Details'}
          action={selectedPerson && <ProtocolBadge value={selectedPerson.status} />}
        >
          {selectedPerson ? (
            <>
              <span className="spice-detail-panel__id">{selectedPerson.id}</span>
              <DetailRows
                items={[
                  { label: 'Role', value: selectedPerson.role },
                  { label: 'Assigned Region', value: selectedPerson.region },
                  { label: 'Current Safety Status', value: <ProtocolBadge value={selectedPerson.status} /> },
                  { label: 'Last Check-in', value: selectedPerson.checkIn },
                  { label: 'Assigned Operation', value: selectedPerson.operation },
                ]}
              />
              <div className="sandstorm-detail-actions">
                <ActionButton icon="eye" variant="quiet" onClick={() => onViewPerson(selectedPerson)}>
                  Open Personnel Details
                </ActionButton>
                <ActionButton icon="operations" variant="primary" onClick={() => onCheckIn(selectedPerson.id)}>
                  Mark Checked In
                </ActionButton>
              </div>
              <label className="sandstorm-status-control">
                <span>Update Demo Safety Status</span>
                <select
                  value={selectedPerson.status}
                  onChange={(event) => onUpdateStatus(selectedPerson.id, event.target.value)}
                >
                  {SAFETY_STATUSES.map((value) => <option value={value} key={value}>{value}</option>)}
                </select>
              </label>
            </>
          ) : (
            <p className="spice-empty-note">Select personnel to review the simulated safety record.</p>
          )}
        </ProtocolPanel>
      </div>

      <div className="sandstorm-safety-grid">
        <ProtocolPanel
          className="sandstorm-zone-panel"
          eyebrow="SAFETY ZONE STATUS"
          title="Regional Safety Zones"
        >
          {/* Integration boundary: replace this status overview with the live safety-zone map layer. */}
          <div className="sandstorm-safety-map-placeholder" aria-label="Safety-zone map integration placeholder">
            <span className="sandstorm-placeholder-mark" aria-hidden="true">＋</span>
            <strong>SAFETY ZONE LAYER</strong>
            <span>Geographical safety visualization reserved for integration</span>
          </div>
          <div className="sandstorm-safety-zone-list">
            {SAFETY_ZONES.map((zone) => (
              <div className="sandstorm-safety-zone" key={zone.name}>
                <div><strong>{zone.name}</strong><ProtocolBadge value={zone.status} /></div>
                <span>{zone.region} <i>·</i> Occupancy {zone.occupants}</span>
              </div>
            ))}
          </div>
        </ProtocolPanel>

        <ProtocolPanel
          className="sandstorm-protocol-list"
          eyebrow="FIELD OPERATING GUIDANCE"
          title="Safety Protocols"
          action={<span className="sandstorm-panel-code">{SAFETY_PROTOCOLS.length} ACTIVE</span>}
        >
          <div className="sandstorm-safety-protocols">
            {SAFETY_PROTOCOLS.map((protocol) => (
              <article key={protocol.id}>
                <div><span>{protocol.id}</span><strong>{protocol.title}</strong></div>
                <ActionButton icon="arrow" variant="quiet" onClick={() => onViewProtocol(protocol)}>
                  Details
                </ActionButton>
              </article>
            ))}
          </div>
        </ProtocolPanel>
      </div>
    </div>
  );
}

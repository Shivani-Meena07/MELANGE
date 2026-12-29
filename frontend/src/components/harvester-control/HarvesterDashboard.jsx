import React, { useMemo, useState } from 'react';
import { EQUIPMENT_CONFIG, EQUIPMENT_TYPES, UTILIZATION_TREND } from '../../data/harvesterControlDemo.js';
import { TrendChart } from '../spice-operations/SpiceCharts.jsx';
import { DataTable, DetailList, FilterSelect, SearchField } from '../spice-operations/SpiceTable.jsx';
import { ActionButton, ModulePage, Panel, StatusPill } from '../module-shared/ModuleSupport.jsx';

function getSourceLabel(status) {
  if (status === 'connected') return 'DATABASE';
  if (status === 'loading') return 'CONNECTING';
  return 'DATABASE OFFLINE';
}

function getFleetStats(equipment, maintenance) {
  return [
    { label: 'Fleet Units', value: String(equipment.length), icon: 'machinery' },
    { label: 'Operational', value: String(equipment.filter((item) => item.status === 'Operational').length), icon: 'operations', tone: 'green' },
    { label: 'Under Maintenance', value: String(equipment.filter((item) => item.status === 'Under Maintenance').length), icon: 'schedule', tone: 'red' },
    { label: 'Service Due', value: String(maintenance.filter((item) => item.status !== 'Complete').length), icon: 'clock', tone: maintenance.some((item) => item.status === 'Overdue') ? 'red' : undefined },
  ];
}

function UtilizationCell({ value }) {
  return (
    <span className="harvester-utilization-cell">
      <i><span style={{ width: `${Math.min(100, Math.max(0, Number(value) || 0))}%` }} /></i>
      <strong>{value}%</strong>
    </span>
  );
}

const EQUIPMENT_COLUMNS = [
  { key: 'id', label: 'Unit ID' },
  { key: 'name', label: 'Equipment' },
  { key: 'type', label: 'Type' },
  { key: 'site', label: 'Assigned Site' },
  { key: 'status', label: 'Status', variant: 'status' },
  { key: 'utilization', label: 'Utilization', render: (record) => <UtilizationCell value={record.utilization} /> },
];

function formatScheduledDate(value) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('en', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

function UpcomingMaintenance({
  records,
  sourceStatus,
  onSchedule,
  onEdit,
}) {
  const upcoming = records
    .filter((record) => record.status !== 'Complete')
    .sort((left, right) => left.scheduled.localeCompare(right.scheduled));

  return (
    <Panel
      eyebrow={`SERVICE WINDOW / ${getSourceLabel(sourceStatus)}`}
      title="Upcoming Maintenance"
      action={<ActionButton icon="plus" variant="secondary" onClick={onSchedule}>Schedule Service</ActionButton>}
    >
      {upcoming.length ? (
        <ul className="harvester-maintenance-list">
          {upcoming.map((record) => (
            <li className="harvester-maintenance-item" key={record.id}>
              <span className="harvester-maintenance-item__date">{formatScheduledDate(record.scheduled)}</span>
              <div className="harvester-maintenance-item__details">
                <strong>{record.equipmentName}</strong>
                <span>{record.type} · {record.id}</span>
              </div>
              <StatusPill value={record.status} />
              <ActionButton icon="edit" variant="quiet" onClick={() => onEdit(record)}>Edit</ActionButton>
            </li>
          ))}
        </ul>
      ) : (
        <p className="spice-empty-note">No upcoming service is currently scheduled.</p>
      )}
      <p className="spice-table-note">
        {sourceStatus === 'connected'
          ? `${upcoming.length} service records loaded from MongoDB · completed work is retained in DUNE ARCHIVES.`
          : sourceStatus === 'loading'
            ? 'Connecting to the maintenance register.'
            : 'Maintenance records are unavailable because the database request failed.'}
      </p>
    </Panel>
  );
}

export default function HarvesterDashboard({
  equipment,
  maintenance,
  databaseStatus,
  equipmentSourceStatus,
  maintenanceSourceStatus,
  onAddEquipment,
  onEditEquipment,
  onAssignEquipment,
  onUpdateEquipmentStatus,
  onScheduleMaintenance,
  onEditMaintenance,
}) {
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedId, setSelectedId] = useState(equipment[0]?.id || null);
  const [sort, setSort] = useState({ key: 'name', direction: 'asc' });

  const filteredEquipment = useMemo(() => {
    const text = query.trim().toLowerCase();
    const filtered = equipment.filter((item) => (
      (!text || `${item.id} ${item.name} ${item.type} ${item.site} ${item.condition}`.toLowerCase().includes(text))
      && (!typeFilter || item.type === typeFilter)
      && (!statusFilter || item.status === statusFilter)
    ));
    if (!sort.key) return filtered;
    return [...filtered].sort((left, right) => {
      const comparison = String(left[sort.key] ?? '').localeCompare(
        String(right[sort.key] ?? ''),
        undefined,
        { numeric: true, sensitivity: 'base' },
      );
      return sort.direction === 'asc' ? comparison : -comparison;
    });
  }, [equipment, query, sort, statusFilter, typeFilter]);
  const selectedEquipment = filteredEquipment.find((item) => item.id === selectedId) || filteredEquipment[0];
  const badgeLabel = {
    loading: 'CONNECTING TO DATABASE',
    connected: 'DATABASE CONNECTED',
    partial: 'PARTIAL DATABASE DATA',
    offline: 'DATABASE OFFLINE',
  }[databaseStatus];
  const equipmentSourceLabel = getSourceLabel(equipmentSourceStatus);
  const fleetNote = equipmentSourceStatus !== 'connected'
    ? equipmentSourceStatus === 'loading'
      ? 'Connecting to the machinery register.'
      : 'Machinery records are unavailable because the database request failed.'
    : maintenanceSourceStatus === 'connected'
      ? 'Fleet and maintenance records are maintained in MongoDB.'
      : 'Machinery records are loaded from MongoDB; maintenance records are unavailable.';
  const toggleSort = (key) => setSort((current) => ({
    key,
    direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc',
  }));

  return (
    <ModulePage
      badgeLabel={badgeLabel}
      eyebrow="HARVESTER CONTROL / FLEET READINESS"
      title="Equipment Inventory"
      description="Track fleet condition, deployment and upcoming service requirements."
      stats={getFleetStats(equipment, maintenance)}
      actions={<ActionButton icon="plus" variant="primary" onClick={onAddEquipment}>Add Equipment</ActionButton>}
    >
      <Panel
        className="harvester-equipment-register"
        eyebrow={`FLEET REGISTER / ${equipmentSourceLabel}`}
        title="Registered Machinery"
        action={<span className="spice-record-count">{filteredEquipment.length} OF {equipment.length} UNITS</span>}
      >
        <div className="spice-toolbar harvester-equipment-toolbar">
          <SearchField value={query} onChange={setQuery} placeholder="Search ID, equipment or site" />
          <FilterSelect label="All machinery types" value={typeFilter} options={EQUIPMENT_TYPES} onChange={setTypeFilter} />
          <FilterSelect label="All statuses" value={statusFilter} options={EQUIPMENT_CONFIG.statusOptions} onChange={setStatusFilter} />
        </div>
        <div className="harvester-equipment-workspace">
          <DataTable
            columns={EQUIPMENT_COLUMNS}
            records={filteredEquipment}
            selectedId={selectedEquipment?.id}
            onSelect={(record) => setSelectedId(record.id)}
            onView={(record) => setSelectedId(record.id)}
            sortKey={sort.key}
            sortDirection={sort.direction}
            onSort={toggleSort}
            emptyMessage="No equipment matches the current search and filters."
          />
          <aside className="harvester-equipment-detail" aria-label="Selected equipment details">
            <Panel
              eyebrow={selectedEquipment ? `UNIT · ${selectedEquipment.id}` : 'UNIT DETAILS'}
              title={selectedEquipment?.name || 'Select equipment'}
              action={selectedEquipment && <StatusPill value={selectedEquipment.status} />}
            >
              {selectedEquipment ? (
                <>
                  <DetailList record={selectedEquipment} fields={EQUIPMENT_CONFIG.detailFields} />
                  <label className="spice-form-field module-status-control">
                    <span>Operational status</span>
                    <select
                      value={selectedEquipment.status}
                      onChange={(event) => onUpdateEquipmentStatus(selectedEquipment, event.target.value)}
                    >
                      {EQUIPMENT_CONFIG.statusOptions.map((status) => <option value={status} key={status}>{status}</option>)}
                    </select>
                  </label>
                  <div className="harvester-equipment-actions">
                    <ActionButton icon="assign" variant="secondary" onClick={() => onAssignEquipment(selectedEquipment)}>Assign Site</ActionButton>
                    <ActionButton icon="edit" variant="quiet" onClick={() => onEditEquipment(selectedEquipment)}>Edit Unit</ActionButton>
                  </div>
                </>
              ) : <p className="spice-empty-note">No equipment matches the selected filters.</p>}
            </Panel>
          </aside>
        </div>
        <p className="spice-table-note">{fleetNote}</p>
      </Panel>

      <div className="harvester-dashboard-grid">
        <Panel eyebrow="UTILIZATION / MONTHLY" title="Fleet Utilization Trend">
          <TrendChart data={UTILIZATION_TREND} label="Simulated machinery utilization across the last six months" />
          <p className="spice-table-note">Monthly values are illustrative and are not connected to live equipment telemetry.</p>
        </Panel>
        <UpcomingMaintenance
          records={maintenance}
          sourceStatus={maintenanceSourceStatus}
          onSchedule={onScheduleMaintenance}
          onEdit={onEditMaintenance}
        />
      </div>
    </ModulePage>
  );
}

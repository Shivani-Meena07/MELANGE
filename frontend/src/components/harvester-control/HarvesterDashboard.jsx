import React from 'react';
import { EQUIPMENT_CONFIG, UTILIZATION_TREND } from '../../data/harvesterControlDemo.js';
import { TrendChart } from '../spice-operations/SpiceCharts.jsx';
import { ActionButton, Panel, RecordsSection, StatusPill } from '../module-shared/ModuleSupport.jsx';

function getFleetStats(equipment, maintenance) {
  const operational = equipment.filter((item) => item.status === 'Operational');
  const due = maintenance.filter((item) => item.status !== 'Complete');
  const averageUtilization = operational.length
    ? Math.round(operational.reduce((total, item) => total + Number(item.utilization || 0), 0) / operational.length)
    : 0;

  return [
    { label: 'Machinery in Register', value: String(equipment.length), icon: 'machinery' },
    { label: 'Operational', value: String(operational.length), icon: 'operations', tone: 'green' },
    { label: 'Under Maintenance', value: String(equipment.filter((item) => item.status === 'Under Maintenance').length), icon: 'schedule', tone: 'red' },
    { label: 'Inactive', value: String(equipment.filter((item) => item.status === 'Inactive').length), icon: 'warning' },
    { label: 'Mean Active Utilization', value: `${averageUtilization}%`, icon: 'chart' },
    { label: 'Upcoming Service', value: String(due.length), icon: 'clock', tone: due.some((item) => item.status === 'Overdue') ? 'red' : undefined },
  ];
}

function formatScheduledDate(value) {
  const date = new Date(`${value}T00:00:00`);
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('en', { day: '2-digit', month: 'short', year: 'numeric' }).format(date);
}

function UpcomingMaintenance({ records, onSchedule, onEdit }) {
  const upcoming = records
    .filter((record) => record.status !== 'Complete')
    .sort((left, right) => left.scheduled.localeCompare(right.scheduled));

  return (
    <Panel
      eyebrow="SERVICE WINDOW / SIMULATION"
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
        <p className="spice-empty-note">No upcoming service is scheduled in the local register.</p>
      )}
      <p className="spice-table-note">{upcoming.length} simulated service records · completed work is retained in DUNE ARCHIVES.</p>
    </Panel>
  );
}

export default function HarvesterDashboard({
  equipment,
  maintenance,
  onAddEquipment,
  onEditEquipment,
  onAssignEquipment,
  onUpdateEquipmentStatus,
  onScheduleMaintenance,
  onEditMaintenance,
}) {
  return (
    <RecordsSection
      title="Machinery Allocation Dashboard"
      eyebrow="HARVESTER CONTROL / FLEET READINESS"
      description="Review the active machinery register, equipment utilization, site assignments, and upcoming service windows."
      records={equipment}
      config={EQUIPMENT_CONFIG}
      stats={getFleetStats(equipment, maintenance)}
      addLabel="Add Equipment"
      onAdd={onAddEquipment}
      onEdit={onEditEquipment}
      onAssign={onAssignEquipment}
      onUpdateStatus={onUpdateEquipmentStatus}
      note="Fleet records and controls are simulated locally. Historical maintenance records are maintained in DUNE ARCHIVES."
    >
      <div className="harvester-dashboard-grid">
        <Panel eyebrow="UTILIZATION / MONTHLY" title="Fleet Utilization Trend">
          <TrendChart data={UTILIZATION_TREND} label="Simulated machinery utilization across the last six months" />
          <p className="spice-table-note">Monthly values are illustrative and are not connected to live equipment telemetry.</p>
        </Panel>
        <UpcomingMaintenance
          records={maintenance}
          onSchedule={onScheduleMaintenance}
          onEdit={onEditMaintenance}
        />
      </div>
    </RecordsSection>
  );
}

import React from 'react';
import {
  ALLOCATION_CONFIG,
  EQUIPMENT_CONFIG,
  MAINTENANCE_CONFIG,
  MACHINERY_DISTRIBUTION,
  MACHINERY_STATS,
  UTILIZATION_TREND,
  WATER_ALLOCATION_CONFIG,
  WATER_TREND,
  WORKFORCE_CONFIG,
} from '../../data/harvesterControlDemo.js';
import { BarChart, DonutChart, TrendChart } from '../spice-operations/SpiceCharts.jsx';
import { ActionButton, ModulePage, Panel, QuickLinks, RecordsSection, StatusPill } from '../module-shared/ModuleSupport.jsx';
import SpiceIcon from '../spice-operations/SpiceIcon.jsx';

const ROUTES = { spice: 'extraction-planning', command: 'command-centre' };

function MachineryFieldVisual() {
  return (
    <Panel className="harvester-field-visual">
      <img src="/images/arrakis-background.png" alt="" />
      <div className="harvester-field-visual__shade" />
      <div className="harvester-field-visual__meta"><span>FIELD SYSTEMS / SIMULATION</span><span>NORTHERN DUNES · SECTOR 04</span></div>
      <svg viewBox="0 0 540 210" role="img" aria-label="Illustrated industrial spice harvester operating in a simulated Arrakis field">
        <path className="harvester-machine__dune" d="M0 161c83-24 137-9 200-24 86-21 134 2 209-17 42-11 79-14 131-29v119H0Z" />
        <path className="harvester-machine__body" d="M163 111h158l28 26H143l20-26Zm47-32h83l24 33h-121l14-33Zm-63 59h227v13H147z" />
        <path className="harvester-machine__glass" d="m220 85 25-2 18 28h-55l12-26Z" />
        <path className="harvester-machine__wheel" d="M180 136a19 19 0 1 0 38 0m83 0a19 19 0 1 0 38 0" />
        <path className="harvester-machine__arm" d="m349 111 46-20 39 6m-73 14 54-15" />
        <path className="harvester-machine__detail" d="M88 162h65m250-20 65-18M44 179c87-13 147 9 232-2s158-14 264-3" />
      </svg>
      <div className="harvester-field-visual__copy">
        <span>MACHINERY OPERATIONS PANEL</span>
        <h3>HARVESTER FLEET</h3>
        <p>OPERATIONAL READINESS · 18 UNITS REPORTING</p>
      </div>
      <div className="harvester-field-efficiency">
        <div><span>FLEET EFFICIENCY</span><strong>84%</strong></div>
        <span><i /></span>
      </div>
    </Panel>
  );
}

export function MachineryOverview({
  onNavigate,
  onRouteNavigate,
  onAddEquipment,
  onAllocateMachinery,
  onScheduleMaintenance,
}) {
  return (
    <ModulePage
      eyebrow="HARVESTER CONTROL / MACHINERY OVERVIEW"
      title="Machinery Command"
      description="Monitor extraction equipment readiness, utilization, and upcoming service requirements."
      stats={MACHINERY_STATS}
    >
      <div className="harvester-overview__hero">
        <MachineryFieldVisual />
        <Panel eyebrow="FLEET STATUS" title="Equipment Readiness">
          <DonutChart data={MACHINERY_DISTRIBUTION} value={75} centerLabel="OPERATIONAL" label="Simulated machinery fleet status: 18 operational, 4 under maintenance, 2 inactive" />
          <div className="harvester-attention"><SpiceIcon name="warning" size={16} /><span>5 machines require attention before the next shift.</span></div>
        </Panel>
      </div>
      <div className="harvester-overview__lower">
        <Panel eyebrow="UTILIZATION / MONTHLY" title="Fleet Utilization">
          <TrendChart data={UTILIZATION_TREND} label="Simulated machinery utilization over six months" />
        </Panel>
        <Panel eyebrow="QUICK ACTIONS" title="Field Control">
          <div className="harvester-quick-actions">
            <button type="button" onClick={onAddEquipment}><SpiceIcon name="plus" size={17} /><span>Add Equipment</span></button>
            <button type="button" onClick={onAllocateMachinery}><SpiceIcon name="assign" size={17} /><span>Allocate Machinery</span></button>
            <button type="button" onClick={() => onNavigate('allocation')}><SpiceIcon name="resources" size={17} /><span>View Resources</span></button>
            <button type="button" onClick={onScheduleMaintenance}><SpiceIcon name="schedule" size={17} /><span>Schedule Maintenance</span></button>
          </div>
        </Panel>
        <Panel eyebrow="FLEET UTILIZATION / TYPE" title="Active Equipment">
          <BarChart data={[{ label: 'HARV', value: 86 }, { label: 'CARRY', value: 72 }, { label: 'TRANS', value: 64 }, { label: 'DRILL', value: 58 }, { label: 'PROC', value: 77 }]} label="Simulated utilization by machinery type" />
        </Panel>
      </div>
      <QuickLinks
        title="Related Command Systems"
        links={[
          { label: 'SPICE OPERATIONS', route: ROUTES.spice, icon: 'operations' },
          { label: 'IMPERIAL COMMAND', route: ROUTES.command, icon: 'overview' },
        ]}
        onNavigate={onRouteNavigate}
      />
    </ModulePage>
  );
}

export function EquipmentInventory({ records, onAdd, onEdit, onAssign, onUpdateStatus }) {
  return (
    <RecordsSection
      title="Equipment Inventory"
      eyebrow="HARVESTER CONTROL / FLEET REGISTER"
      description="Search and manage harvesters, carryalls, transport, drilling, processing, and support equipment."
      records={records}
      config={EQUIPMENT_CONFIG}
      addLabel="Add Equipment"
      onAdd={onAdd}
      onEdit={onEdit}
      onAssign={onAssign}
      onUpdateStatus={onUpdateStatus}
      note="The fleet inventory is a representative fictional sample; fleet-level totals are shown on the overview."
    />
  );
}

export function ResourceAllocation({ records, onAdd, onEdit, onAssign, onUpdateStatus }) {
  return (
    <RecordsSection
      title="Resource Allocation"
      eyebrow="HARVESTER CONTROL / ALLOCATION LEDGER"
      description="Compare operation requirements with allocated and remaining resource capacity by extraction site."
      records={records}
      config={ALLOCATION_CONFIG}
      addLabel="Allocate Resources"
      onAdd={onAdd}
      onEdit={onEdit}
      onAssign={onAssign}
      onUpdateStatus={onUpdateStatus}
      note="Reassign a site or edit its quantities to reflect local allocation planning."
    />
  );
}

const WATER_STAT_ITEMS = (water) => [
  { label: 'Total Water Reserves', value: `${water.total.toLocaleString()} L`, icon: 'water' },
  { label: 'Available Water', value: `${water.available.toLocaleString()} L`, icon: 'resources' },
  { label: 'Reserved Water', value: `${water.reserved.toLocaleString()} L`, icon: 'schedule' },
  { label: 'Current Consumption', value: `${water.consumption.toLocaleString()} L`, icon: 'pulse' },
  { label: 'Estimated Remaining', value: `${(water.total / Math.max(1, water.dailyRate)).toFixed(1)} days`, icon: 'clock' },
  { label: 'Daily Consumption Rate', value: `${water.dailyRate.toLocaleString()} L`, icon: 'chart' },
];

export function WaterManagement({
  records,
  water,
  onAdd,
  onEdit,
  onAssign,
  onUpdateStatus,
  onReserveChange,
  onReplenish,
  onThresholdChange,
}) {
  const warning = water.available < water.warningThreshold;
  return (
    <RecordsSection
      title="Water Management"
      eyebrow="HARVESTER CONTROL / WATER RESERVES"
      description="Track reserve capacity, consumption, replenishment status, and local allocations by extraction site."
      records={records}
      config={WATER_ALLOCATION_CONFIG}
      stats={WATER_STAT_ITEMS(water)}
      addLabel="Allocate Water"
      onAdd={onAdd}
      onEdit={onEdit}
      onAssign={onAssign}
      onUpdateStatus={onUpdateStatus}
      actions={
        <>
          <ActionButton icon="edit" variant="secondary" onClick={onReserveChange}>Update Reserves</ActionButton>
          <ActionButton icon="plus" variant="primary" onClick={onReplenish}>Simulate Replenishment</ActionButton>
        </>
      }
      note="Water consumption and replenishment values are simulated; no live utility is connected."
    >
      <div className="harvester-water-summary">
        <Panel eyebrow="RESERVE DISTRIBUTION" title="Water Reserve Status">
          <DonutChart
            data={[
              { label: 'Available', value: Math.round((water.available / Math.max(1, water.total)) * 100), tone: 'extracted' },
              { label: 'Reserved', value: Math.round((water.reserved / Math.max(1, water.total)) * 100), tone: 'available' },
              { label: 'Consumed', value: Math.max(0, 100 - Math.round((water.available / Math.max(1, water.total)) * 100) - Math.round((water.reserved / Math.max(1, water.total)) * 100)), tone: 'reserved' },
            ]}
            value={Math.round((water.available / Math.max(1, water.total)) * 100)}
            centerLabel="AVAILABLE"
            label="Simulated available and reserved water distribution"
          />
          {warning && <p className="harvester-water-warning"><SpiceIcon name="warning" size={16} />Available reserves are below the configured warning threshold.</p>}
          <label className="harvester-threshold">
            <span>Low-water warning threshold (L)</span>
            <input type="number" min="0" value={water.warningThreshold} onChange={(event) => onThresholdChange(Number(event.target.value))} />
          </label>
        </Panel>
        <Panel eyebrow="CONSUMPTION / MONTHLY" title="Water Use Trend">
          <TrendChart data={WATER_TREND} label="Simulated monthly water consumption" />
          <p className="spice-table-note">Replenishment status: <StatusPill value={water.lastReplenishment || 'Monitoring'} /></p>
        </Panel>
      </div>
    </RecordsSection>
  );
}

export function WorkforceManagement({ records, onAdd, onEdit, onAssign, onUpdateStatus }) {
  const stats = [
    { label: 'Total Personnel', value: '148', icon: 'personnel' },
    { label: 'On Duty', value: '96', icon: 'operations', tone: 'green' },
    { label: 'Off Duty', value: '40', icon: 'clock' },
    { label: 'Unavailable', value: '12', icon: 'warning', tone: 'red' },
  ];
  return (
    <RecordsSection
      title="Workforce Management"
      eyebrow="HARVESTER CONTROL / FIELD PERSONNEL"
      description="Maintain local workforce assignments, shift schedules, and availability."
      records={records}
      config={WORKFORCE_CONFIG}
      stats={stats}
      addLabel="Add Personnel"
      onAdd={onAdd}
      onEdit={onEdit}
      onAssign={onAssign}
      onUpdateStatus={onUpdateStatus}
      note="Showing a fictional workforce directory sample; total personnel count represents the wider demo operation."
    />
  );
}

export function MaintenanceSchedule({ records, onAdd, onEdit, onUpdateStatus, onMarkComplete }) {
  const stats = [
    { label: 'Upcoming', value: String(records.filter((record) => record.status === 'Scheduled').length), icon: 'clock' },
    { label: 'Overdue', value: String(records.filter((record) => record.status === 'Overdue').length), icon: 'warning', tone: 'red' },
    { label: 'In Progress', value: String(records.filter((record) => record.status === 'In Progress').length), icon: 'machinery' },
    { label: 'Completed', value: String(records.filter((record) => record.status === 'Complete').length), icon: 'operations', tone: 'green' },
  ];
  return (
    <RecordsSection
      title="Maintenance Schedule"
      eyebrow="HARVESTER CONTROL / SERVICE TIMELINE"
      description="Review upcoming, overdue, completed, and critical fleet service records."
      records={records}
      config={MAINTENANCE_CONFIG}
      stats={stats}
      addLabel="Schedule Maintenance"
      onAdd={onAdd}
      onEdit={onEdit}
      onUpdateStatus={onUpdateStatus}
      detailActions={[
        {
          label: 'Mark Complete',
          icon: 'check',
          variant: 'primary',
          disabled: (record) => record.status === 'Complete',
          onClick: onMarkComplete,
        },
      ]}
      note="Maintenance entries are simulated and remain local to this browser session."
    />
  );
}


import React, { useMemo, useState } from 'react';
import {
  WATER_ALLOCATION_CONFIG,
  WATER_MONTHLY_TREND,
  WATER_RESERVE_FIELDS,
  WATER_RESERVE_INITIAL,
  WATER_SITE_ALLOCATIONS,
  WATER_SITE_CONSUMPTION,
  WATER_STORAGE_TANKS,
} from '../../data/waterReservesDemo.js';
import { BarChart, DonutChart, HorizontalBarChart, TrendChart } from '../spice-operations/SpiceCharts.jsx';
import { DataTable, DetailList, FilterSelect, SearchField } from '../spice-operations/SpiceTable.jsx';
import { ActionButton, ModulePage, Panel, StatusPill } from '../module-shared/ModuleSupport.jsx';
import { RecordFormDialog } from '../module-shared/ModuleSupport.jsx';
import SpiceOperationsLayout from '../spice-operations/SpiceOperationsLayout.jsx';
import '../../styles/water-reserves.css';

const RESERVE_STATUS_OPTIONS = ['Active', 'Planned', 'Restricted'];

function nextAllocationId(records) {
  const max = records.reduce((highest, record) => {
    const match = String(record.id).match(/(\d+)$/);
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 30);
  return `WAL-${String(max + 1).padStart(3, '0')}`;
}

function ReserveStatus({ water }) {
  const availableShare = Math.round((water.available / Math.max(1, water.total)) * 100);
  const reservedShare = Math.max(0, 100 - availableShare);
  return (
    <div className="water-reserves-status">
      <DonutChart
        data={[
          { label: 'Available', value: availableShare, tone: 'extracted' },
          { label: 'Reserved', value: reservedShare, tone: 'available' },
        ]}
        value={availableShare}
        centerLabel="AVAILABLE"
        label={`Simulated water reserve position: ${availableShare} percent available and ${reservedShare} percent allocated`}
      />
      <div className="water-reserves-status__facts">
        <div><span>Reserve capacity</span><strong>{water.total.toLocaleString()} L</strong></div>
        <div><span>Available for allocation</span><strong>{water.available.toLocaleString()} L</strong></div>
        <div><span>Reserved for sites</span><strong>{water.reserved.toLocaleString()} L</strong></div>
        <div><span>Supply at current daily use</span><strong>{(water.available / Math.max(1, water.dailyRate)).toFixed(1)} days</strong></div>
        <p>Illustrative reserve ledger · local demo data</p>
      </div>
    </div>
  );
}

function StorageLevels() {
  return (
    <div className="water-storage-levels">
      {WATER_STORAGE_TANKS.map((tank) => {
        const level = Math.round((tank.volume / tank.capacity) * 100);
        return (
          <article key={tank.id}>
            <div className="water-storage-levels__heading">
              <div><strong>{tank.name}</strong><span>{tank.region} · {tank.id}</span></div>
              <StatusPill value={tank.status} />
            </div>
            <div className="water-storage-levels__meter" role="progressbar" aria-label={`${tank.name} storage level`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={level}>
              <i style={{ width: `${level}%` }} />
            </div>
            <div className="water-storage-levels__readout">
              <strong>{tank.volume.toLocaleString()} L</strong>
              <span>{level}% of {tank.capacity.toLocaleString()} L capacity</span>
            </div>
          </article>
        );
      })}
    </div>
  );
}

function ReserveAlert({ water }) {
  const low = water.available < water.warningThreshold;
  return (
    <div className={`water-reserve-alert${low ? ' water-reserve-alert--low' : ''}`} role="status">
      <span className="water-reserve-alert__signal" />
      <div>
        <strong>{low ? 'Available reserves below caution threshold' : 'Available reserves within configured threshold'}</strong>
        <span>{water.available.toLocaleString()} L available · warning level {water.warningThreshold.toLocaleString()} L</span>
      </div>
      <StatusPill value={low ? 'Low' : 'Stable'} />
    </div>
  );
}

function WaterAllocationsPanel({ records, onEdit, onUpdateStatus, onAdd }) {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [selectedId, setSelectedId] = useState(records[0]?.id || null);
  const filtered = useMemo(() => {
    const text = query.trim().toLowerCase();
    return records.filter((record) => (
      (!text || `${record.id} ${record.site}`.toLowerCase().includes(text))
      && (!statusFilter || record.status === statusFilter)
    ));
  }, [query, records, statusFilter]);
  const selected = filtered.find((record) => record.id === selectedId) || filtered[0];

  return (
    <div className="water-allocation-layout">
      <Panel
        className="water-allocation-register"
        eyebrow="SITE DISTRIBUTION / SIMULATED"
        title="Water Allocation Register"
        action={<ActionButton icon="plus" variant="primary" onClick={onAdd}>Add Allocation</ActionButton>}
      >
        <div className="spice-toolbar">
          <SearchField value={query} onChange={setQuery} placeholder={WATER_ALLOCATION_CONFIG.searchPlaceholder} />
          <FilterSelect label="All statuses" value={statusFilter} options={RESERVE_STATUS_OPTIONS} onChange={setStatusFilter} />
        </div>
        <DataTable
          columns={WATER_ALLOCATION_CONFIG.columns}
          records={filtered}
          selectedId={selected?.id}
          onSelect={(record) => setSelectedId(record.id)}
          onView={(record) => setSelectedId(record.id)}
          onEdit={onEdit}
          emptyMessage="No water allocation records match these filters."
        />
        <p className="spice-table-note">Site-level allocation and consumption are simulated demo values.</p>
      </Panel>

      <Panel className="water-allocation-detail" eyebrow="SELECTED SITE" title={selected?.site || 'Allocation Details'}>
        {selected ? (
          <>
            <span className="spice-detail-panel__id">{selected.id}</span>
            <DetailList record={selected} fields={WATER_ALLOCATION_CONFIG.detailFields} />
            <label className="spice-form-field module-status-control">
              <span>Allocation status</span>
              <select value={selected.status} onChange={(event) => onUpdateStatus(selected, event.target.value)}>
                {RESERVE_STATUS_OPTIONS.map((status) => <option value={status} key={status}>{status}</option>)}
              </select>
            </label>
            <ActionButton icon="edit" variant="secondary" onClick={() => onEdit(selected)}>Edit Allocation</ActionButton>
          </>
        ) : <p className="spice-empty-note">Select an allocation to review site usage.</p>}
      </Panel>
    </div>
  );
}

export default function WaterReserves({ onBack }) {
  const [water, setWater] = useState({ ...WATER_RESERVE_INITIAL });
  const [allocations, setAllocations] = useState(() => WATER_SITE_ALLOCATIONS.map((record) => ({ ...record })));
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState('');

  const notify = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 4000);
  };
  const stats = [
    { label: 'Total Water Reserves', value: `${water.total.toLocaleString()} L`, icon: 'water' },
    { label: 'Available Water', value: `${water.available.toLocaleString()} L`, icon: 'resources', tone: water.available < water.warningThreshold ? 'red' : 'green' },
    { label: 'Water Consumed Today', value: `${water.consumedToday.toLocaleString()} L`, icon: 'pulse' },
    { label: 'Reserved / Allocated', value: `${water.reserved.toLocaleString()} L`, icon: 'schedule' },
  ];

  const openReserveForm = () => setModal({
    type: 'reserves',
    fields: WATER_RESERVE_FIELDS,
    initialValues: Object.fromEntries(Object.entries(water).filter(([key]) => WATER_RESERVE_FIELDS.some((field) => field.key === key)).map(([key, value]) => [key, String(value)])),
  });
  const openAllocationForm = (record = null) => setModal({
    type: 'allocation',
    record,
    fields: WATER_ALLOCATION_CONFIG.fields,
    initialValues: record
      ? { ...record }
      : {
        id: nextAllocationId(allocations),
        site: WATER_ALLOCATION_CONFIG.fields.find((field) => field.key === 'site').options[0],
        allocated: '0',
        consumed: '0',
        status: 'Planned',
      },
  });
  const saveReserves = (values) => {
    const next = Object.fromEntries(Object.entries(values).map(([key, value]) => [key, Number(value)]));
    if (next.available + next.reserved > next.total) {
      return 'Available and reserved water cannot exceed total reserve capacity.';
    }
    if (next.consumedToday > next.total) {
      return 'Water consumed today cannot exceed total reserve capacity.';
    }
    setWater((current) => ({ ...current, ...next }));
    notify('Reserve figures updated in the local demo ledger.');
    return undefined;
  };
  const saveAllocation = (values) => {
    const next = Object.fromEntries(Object.entries(values).map(([key, value]) => (
      ['allocated', 'consumed'].includes(key) ? [key, Number(value)] : [key, value]
    )));
    if (next.consumed > next.allocated) return 'Site consumption cannot exceed allocated water.';
    const duplicate = allocations.some((record) => record.id === next.id && record.id !== modal.record?.id);
    if (duplicate) return `An allocation with ID ${next.id} already exists.`;
    setAllocations((current) => modal.record
      ? current.map((record) => record.id === modal.record.id ? next : record)
      : [next, ...current]);
    notify(`${modal.record ? 'Updated' : 'Added'} ${next.id} in this local demo.`);
    return undefined;
  };
  const updateAllocationStatus = (record, status) => {
    setAllocations((current) => current.map((item) => item.id === record.id ? { ...item, status } : item));
    notify(`${record.id} status changed to ${status}.`);
  };
  const replenish = () => {
    setWater((current) => ({ ...current, total: current.total + 1500, available: current.available + 1500 }));
    notify('A simulated 1,500 L replenishment was added to available reserves.');
  };
  const setThreshold = (value) => {
    setWater((current) => ({ ...current, warningThreshold: Math.max(0, value) }));
  };

  return (
    <SpiceOperationsLayout
      className="water-reserves"
      moduleName="WATER RESERVES"
      moduleSubtitle="Water Resource Management"
      brandCaption="RESOURCE INTELLIGENCE"
      onBack={onBack}
      notice={notice}
      showSidebar={false}
    >
      <ModulePage
        eyebrow="WATER RESERVES / RESOURCE MANAGEMENT"
        title="Water Supply & Distribution"
        description="Monitor the illustrative water reserve, storage capacity, consumption, and site allocations across Arrakis."
        stats={stats}
        actions={
          <>
            <ActionButton icon="edit" variant="secondary" onClick={openReserveForm}>Update Reserves</ActionButton>
            <ActionButton icon="plus" variant="primary" onClick={replenish}>Simulate Replenishment</ActionButton>
          </>
        }
      >
        <ReserveAlert water={water} />

        <div className="water-reserves-primary">
          <Panel eyebrow="TOTAL / AVAILABLE / RESERVED" title="Reserve Position">
            <ReserveStatus water={water} />
          </Panel>
          <Panel eyebrow="STORAGE NETWORK / SIMULATION" title="Reservoir Levels">
            <StorageLevels />
          </Panel>
        </div>

        <div className="water-reserves-analytics">
          <Panel eyebrow="CONSUMPTION HISTORY / INDEX" title="Monthly Water Use">
            <TrendChart data={WATER_MONTHLY_TREND} label="Simulated monthly water consumption trend index" />
            <p className="spice-table-note">Historical trend is an illustrative index, not connected to a live utility service.</p>
          </Panel>
          <Panel eyebrow="SITE CONSUMPTION / INDEX" title="Usage by Extraction Region">
            <HorizontalBarChart data={WATER_SITE_CONSUMPTION} label="Simulated water consumption index by extraction region" />
            <p className="spice-table-note">Daily measured use: {water.consumedToday.toLocaleString()} L · planned rate: {water.dailyRate.toLocaleString()} L/day.</p>
          </Panel>
          <Panel eyebrow="CONSUMPTION COMPARISON / DEMO" title="Daily Water Draw">
            <BarChart
              data={[
                { label: 'USED', value: Math.min(100, Math.round((water.consumedToday / Math.max(1, water.dailyRate)) * 100)) },
                { label: 'PLAN', value: 100 },
              ]}
              label="Simulated daily water use compared to planned consumption"
            />
            <label className="water-threshold-control">
              <span>Low reserve alert threshold</span>
              <input type="number" min="0" value={water.warningThreshold} onChange={(event) => setThreshold(Number(event.target.value))} />
              <small>litres · local display preference</small>
            </label>
          </Panel>
        </div>

        <WaterAllocationsPanel
          records={allocations}
          onAdd={() => openAllocationForm()}
          onEdit={openAllocationForm}
          onUpdateStatus={updateAllocationStatus}
        />
      </ModulePage>
      {modal && (
        <RecordFormDialog
          key={`${modal.type}-${modal.record?.id || 'new'}`}
          title={modal.type === 'reserves' ? 'Update Water Reserves' : `${modal.record ? 'Edit' : 'Add'} Water Allocation`}
          fields={modal.fields}
          initialValues={modal.initialValues}
          onClose={() => setModal(null)}
          onSave={modal.type === 'reserves' ? saveReserves : saveAllocation}
          submitLabel={modal.type === 'reserves' ? 'Update Reserves' : modal.record ? 'Save Changes' : 'Add Allocation'}
          lockedKeys={modal.record ? ['id'] : []}
        />
      )}
    </SpiceOperationsLayout>
  );
}

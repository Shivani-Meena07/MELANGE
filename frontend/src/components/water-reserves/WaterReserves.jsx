import React, { useEffect, useMemo, useState } from 'react';
import {
  WATER_ALLOCATION_CONFIG,
  WATER_MONTHLY_TREND,
  WATER_RESERVE_FIELDS,
  WATER_RESERVE_INITIAL,
  WATER_SITE_ALLOCATIONS,
  WATER_STORAGE_TANKS,
} from '../../data/waterReservesDemo.js';

import {
  getWaterSummary,
  updateWaterSummary,
  getWaterAllocations,
  createWaterAllocation,
  updateWaterAllocation,
  updateWaterAllocationStatus,
  getWaterTanks,
} from '../../services/api.js';

import { DonutChart, TrendChart } from '../spice-operations/SpiceCharts.jsx';
import { DataTable, DetailList, FilterSelect, SearchField } from '../spice-operations/SpiceTable.jsx';
import { ActionButton, ModulePage, Panel, StatusPill } from '../module-shared/ModuleSupport.jsx';
import { RecordFormDialog } from '../module-shared/ModuleSupport.jsx';
import SpiceOperationsLayout from '../spice-operations/SpiceOperationsLayout.jsx';
import '../../styles/water-reserves.css';

const RESERVE_STATUS_OPTIONS = ['Active', 'Planned', 'Restricted'];

function getSourceLabel(status) {
  if (status === 'connected') return 'DATABASE';
  if (status === 'loading') return 'CONNECTING · DEMO PREVIEW';
  return 'LOCAL DEMO FALLBACK';
}

function nextAllocationId(records) {
  const max = records.reduce((highest, record) => {
    const match = String(record.id).match(/(\d+)$/);
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 30);
  return `WAL-${String(max + 1).padStart(3, '0')}`;
}

function ReserveStatus({ water, onThresholdChange }) {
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
        label={`Water reserve position: ${availableShare} percent available and ${reservedShare} percent allocated`}
      />
      <div className="water-reserves-status__facts">
        <div><span>Reserve capacity</span><strong>{water.total.toLocaleString()} L</strong></div>
        <div><span>Reserved for sites</span><strong>{water.reserved.toLocaleString()} L</strong></div>
        <div><span>Supply at current daily use</span><strong>{(water.available / Math.max(1, water.dailyRate)).toFixed(1)} days</strong></div>
        <label className="water-threshold-control">
          <span>Low reserve alert threshold</span>
          <input
            type="number"
            min="0"
            value={water.warningThreshold}
            onChange={(event) => onThresholdChange(Number(event.target.value))}
          />
          <small>litres · local display preference</small>
        </label>
      </div>
    </div>
  );
}

function StorageLevels({ tanks }) {
  return (
    <div className="water-storage-levels">
      {tanks.map((tank) => {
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

function WaterAllocationsPanel({
  records,
  sourceStatus,
  onEdit,
  onUpdateStatus,
  onAdd,
}) {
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
  const sourceLabel = getSourceLabel(sourceStatus);

  return (
    <div className="water-allocation-layout">
      <Panel
        className="water-allocation-register"
        eyebrow={`SITE DISTRIBUTION / ${sourceLabel}`}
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
        <p className="spice-table-note">
          {sourceStatus === 'connected'
            ? 'Site-level allocation and consumption are maintained in MongoDB.'
            : sourceStatus === 'loading'
              ? 'Local demo allocations are a temporary preview while database records load.'
              : 'Local demo allocations are shown because database records are unavailable.'}
        </p>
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
  const [tanks, setTanks] = useState(() => WATER_STORAGE_TANKS.map((tank) => ({ ...tank })));
  const [dataStatus, setDataStatus] = useState('loading');
  const [waterSources, setWaterSources] = useState({
    summary: 'loading',
    allocations: 'loading',
    tanks: 'loading',
  });

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(''), 4000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const notify = (message) => {
    setNotice(message);
  };

  useEffect(() => {
  let active = true;

  async function loadWaterData() {
    const [summaryResult, allocationsResult, tanksResult] =
      await Promise.allSettled([
        getWaterSummary(),
        getWaterAllocations(),
        getWaterTanks(),
      ]);

    if (!active) return;

    const failures = [];
    let loadedCollections = 0;

    if (summaryResult.status === 'fulfilled') {
      loadedCollections += 1;
      setWater(summaryResult.value);
    } else {
      failures.push(`Water summary loading failed: ${summaryResult.reason.message}`);
    }

    if (allocationsResult.status === 'fulfilled') {
      loadedCollections += 1;
      setAllocations(allocationsResult.value);
    } else {
      failures.push(`Water allocations loading failed: ${allocationsResult.reason.message}`);
    }

    if (tanksResult.status === 'fulfilled') {
      loadedCollections += 1;
      setTanks(tanksResult.value);
    } else {
      failures.push(`Water tanks loading failed: ${tanksResult.reason.message}`);
    }

    setDataStatus(
      loadedCollections === 3
        ? 'connected'
        : loadedCollections > 0
          ? 'partial'
          : 'offline'
    );
    setWaterSources({
      summary: summaryResult.status === 'fulfilled' ? 'connected' : 'offline',
      allocations: allocationsResult.status === 'fulfilled' ? 'connected' : 'offline',
      tanks: tanksResult.status === 'fulfilled' ? 'connected' : 'offline',
    });
    setNotice(
      failures.length
        ? failures.join(' ')
        : 'Water reserves, allocations and tanks loaded from MongoDB.'
    );
  }

  loadWaterData();

  return () => {
    active = false;
  };
}, []);

  const stats = [
    { label: 'Available Water', value: `${water.available.toLocaleString()} L`, icon: 'resources', tone: water.available < water.warningThreshold ? 'red' : 'green' },
    { label: 'Water Consumed Today', value: `${water.consumedToday.toLocaleString()} L`, icon: 'pulse' },
    { label: 'Active Site Allocations', value: String(allocations.filter((record) => record.status === 'Active').length), icon: 'sites' },
  ];
  const badgeLabel = {
    loading: 'CONNECTING · DEMO PREVIEW',
    connected: 'DATABASE CONNECTED',
    partial: 'PARTIAL DATA · DEMO FALLBACK',
    offline: 'DATABASE OFFLINE · DEMO DATA',
  }[dataStatus];
  const tanksSourceLabel = getSourceLabel(waterSources.tanks);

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
const saveReserves = async (values) => {
  const next = Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, Number(value)])
  );

  next.warningThreshold = water.warningThreshold;

  if (next.available + next.reserved > next.total) {
    return 'Available and reserved water cannot exceed total reserve capacity.';
  }

  if (next.consumedToday > next.total) {
    return 'Water consumed today cannot exceed total reserve capacity.';
  }

  try {
    await updateWaterSummary(next);
    setWater((current) => ({ ...current, ...next }));
    notify('Water reserve figures updated successfully in MongoDB.');
    return undefined;
  } catch (error) {
    return error.message;
  }
};
const saveAllocation = async (values) => {
  const next = Object.fromEntries(
    Object.entries(values).map(([key, value]) => (
      ['allocated', 'consumed'].includes(key)
        ? [key, Number(value)]
        : [key, value]
    ))
  );

  if (next.consumed > next.allocated) {
    return 'Site consumption cannot exceed allocated water.';
  }

  const duplicate = allocations.some(
    (record) => record.id === next.id && record.id !== modal.record?.id
  );

  if (duplicate) {
    return `An allocation with ID ${next.id} already exists.`;
  }

  try {
    if (modal.record) {
      await updateWaterAllocation(modal.record.id, next);

      setAllocations((current) =>
        current.map((record) =>
          record.id === modal.record.id ? next : record
        )
      );
    } else {
      const result = await createWaterAllocation(next);
      const savedAllocation = result.allocation || next;

      setAllocations((current) => [savedAllocation, ...current]);
    }

    notify(
      `${modal.record ? 'Updated' : 'Added'} ${next.id} successfully in MongoDB.`
    );

    return undefined;
  } catch (error) {
    return error.message;
  }
};
const updateAllocationStatus = async (record, status) => {
  try {
    await updateWaterAllocationStatus(record.id, status);

    setAllocations((current) =>
      current.map((item) =>
        item.id === record.id ? { ...item, status } : item
      )
    );

    notify(`${record.id} status updated successfully in MongoDB.`);
  } catch (error) {
    notify(`Status update failed: ${error.message}`);
  }
};
const replenish = async () => {
  const next = {
    ...water,
    total: water.total + 1500,
    available: water.available + 1500,
  };

  try {
    await updateWaterSummary(next);
    setWater(next);
    notify('1,500 L replenishment saved successfully in MongoDB.');
  } catch (error) {
    notify(`Replenishment failed: ${error.message}`);
  }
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
      notice={dataStatus === 'loading' ? 'Loading water resources from database...' : notice}
      showSidebar={false}
    >
      <ModulePage
        eyebrow="WATER RESERVES / RESOURCE MANAGEMENT"
        badgeLabel={badgeLabel}
        title="Water Reserve Network"
        description="Monitor water reserves, storage capacity, consumption, and site allocations across Arrakis."
        stats={stats}
        actions={
          <>
            <ActionButton icon="edit" variant="secondary" onClick={openReserveForm}>Update Reserves</ActionButton>
            <ActionButton icon="plus" variant="primary" onClick={replenish}>Record 1,500 L Replenishment</ActionButton>
          </>
        }
      >
        <ReserveAlert water={water} />

        <div className="water-reserves-primary">
          <Panel eyebrow={`TOTAL / AVAILABLE / RESERVED / ${getSourceLabel(waterSources.summary)}`} title="Reserve Position">
            <ReserveStatus water={water} onThresholdChange={setThreshold} />
          </Panel>
          <Panel eyebrow={`STORAGE NETWORK / ${tanksSourceLabel}`} title="Reservoir Levels">
            <StorageLevels tanks={tanks} />
          </Panel>
        </div>

        <div className="water-reserves-secondary">
          <Panel eyebrow="CONSUMPTION HISTORY / INDEX" title="Monthly Water Use">
            <TrendChart data={WATER_MONTHLY_TREND} label="Simulated monthly water consumption trend index" />
            <p className="spice-table-note">Historical trend is an illustrative index, not connected to a live utility service.</p>
          </Panel>
          <WaterAllocationsPanel
            records={allocations}
            sourceStatus={waterSources.allocations}
            onAdd={() => openAllocationForm()}
            onEdit={openAllocationForm}
            onUpdateStatus={updateAllocationStatus}
          />
        </div>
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

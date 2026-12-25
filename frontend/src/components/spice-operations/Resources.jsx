import React, { useMemo, useState } from 'react';
import {
  RESOURCE_DISTRIBUTION,
  RESOURCE_STOCK,
  RESOURCE_SUMMARY,
  RESOURCE_TYPES,
  WEEKLY_WATER,
  WATER_STATUS,
} from '../../data/spiceOperationsDemo.js';
import SpiceIcon from './SpiceIcon.jsx';
import { DonutChart, TrendChart } from './SpiceCharts.jsx';
import {
  ActionButton,
  Panel,
  SectionHeading,
  StatGrid,
  StatusPill,
} from './SpiceUi.jsx';
import { DataTable, FilterSelect } from './SpiceTable.jsx';

const ALLOCATION_COLUMNS = [
  { key: 'id', label: 'Allocation ID' },
  { key: 'resource', label: 'Resource Type' },
  { key: 'available', label: 'Available' },
  { key: 'allocated', label: 'Allocated' },
  { key: 'remaining', label: 'Remaining' },
  { key: 'site', label: 'Assigned Site' },
  { key: 'status', label: 'Status', variant: 'status' },
];

function WaterStatus() {
  return (
    <Panel
      className="spice-water-panel"
      eyebrow="WATER SECURITY / SIMULATION"
      title="Water Management"
      action={<SpiceIcon className="spice-water-panel__icon" name="water" size={23} />}
    >
      <dl className="spice-water-list">
        {WATER_STATUS.map((item) => (
          <div key={item.label}>
            <dt>{item.label}</dt>
            <dd>{item.value}</dd>
          </div>
        ))}
      </dl>
      <div className="spice-water-meter">
        <div><span>REPLENISHMENT READINESS</span><strong>86%</strong></div>
        <span className="spice-water-meter__track"><span /></span>
      </div>
      <p className="spice-low-water-alert">
        <SpiceIcon name="warning" size={16} />
        LOW WATER ALERT · Central Basin reserve is below its planning threshold.
      </p>
    </Panel>
  );
}

function AllocationTable({ records, onView, onAllocate }) {
  const [filter, setFilter] = useState('');
  const filtered = useMemo(
    () => records.filter((record) => !filter || record.resource === filter),
    [filter, records],
  );
  const selectedRecord = records[0];

  return (
    <Panel
      className="spice-allocation-panel"
      eyebrow="LOCAL DEMO LEDGER"
      title="Resource Allocation"
      action={
        <ActionButton icon="plus" variant="primary" onClick={onAllocate}>
          Allocate Resources
        </ActionButton>
      }
    >
      <div className="spice-toolbar">
        <FilterSelect
          label="All resource types"
          value={filter}
          options={RESOURCE_TYPES}
          onChange={setFilter}
        />
        <span className="spice-record-count">{filtered.length} ALLOCATIONS</span>
      </div>
      <DataTable
        columns={ALLOCATION_COLUMNS}
        records={filtered}
        onView={onView}
      />
      {selectedRecord && (
        <p className="spice-table-note">
          <StatusPill value="Simulated" /> Allocation records are local demo values only.
        </p>
      )}
    </Panel>
  );
}

export default function Resources({
  allocations,
  onAllocate,
  onViewAllocation,
}) {
  return (
    <div className="spice-section-page spice-resources">
      <SectionHeading
        eyebrow="SUPPLY & RESERVES / SIMULATION"
        title="Resource Inventory"
        description="Monitor spice reserves, water security, and planned site allocations."
      />
      <StatGrid items={RESOURCE_SUMMARY} />

      <div className="spice-resource-overview">
        <Panel
          className="spice-spice-inventory"
          eyebrow="SPICE RESERVES"
          title="Inventory Distribution"
          action={<span className="spice-inline-value">24.6M TONS TOTAL</span>}
        >
          <div className="spice-spice-inventory__body">
            <DonutChart
              data={RESOURCE_DISTRIBUTION}
              value={72}
              centerLabel="EXTRACTED"
              label="Simulated spice inventory distribution"
            />
            <dl className="spice-stock-list">
              {RESOURCE_STOCK.map((item) => (
                <div key={item.label}>
                  <dt>{item.label}</dt>
                  <dd>{item.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Panel>
        <WaterStatus />
      </div>

      <Panel className="spice-resource-trend" eyebrow="WATER CONSUMPTION / SIMULATION" title="Weekly Water Use">
        <TrendChart data={WEEKLY_WATER} label="Simulated water consumption from Monday to Sunday" />
      </Panel>
      <AllocationTable
        records={allocations}
        onView={onViewAllocation}
        onAllocate={onAllocate}
      />
    </div>
  );
}

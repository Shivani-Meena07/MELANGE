import React, { useCallback, useEffect, useState } from 'react';
import {
  ALLOCATION_CONFIG,
  ALLOCATION_RECORDS,
  EQUIPMENT_CONFIG,
  EQUIPMENT_RECORDS,
  HARVESTER_SECTIONS,
  MAINTENANCE_CONFIG,
  MAINTENANCE_RECORDS,
  SITE_OPTIONS,
  WATER_ALLOCATION_CONFIG,
  WATER_ALLOCATIONS,
  WATER_INITIAL,
  WATER_RESERVE_FIELDS,
  WORKFORCE_CONFIG,
  WORKFORCE_RECORDS,
} from '../../data/harvesterControlDemo.js';
import SpiceOperationsLayout from '../spice-operations/SpiceOperationsLayout.jsx';
import { RecordFormDialog } from '../module-shared/ModuleSupport.jsx';
import {
  EquipmentInventory,
  MachineryOverview,
  MaintenanceSchedule,
  ResourceAllocation,
  WaterManagement,
  WorkforceManagement,
} from './HarvesterSections.jsx';
import '../../styles/harvester-control.css';

const COLLECTIONS = {
  equipment: { config: EQUIPMENT_CONFIG, initial: EQUIPMENT_RECORDS, prefix: 'MH' },
  allocation: { config: ALLOCATION_CONFIG, initial: ALLOCATION_RECORDS, prefix: 'AL' },
  waterAllocations: { config: WATER_ALLOCATION_CONFIG, initial: WATER_ALLOCATIONS, prefix: 'WAL' },
  workforce: { config: WORKFORCE_CONFIG, initial: WORKFORCE_RECORDS, prefix: 'PER' },
  maintenance: { config: MAINTENANCE_CONFIG, initial: MAINTENANCE_RECORDS, prefix: 'MNT' },
};

function nextId(records, prefix) {
  const highest = records.reduce((max, record) => {
    const match = String(record.id).match(/(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `${prefix}-${String(highest + 1).padStart(3, '0')}`;
}

function defaultValues(config, collection, records) {
  const fields = config.fields;
  const values = fields.reduce((current, field) => {
    current[field.key] = field.type === 'select' ? field.options?.[0] || '' : '';
    return current;
  }, {});
  values.id = nextId(records, COLLECTIONS[collection].prefix);
  if (collection === 'equipment') Object.assign(values, { site: 'Unassigned', status: 'Operational', utilization: '0', condition: 'Good', lastMaintenance: '2026-12-25', nextMaintenance: '2027-01-25' });
  if (collection === 'allocation') Object.assign(values, { resource: 'Refined spice reserve', required: '0', allocated: '0', remaining: '0', status: 'Planned' });
  if (collection === 'waterAllocations') Object.assign(values, { site: SITE_OPTIONS[1], allocated: '0', consumed: '0', status: 'Planned' });
  if (collection === 'workforce') Object.assign(values, { site: SITE_OPTIONS[0], shift: 'Day', availability: 'Available', status: 'On Duty' });
  if (collection === 'maintenance') Object.assign(values, { scheduled: '2026-12-25', priority: 'Standard', status: 'Scheduled' });
  return values;
}

function prepareValues(values, fields) {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => {
    const field = fields.find((item) => item.key === key);
    return [key, field?.type === 'number' && value !== '' ? Number(value) : value];
  }));
}

export default function HarvesterControl({ onBack }) {
  const [activeSection, setActiveSection] = useState('overview');
  const [data, setData] = useState(() => Object.fromEntries(
    Object.entries(COLLECTIONS).map(([key, config]) => [key, config.initial.map((record) => ({ ...record }))]),
  ));
  const [water, setWater] = useState({ ...WATER_INITIAL });
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState('');
  const currentSection = HARVESTER_SECTIONS.find((item) => item.id === activeSection) || HARVESTER_SECTIONS[0];

  const notify = useCallback((message) => setNotice(message), []);
  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(''), 3800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const openRecordForm = (collection, record = null) => {
    const config = COLLECTIONS[collection].config;
    setModal({
      type: 'record',
      collection,
      record,
      fields: config.fields,
      initialValues: record ? { ...record } : defaultValues(config, collection, data[collection]),
    });
  };

  const saveRecord = (values) => {
    const { collection, record, fields } = modal;
    const next = prepareValues(values, fields);
    const duplicate = data[collection].some((item) => item.id === next.id && item.id !== record?.id);
    if (duplicate) return `A record with ID ${next.id} already exists.`;
    setData((current) => ({
      ...current,
      [collection]: record
        ? current[collection].map((item) => item.id === record.id ? next : item)
        : [next, ...current[collection]],
    }));
    notify(`${record ? 'Updated' : 'Added'} ${next.id} in this local demo.`);
    return undefined;
  };

  const openAssignment = (collection, record) => {
    setModal({
      type: 'assignment',
      collection,
      record,
      fields: [{ key: 'site', label: 'Assigned Extraction Site', type: 'select', options: SITE_OPTIONS, required: true }],
      initialValues: { site: record.site || SITE_OPTIONS[0] },
    });
  };

  const saveAssignment = (values) => {
    const { collection, record } = modal;
    setData((current) => ({
      ...current,
      [collection]: current[collection].map((item) => item.id === record.id ? { ...item, site: values.site } : item),
    }));
    notify(`${record.id} reassigned to ${values.site}.`);
  };

  const updateStatus = (collection, record, status) => {
    setData((current) => ({
      ...current,
      [collection]: current[collection].map((item) => item.id === record.id ? { ...item, status } : item),
    }));
    notify(`${record.id} status changed to ${status}.`);
  };

  const openReserveDialog = () => setModal({
    type: 'reserve',
    fields: WATER_RESERVE_FIELDS,
    initialValues: {
      total: String(water.total),
      available: String(water.available),
      reserved: String(water.reserved),
      consumption: String(water.consumption),
      dailyRate: String(water.dailyRate),
    },
  });

  const saveReserves = (values) => {
    const next = prepareValues(values, WATER_RESERVE_FIELDS);
    if (next.available + next.reserved > next.total) {
      return 'Available and reserved water cannot exceed the total reserve.';
    }
    setWater((current) => ({ ...current, ...next }));
    notify('Water reserve quantities updated in the local ledger.');
    return undefined;
  };

  const replenish = () => {
    setWater((current) => ({
      ...current,
      total: current.total + 1500,
      available: current.available + 1500,
      lastReplenishment: 'Replenished +1,500 L · simulated',
    }));
    notify('A simulated 1,500 L replenishment was added to available reserves.');
  };

  const navigateToModule = (route) => {
    window.location.hash = route;
  };

  let content;
  if (activeSection === 'overview') {
    content = (
      <MachineryOverview
        onNavigate={setActiveSection}
        onRouteNavigate={navigateToModule}
        onAddEquipment={() => openRecordForm('equipment')}
        onAllocateMachinery={() => {
          const target = data.equipment.find((record) => record.site === 'Unassigned') || data.equipment[0];
          if (target) openAssignment('equipment', target);
        }}
        onScheduleMaintenance={() => openRecordForm('maintenance')}
      />
    );
  } else if (activeSection === 'inventory') {
    content = (
      <EquipmentInventory
        records={data.equipment}
        onAdd={() => openRecordForm('equipment')}
        onEdit={(record) => openRecordForm('equipment', record)}
        onAssign={(record) => openAssignment('equipment', record)}
        onUpdateStatus={(record, status) => updateStatus('equipment', record, status)}
      />
    );
  } else if (activeSection === 'allocation') {
    content = (
      <ResourceAllocation
        records={data.allocation}
        onAdd={() => openRecordForm('allocation')}
        onEdit={(record) => openRecordForm('allocation', record)}
        onAssign={(record) => openAssignment('allocation', record)}
        onUpdateStatus={(record, status) => updateStatus('allocation', record, status)}
      />
    );
  } else if (activeSection === 'water') {
    content = (
      <WaterManagement
        records={data.waterAllocations}
        water={water}
        onAdd={() => openRecordForm('waterAllocations')}
        onEdit={(record) => openRecordForm('waterAllocations', record)}
        onAssign={(record) => openAssignment('waterAllocations', record)}
        onUpdateStatus={(record, status) => updateStatus('waterAllocations', record, status)}
        onReserveChange={openReserveDialog}
        onReplenish={replenish}
        onThresholdChange={(value) => setWater((current) => ({ ...current, warningThreshold: Math.max(0, value) }))}
      />
    );
  } else if (activeSection === 'workforce') {
    content = (
      <WorkforceManagement
        records={data.workforce}
        onAdd={() => openRecordForm('workforce')}
        onEdit={(record) => openRecordForm('workforce', record)}
        onAssign={(record) => openAssignment('workforce', record)}
        onUpdateStatus={(record, status) => updateStatus('workforce', record, status)}
      />
    );
  } else {
    content = (
      <MaintenanceSchedule
        records={data.maintenance}
        onAdd={() => openRecordForm('maintenance')}
        onEdit={(record) => openRecordForm('maintenance', record)}
        onUpdateStatus={(record, status) => updateStatus('maintenance', record, status)}
        onMarkComplete={(record) => updateStatus('maintenance', record, 'Complete')}
      />
    );
  }

  return (
    <SpiceOperationsLayout
      className="harvester-control"
      activeSection={activeSection}
      sectionTitle={currentSection.label}
      moduleName="HARVESTER CONTROL"
      moduleSubtitle="Machinery & Resource Allocation"
      brandCaption="FIELD SYSTEMS MANAGEMENT"
      sections={HARVESTER_SECTIONS}
      sidebarHeading="FLEET CONTROL"
      footerLabel="SECURE COMMAND LINK"
      onSectionChange={setActiveSection}
      onBack={onBack}
      notice={notice}
    >
      {content}
      {modal && (
        <RecordFormDialog
          key={`${modal.type}-${modal.collection || 'reserves'}-${modal.record?.id || 'new'}`}
          title={modal.type === 'reserve'
            ? 'Update Water Reserves'
            : modal.type === 'assignment'
              ? `Reassign ${modal.record.id}`
              : `${modal.record ? 'Edit' : 'Add'} ${modal.collection === 'equipment' ? 'Equipment' : modal.collection === 'allocation' ? 'Resource Allocation' : modal.collection === 'waterAllocations' ? 'Water Allocation' : modal.collection === 'workforce' ? 'Personnel' : 'Maintenance Record'}`}
          fields={modal.fields}
          initialValues={modal.initialValues}
          onClose={() => setModal(null)}
          onSave={modal.type === 'reserve' ? saveReserves : modal.type === 'assignment' ? saveAssignment : saveRecord}
          submitLabel={modal.type === 'reserve' ? 'Update Reserves' : modal.type === 'assignment' ? 'Confirm Assignment' : modal.record ? 'Save Changes' : 'Add Record'}
          lockedKeys={modal.record && modal.type === 'record' ? ['id'] : []}
        />
      )}
    </SpiceOperationsLayout>
  );
}

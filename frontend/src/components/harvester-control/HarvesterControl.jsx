import React, { useCallback, useEffect, useState } from 'react';
import {
  EQUIPMENT_CONFIG,
  EQUIPMENT_RECORDS,
  MAINTENANCE_CONFIG,
  MAINTENANCE_RECORDS,
  SITE_OPTIONS,
} from '../../data/harvesterControlDemo.js';
import SpiceOperationsLayout from '../spice-operations/SpiceOperationsLayout.jsx';
import HarvesterDashboard from './HarvesterDashboard.jsx';
import { RecordFormDialog } from '../module-shared/ModuleSupport.jsx';
import '../../styles/harvester-control.css';

const COLLECTIONS = {
  equipment: { config: EQUIPMENT_CONFIG, initial: EQUIPMENT_RECORDS, prefix: 'MH' },
  maintenance: { config: MAINTENANCE_CONFIG, initial: MAINTENANCE_RECORDS, prefix: 'MNT' },
};

function nextId(records, prefix) {
  const highest = records.reduce((max, record) => {
    const match = String(record.id).match(/(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `${prefix}-${String(highest + 1).padStart(3, '0')}`;
}

function futureDate(days = 7) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

function defaultValues(collection, records, equipment) {
  const { config, prefix } = COLLECTIONS[collection];
  const values = config.fields.reduce((current, field) => {
    current[field.key] = field.type === 'select' ? field.options?.[0] || '' : '';
    return current;
  }, {});
  values.id = nextId(records, prefix);

  if (collection === 'equipment') {
    Object.assign(values, {
      site: 'Unassigned',
      status: 'Operational',
      utilization: '0',
      condition: 'Good',
      lastMaintenance: new Date().toISOString().slice(0, 10),
      nextMaintenance: futureDate(30),
    });
  } else {
    const linkedEquipment = equipment[0];
    Object.assign(values, {
      equipmentId: linkedEquipment?.id || '',
      equipmentName: linkedEquipment?.name || '',
      type: 'Preventive service',
      scheduled: futureDate(),
      priority: 'Standard',
      technician: 'J. Noor',
      status: 'Scheduled',
    });
  }
  return values;
}

function prepareValues(values, fields) {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => {
    const field = fields.find((item) => item.key === key);
    return [key, field?.type === 'number' && value !== '' ? Number(value) : value];
  }));
}

export default function HarvesterControl({ onBack }) {
  const [equipment, setEquipment] = useState(() => EQUIPMENT_RECORDS.map((record) => ({ ...record })));
  const [maintenance, setMaintenance] = useState(() => MAINTENANCE_RECORDS.map((record) => ({ ...record })));
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState('');

  const notify = useCallback((message) => setNotice(message), []);
  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(''), 3800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const recordsFor = (collection) => collection === 'equipment' ? equipment : maintenance;
  const openRecordForm = (collection, record = null) => {
    const { config } = COLLECTIONS[collection];
    setModal({
      collection,
      record,
      fields: config.fields,
      initialValues: record ? { ...record } : defaultValues(collection, recordsFor(collection), equipment),
    });
  };

  const saveRecord = (values) => {
    const { collection, record, fields } = modal;
    const next = prepareValues(values, fields);
    const existing = recordsFor(collection);
    if (existing.some((item) => item.id === next.id && item.id !== record?.id)) {
      return `A record with ID ${next.id} already exists.`;
    }

    if (collection === 'maintenance') {
      const linkedEquipment = equipment.find((item) => item.id === next.equipmentId);
      if (!linkedEquipment) return 'Select an equipment ID that exists in the current fleet register.';
      next.equipmentName = linkedEquipment.name;
    }

    const update = collection === 'equipment' ? setEquipment : setMaintenance;
    update((current) => record
      ? current.map((item) => item.id === record.id ? next : item)
      : [next, ...current]);
    notify(`${record ? 'Updated' : 'Added'} ${next.id} in this local demo.`);
    return undefined;
  };

  const saveAssignment = (values) => {
    const { record } = modal;
    setEquipment((current) => current.map((item) => (
      item.id === record.id ? { ...item, site: values.site } : item
    )));
    notify(`${record.id} reassigned to ${values.site}.`);
  };

  const updateEquipmentStatus = (record, status) => {
    setEquipment((current) => current.map((item) => (
      item.id === record.id ? { ...item, status } : item
    )));
    notify(`${record.id} status changed to ${status}.`);
  };

  const openAssignment = (record) => setModal({
    type: 'assignment',
    record,
    fields: [{ key: 'site', label: 'Assigned Extraction Site', type: 'select', options: SITE_OPTIONS, required: true }],
    initialValues: { site: record.site || SITE_OPTIONS[0] },
  });

  return (
    <SpiceOperationsLayout
      className="harvester-control"
      activeSection="dashboard"
      sectionTitle="Machinery Dashboard"
      moduleName="HARVESTER CONTROL"
      moduleSubtitle="Machinery & Resource Allocation"
      brandCaption="FIELD SYSTEMS MANAGEMENT"
      sections={[]}
      sidebarHeading="FLEET CONTROL"
      footerLabel="SECURE COMMAND LINK"
      onBack={onBack}
      notice={notice}
      showSidebar={false}
    >
      <HarvesterDashboard
        equipment={equipment}
        maintenance={maintenance}
        onAddEquipment={() => openRecordForm('equipment')}
        onEditEquipment={(record) => openRecordForm('equipment', record)}
        onAssignEquipment={openAssignment}
        onUpdateEquipmentStatus={updateEquipmentStatus}
        onScheduleMaintenance={() => openRecordForm('maintenance')}
        onEditMaintenance={(record) => openRecordForm('maintenance', record)}
      />
      {modal && (
        <RecordFormDialog
          key={`${modal.type || modal.collection}-${modal.record?.id || 'new'}`}
          title={modal.type === 'assignment'
            ? `Reassign ${modal.record.id}`
            : `${modal.record ? 'Edit' : 'Add'} ${modal.collection === 'equipment' ? 'Equipment' : 'Maintenance Schedule'}`}
          fields={modal.fields}
          initialValues={modal.initialValues}
          onClose={() => setModal(null)}
          onSave={modal.type === 'assignment' ? saveAssignment : saveRecord}
          submitLabel={modal.type === 'assignment'
            ? 'Confirm Assignment'
            : modal.record ? 'Save Changes' : modal.collection === 'equipment' ? 'Add Equipment' : 'Schedule Service'}
          lockedKeys={modal.record && modal.type !== 'assignment' ? ['id'] : []}
        />
      )}
    </SpiceOperationsLayout>
  );
}

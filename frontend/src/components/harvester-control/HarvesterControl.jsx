
import React, { useCallback, useEffect, useState } from 'react';

import {
  getMachinery,
  createMachinery,
  updateMachinery,
  updateMachineryStatus,
  getMaintenanceRecords,
  createMaintenanceRecord,
  updateMaintenanceRecord,
} from '../../services/api.js';

import {
  EQUIPMENT_CONFIG,
  MAINTENANCE_CONFIG,
  SITE_OPTIONS,
} from '../../data/harvesterControlDemo.js';

import SpiceOperationsLayout from '../spice-operations/SpiceOperationsLayout.jsx';
import HarvesterDashboard from './HarvesterDashboard.jsx';
import { RecordFormDialog } from '../module-shared/ModuleSupport.jsx';
import '../../styles/harvester-control.css';

const COLLECTIONS = {
  equipment: {
    config: EQUIPMENT_CONFIG,
    prefix: 'MH',
  },
  maintenance: {
    config: MAINTENANCE_CONFIG,
    prefix: 'MNT',
  },
};

function nextId(records, prefix) {
  const highest = records.reduce((max, record) => {
    const match = String(record.id).match(/(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);

  return `${prefix}-${String(highest + 1).padStart(3, '0')}`;
}

function futureDate(days = 7) {
  return new Date(Date.now() + days * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);
}

function defaultValues(collection, records, equipment) {
  const { config, prefix } = COLLECTIONS[collection];

  const values = config.fields.reduce((current, field) => {
    current[field.key] =
      field.type === 'select' ? field.options?.[0] || '' : '';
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
  return Object.fromEntries(
    Object.entries(values).map(([key, value]) => {
      const field = fields.find((item) => item.key === key);

      return [
        key,
        field?.type === 'number' && value !== ''
          ? Number(value)
          : value,
      ];
    })
  );
}

export default function HarvesterControl({ onBack }) {
  const [equipment, setEquipment] = useState([]);
  const [maintenance, setMaintenance] = useState([]);
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(true);
  const [databaseStatus, setDatabaseStatus] = useState('loading');
  const [registerStatus, setRegisterStatus] = useState({
    equipment: 'loading',
    maintenance: 'loading',
  });

  const notify = useCallback((message) => {
    setNotice(message);
  }, []);

  useEffect(() => {
    if (!notice) return undefined;

    const timer = window.setTimeout(() => setNotice(''), 3800);

    return () => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    let active = true;

    async function loadData() {
      const [machineryResult, maintenanceResult] =
        await Promise.allSettled([
          getMachinery(),
          getMaintenanceRecords(),
        ]);

      if (!active) return;

      const failures = [];
      let loadedCollections = 0;

      if (machineryResult.status === 'fulfilled') {
        loadedCollections += 1;
        setEquipment(machineryResult.value);
      } else {
        failures.push(
          `Machinery loading failed: ${machineryResult.reason.message}`
        );
      }

      if (maintenanceResult.status === 'fulfilled') {
        loadedCollections += 1;
        setMaintenance(maintenanceResult.value);
      } else {
        failures.push(
          `Maintenance loading failed: ${maintenanceResult.reason.message}`
        );
      }

      setDatabaseStatus(
        loadedCollections === 2
          ? 'connected'
          : loadedCollections === 1
            ? 'partial'
            : 'offline'
      );
      setRegisterStatus({
        equipment: machineryResult.status === 'fulfilled' ? 'connected' : 'offline',
        maintenance: maintenanceResult.status === 'fulfilled' ? 'connected' : 'offline',
      });
      setNotice(
        failures.length
          ? failures.join(' ')
          : 'Machinery and maintenance loaded from database.'
      );

      setLoading(false);
    }

    loadData();

    return () => {
      active = false;
    };
  }, []);

  const recordsFor = (collection) =>
    collection === 'equipment' ? equipment : maintenance;

  const openRecordForm = (collection, record = null) => {
    const { config } = COLLECTIONS[collection];

    setModal({
      collection,
      record,
      fields: config.fields,
      initialValues: record
        ? { ...record }
        : defaultValues(collection, recordsFor(collection), equipment),
    });
  };

  const saveRecord = async (values) => {
    const { collection, record, fields } = modal;
    const next = prepareValues(values, fields);

    const existing = recordsFor(collection);

    if (
      existing.some(
        (item) => item.id === next.id && item.id !== record?.id
      )
    ) {
      return `A record with ID ${next.id} already exists.`;
    }

    if (collection === 'maintenance') {
      const linkedEquipment = equipment.find(
        (item) => item.id === next.equipmentId
      );

      if (!linkedEquipment) {
        return 'Select an equipment ID that exists in the current fleet register.';
      }

      next.equipmentName = linkedEquipment.name;

      try {
        if (record) {
          await updateMaintenanceRecord(record.id, next);

          setMaintenance((current) =>
            current.map((item) =>
              item.id === record.id ? next : item
            )
          );
        } else {
          const result = await createMaintenanceRecord(next);
          const savedRecord = result.maintenance || next;

          setMaintenance((current) => [savedRecord, ...current]);
        }

        notify(
          `${record ? 'Updated' : 'Added'} maintenance record ${next.id} in MongoDB.`
        );

        return undefined;
      } catch (error) {
        return error.message;
      }
    }

    try {
      if (record) {
        await updateMachinery(record.id, next);

        setEquipment((current) =>
          current.map((item) =>
            item.id === record.id ? next : item
          )
        );
      } else {
        const result = await createMachinery(next);
        const savedRecord = result.machinery || next;

        setEquipment((current) => [savedRecord, ...current]);
      }

      notify(
        `${record ? 'Updated' : 'Added'} ${next.id} in MongoDB.`
      );

      return undefined;
    } catch (error) {
      return error.message;
    }
  };

  const saveAssignment = async (values) => {
    const { record } = modal;

    const updatedRecord = {
      ...record,
      site: values.site,
    };

    try {
      await updateMachinery(record.id, updatedRecord);

      setEquipment((current) =>
        current.map((item) =>
          item.id === record.id ? updatedRecord : item
        )
      );

      notify(`${record.id} reassigned successfully in MongoDB.`);
      return undefined;
    } catch (error) {
      return error.message;
    }
  };

  const updateEquipmentStatus = async (record, status) => {
    try {
      await updateMachineryStatus(record.id, status);

      setEquipment((current) =>
        current.map((item) =>
          item.id === record.id ? { ...item, status } : item
        )
      );

      notify(`${record.id} status updated in MongoDB.`);
    } catch (error) {
      notify(`Status update failed: ${error.message}`);
    }
  };

  const openAssignment = (record) => {
    setModal({
      type: 'assignment',
      record,
      fields: [
        {
          key: 'site',
          label: 'Assigned Extraction Site',
          type: 'select',
          options: SITE_OPTIONS,
          required: true,
        },
      ],
      initialValues: {
        site: record.site || 'Unassigned',
      },
    });
  };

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
      notice={loading ? 'Loading machinery from database...' : notice}
      showSidebar={false}
    >
      <HarvesterDashboard
        equipment={equipment}
        maintenance={maintenance}
        databaseStatus={databaseStatus}
        equipmentSourceStatus={registerStatus.equipment}
        maintenanceSourceStatus={registerStatus.maintenance}
        onAddEquipment={() => openRecordForm('equipment')}
        onEditEquipment={(record) =>
          openRecordForm('equipment', record)
        }
        onAssignEquipment={openAssignment}
        onUpdateEquipmentStatus={updateEquipmentStatus}
        onScheduleMaintenance={() => openRecordForm('maintenance')}
        onEditMaintenance={(record) =>
          openRecordForm('maintenance', record)
        }
      />

      {modal && (
        <RecordFormDialog
          key={`${modal.type || modal.collection}-${modal.record?.id || 'new'}`}
          title={
            modal.type === 'assignment'
              ? `Reassign ${modal.record.id}`
              : `${modal.record ? 'Edit' : 'Add'} ${
                  modal.collection === 'equipment'
                    ? 'Equipment'
                    : 'Maintenance Schedule'
                }`
          }
          fields={modal.fields}
          initialValues={modal.initialValues}
          onClose={() => setModal(null)}
          onSave={
            modal.type === 'assignment'
              ? saveAssignment
              : saveRecord
          }
          submitLabel={
            modal.type === 'assignment'
              ? 'Confirm Assignment'
              : modal.record
                ? 'Save Changes'
                : modal.collection === 'equipment'
                  ? 'Add Equipment'
                  : 'Schedule Service'
          }
          lockedKeys={
            modal.record && modal.type !== 'assignment'
              ? ['id']
              : []
          }
        />
      )}
    </SpiceOperationsLayout>
  );
}

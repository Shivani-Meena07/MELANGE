import React, { useCallback, useMemo, useState } from 'react';
import {
  MACHINERY_CONFIG,
  MACHINERY_RECORDS,
  PERSONNEL_CONFIG,
  PERSONNEL_RECORDS,
  REPORT_RECORDS,
  RESOURCE_ALLOCATION_FIELDS,
  RESOURCE_ALLOCATIONS,
  SITE_CONFIG,
  SITE_RECORDS,
  SPICE_SECTIONS,
} from '../../data/spiceOperationsDemo.js';
import ExtractionSites from './ExtractionSites.jsx';
import Machinery from './Machinery.jsx';
import Overview from './Overview.jsx';
import Personnel from './Personnel.jsx';
import Reports from './Reports.jsx';
import Resources from './Resources.jsx';
import SpiceOperationsLayout from './SpiceOperationsLayout.jsx';
import {
  AllocationFormModal,
  AssignmentModal,
  EntityFormModal,
  InformationModal,
  ScheduleFormModal,
} from './SpiceDialogs.jsx';
import '../../styles/spice-operations.css';

const ENTITY_CONFIGS = {
  sites: SITE_CONFIG,
  machinery: MACHINERY_CONFIG,
  personnel: PERSONNEL_CONFIG,
};

const ENTITY_PREFIXES = {
  sites: 'SP',
  machinery: 'MC',
  personnel: 'MP',
};

const SCHEDULE_FIELDS = [
  {
    key: 'site',
    label: 'Extraction Site',
    type: 'select',
    required: true,
    options: [],
  },
  { key: 'date', label: 'Operation Date', type: 'date', required: true },
  { key: 'startTime', label: 'Start Time', type: 'time', required: true },
  { key: 'duration', label: 'Estimated Duration', type: 'text', required: true },
  { key: 'priority', label: 'Priority', type: 'select', options: ['Standard', 'Elevated', 'Critical'] },
  { key: 'notes', label: 'Planning Note', type: 'textarea', fullWidth: true },
];

function nextEntityId(entity, records) {
  const prefix = ENTITY_PREFIXES[entity];
  const highest = records.reduce((max, record) => {
    const match = String(record.id).match(/(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `${prefix}-${String(highest + 1).padStart(3, '0')}`;
}

function defaultValues(fields, entity, records) {
  return fields.reduce((values, field) => {
    values[field.key] = field.key === 'id'
      ? nextEntityId(entity, records)
      : field.type === 'number'
        ? ''
        : '';
    return values;
  }, {});
}

function fieldOptions(fields, siteOptions) {
  return fields.map((field) =>
    field.key === 'site' && field.type === 'select'
      ? { ...field, options: siteOptions }
      : field,
  );
}

export default function SpiceOperations({ onBack }) {
  const [activeSection, setActiveSection] = useState('overview');
  const [sectionData, setSectionData] = useState(() => ({
    sites: SITE_RECORDS.map((record) => ({ ...record })),
    machinery: MACHINERY_RECORDS.map((record) => ({ ...record })),
    personnel: PERSONNEL_RECORDS.map((record) => ({ ...record })),
    allocations: RESOURCE_ALLOCATIONS.map((record) => ({ ...record })),
    reports: REPORT_RECORDS.map((record) => ({ ...record })),
    schedules: [],
  }));
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState('');

  const currentSection = SPICE_SECTIONS.find(
    (section) => section.id === activeSection,
  ) || SPICE_SECTIONS[0];
  const siteOptions = useMemo(
    () => [
      'Unassigned',
      ...sectionData.sites.map((site) => `${site.id} · ${site.name}`),
    ],
    [sectionData.sites],
  );

  const closeModal = useCallback(() => setModal(null), []);
  const notify = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 4000);
  };

  const openEntityForm = (entity, record = null) => {
    const baseConfig = ENTITY_CONFIGS[entity];
    const fields = fieldOptions(baseConfig.fields, siteOptions);
    setModal({
      type: 'entity-form',
      entity,
      record,
      config: { ...baseConfig, fields },
      initialValues: record || defaultValues(fields, entity, sectionData[entity]),
    });
  };

  const saveEntity = (values) => {
    const entity = modal.entity;
    const config = modal.config;
    const record = Object.fromEntries(
      Object.entries(values).map(([key, value]) => {
        const field = config.fields.find((item) => item.key === key);
        return [
          key,
          field?.type === 'number' && value !== '' ? Number(value) : value,
        ];
      }),
    );
    const duplicate = sectionData[entity].some(
      (item) => item.id === record.id && item.id !== modal.record?.id,
    );
    if (duplicate) return `A record with ID ${record.id} already exists.`;

    setSectionData((current) => ({
      ...current,
      [entity]: modal.record
        ? current[entity].map((item) => item.id === modal.record.id ? record : item)
        : [record, ...current[entity]],
    }));
    notify(`${modal.record ? 'Changes saved for' : 'Added'} ${record.id}.`);
    return undefined;
  };

  const openAssignment = (entity, record) => {
    setModal({ type: 'assignment', entity, record, sites: siteOptions });
  };

  const saveAssignment = (entity, record, site) => {
    setSectionData((current) => ({
      ...current,
      [entity]: current[entity].map((item) => {
        if (item.id !== record.id) return item;
        if (entity === 'machinery') {
          return {
            ...item,
            site,
            status: site === 'Unassigned' ? 'Available' : 'Deployed',
          };
        }
        return {
          ...item,
          site,
          assignment: site === 'Unassigned' ? 'Unassigned' : 'Assigned',
        };
      }),
    }));
    notify(`${record.id} assignment updated.`);
  };

  const openSchedule = () => {
    const fields = fieldOptions(SCHEDULE_FIELDS, siteOptions.filter((site) => site !== 'Unassigned'));
    setModal({
      type: 'schedule-form',
      fields,
      initialValues: { site: '', date: '', startTime: '', duration: '', priority: 'Standard', notes: '' },
    });
  };

  const saveSchedule = (values) => {
    setSectionData((current) => ({
      ...current,
      schedules: [{ ...values, id: `OPS-${String(current.schedules.length + 1).padStart(3, '0')}` }, ...current.schedules],
    }));
    notify(`Operation scheduled for ${values.site} on ${values.date}.`);
  };

  const openAllocation = () => {
    setModal({
      type: 'allocation-form',
      fields: RESOURCE_ALLOCATION_FIELDS,
      initialValues: {
        resource: 'Spice Reserve',
        available: '',
        allocated: '',
        remaining: '',
        site: '',
        status: 'Planned',
      },
    });
  };

  const saveAllocation = (values) => {
    const nextNumber = sectionData.allocations.reduce((max, allocation) => {
      const match = allocation.id.match(/(\d+)$/);
      return match ? Math.max(max, Number(match[1])) : max;
    }, 200) + 1;
    const allocation = { ...values, id: `AL-${nextNumber}` };
    setSectionData((current) => ({
      ...current,
      allocations: [allocation, ...current.allocations],
    }));
    notify(`${allocation.id} saved to the local allocation ledger.`);
  };

  const generateReport = () => {
    setSectionData((current) => {
      const nextNumber = current.reports.reduce((max, report) => {
        const match = report.id.match(/(\d+)$/);
        return match ? Math.max(max, Number(match[1])) : max;
      }, 2600) + 1;
      const date = new Date();
      const isoDate = date.toISOString().slice(0, 10);
      const report = {
        id: `RPT-${nextNumber}`,
        name: 'Operations Performance Summary',
        category: 'Operations',
        date: date.toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        }),
        isoDate,
        site: 'All Sites',
        status: 'Queued',
      };
      return { ...current, reports: [report, ...current.reports] };
    });
  };

  const openRecordDetails = (title, record, icon) => {
    setModal({
      type: 'information',
      title,
      record,
      icon,
      description: 'Simulated record details. Changes remain local to this frontend demo.',
    });
  };

  const showInfo = (info) => setModal({ type: 'information', ...info });

  let content;
  if (activeSection === 'overview') {
    content = (
      <Overview
        onNavigate={setActiveSection}
        onSchedule={openSchedule}
        onOptimize={() =>
          showInfo({
            title: 'Plan Optimization Preview',
            icon: 'optimize',
            description:
              'A simulated planning preview is ready for review. No extraction schedules, site assignments, or machinery plans have been changed.',
            note: 'Optimization algorithms and live operations are not connected in this demo.',
          })
        }
      />
    );
  } else if (activeSection === 'sites') {
    content = (
      <ExtractionSites
        records={sectionData.sites}
        onAdd={() => openEntityForm('sites')}
        onEdit={(record) => openEntityForm('sites', record)}
      />
    );
  } else if (activeSection === 'machinery') {
    content = (
      <Machinery
        records={sectionData.machinery}
        onAdd={() => openEntityForm('machinery')}
        onEdit={(record) => openEntityForm('machinery', record)}
        onAssign={(record) => openAssignment('machinery', record)}
      />
    );
  } else if (activeSection === 'resources') {
    content = (
      <Resources
        allocations={sectionData.allocations}
        onAllocate={openAllocation}
        onViewAllocation={(record) =>
          openRecordDetails(`Allocation ${record.id}`, record, 'resources')
        }
      />
    );
  } else if (activeSection === 'personnel') {
    content = (
      <Personnel
        records={sectionData.personnel}
        onAdd={() => openEntityForm('personnel')}
        onEdit={(record) => openEntityForm('personnel', record)}
        onAssign={(record) => openAssignment('personnel', record)}
      />
    );
  } else {
    content = (
      <Reports
        records={sectionData.reports}
        sites={['All Sites', ...siteOptions.filter((site) => site !== 'Unassigned')]}
        onGenerate={generateReport}
        onViewReport={(record) =>
          openRecordDetails(`Report ${record.id}`, record, 'reports')
        }
      />
    );
  }

  return (
    <SpiceOperationsLayout
      activeSection={activeSection}
      sectionTitle={currentSection.label}
      onSectionChange={setActiveSection}
      onBack={onBack}
      notice={notice}
    >
      {content}
      {modal?.type === 'entity-form' && (
        <EntityFormModal
          key={`${modal.entity}-${modal.record?.id || 'new'}`}
          modal={modal}
          onClose={closeModal}
          onSave={saveEntity}
        />
      )}
      {modal?.type === 'assignment' && (
        <AssignmentModal
          key={`${modal.entity}-${modal.record.id}`}
          modal={modal}
          onClose={closeModal}
          onSave={(site) => saveAssignment(modal.entity, modal.record, site)}
        />
      )}
      {modal?.type === 'allocation-form' && (
        <AllocationFormModal
          modal={modal}
          onClose={closeModal}
          onSave={saveAllocation}
        />
      )}
      {modal?.type === 'schedule-form' && (
        <ScheduleFormModal
          modal={modal}
          onClose={closeModal}
          onSave={saveSchedule}
        />
      )}
      {modal?.type === 'information' && (
        <InformationModal modal={modal} onClose={closeModal} />
      )}
    </SpiceOperationsLayout>
  );
}

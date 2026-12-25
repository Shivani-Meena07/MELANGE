import React, { useCallback, useEffect, useState } from 'react';
import {
  ARCHIVE_REPORTS,
  ARCHIVE_SECTIONS,
  INCIDENT_CONFIG,
  INCIDENT_RECORDS,
  MAINTENANCE_LOG_CONFIG,
  MAINTENANCE_LOGS,
  OPERATION_HISTORY,
} from '../../data/duneArchivesDemo.js';
import SpiceOperationsLayout from '../spice-operations/SpiceOperationsLayout.jsx';
import { RecordFormDialog } from '../module-shared/ModuleSupport.jsx';
import {
  ArchiveAnalytics,
  ArchiveOverview,
  IncidentRecords,
  MaintenanceLogs,
  OperationalHistory,
  ReportsExport,
} from './ArchiveSections.jsx';
import '../../styles/dune-archives.css';

const FORM_CONFIGS = {
  incidents: { config: INCIDENT_CONFIG, prefix: 'INC' },
  maintenance: { config: MAINTENANCE_LOG_CONFIG, prefix: 'MNT' },
};

function nextId(records, prefix) {
  const highest = records.reduce((max, record) => {
    const match = String(record.id).match(/(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `${prefix}-${String(highest + 1).padStart(3, '0')}`;
}

function defaultRecord(config, collection, records) {
  const values = config.fields.reduce((result, field) => {
    result[field.key] = field.type === 'select' ? field.options?.[0] || '' : '';
    return result;
  }, {});
  values.id = nextId(records, FORM_CONFIGS[collection].prefix);
  if (collection === 'incidents') {
    values.date = new Date().toISOString().slice(0, 16);
    values.status = 'Open';
    values.severity = 'Moderate';
    values.resolutionSummary = 'Pending local review.';
    values.region = 'Northern Dunes';
    values.site = 'SP-742 · Northern Dunes';
    values.responseTeam = 'North Perimeter Team';
  } else {
    values.date = new Date().toISOString().slice(0, 10);
    values.status = 'Pending';
    values.cost = '0';
    values.duration = 'Pending';
  }
  return values;
}

function prepareValues(values, fields) {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => {
    const field = fields.find((item) => item.key === key);
    return [key, field?.type === 'number' && value !== '' ? Number(value) : value];
  }));
}

export default function DuneArchives({ onBack }) {
  const [activeSection, setActiveSection] = useState('overview');
  const [incidents, setIncidents] = useState(() => INCIDENT_RECORDS.map((record) => ({ ...record })));
  const [maintenance, setMaintenance] = useState(() => MAINTENANCE_LOGS.map((record) => ({ ...record })));
  const [reports, setReports] = useState(() => ARCHIVE_REPORTS.map((record) => ({ ...record })));
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState('');
  const currentSection = ARCHIVE_SECTIONS.find((item) => item.id === activeSection) || ARCHIVE_SECTIONS[0];

  const notify = useCallback((message) => setNotice(message), []);
  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(''), 3800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const recordsFor = (collection) => collection === 'incidents' ? incidents : maintenance;
  const openRecordForm = (collection, record = null) => {
    const { config } = FORM_CONFIGS[collection];
    setModal({
      collection,
      record,
      fields: config.fields,
      initialValues: record ? { ...record } : defaultRecord(config, collection, recordsFor(collection)),
    });
  };

  const saveRecord = (values) => {
    const { collection, record, fields } = modal;
    const next = prepareValues(values, fields);
    const existing = recordsFor(collection);
    if (existing.some((item) => item.id === next.id && item.id !== record?.id)) {
      return `A record with ID ${next.id} already exists.`;
    }
    const update = collection === 'incidents' ? setIncidents : setMaintenance;
    update((current) => record
      ? current.map((item) => item.id === record.id ? next : item)
      : [next, ...current]);
    notify(`${record ? 'Updated' : 'Added'} ${next.id} in the local archive.`);
    return undefined;
  };

  const updateRecordStatus = (collection, record, status) => {
    const update = collection === 'incidents' ? setIncidents : setMaintenance;
    update((current) => current.map((item) => item.id === record.id ? { ...item, status } : item));
    notify(`${record.id} status changed to ${status}.`);
  };

  const resolveIncident = (record) => {
    setIncidents((current) => current.map((item) => item.id === record.id
      ? { ...item, status: 'Resolved', resolutionSummary: 'Resolved in the local archive demo.' }
      : item));
    notify(`${record.id} marked resolved in the local archive.`);
  };

  const generateReport = (category, from, to) => {
    const date = new Date().toISOString().slice(0, 10);
    const highest = reports.reduce((max, report) => {
      const match = String(report.id).match(/(\d+)$/);
      return match ? Math.max(max, Number(match[1])) : max;
    }, 1200);
    const report = {
      id: `ARC-${highest + 1}`,
      name: `${category || 'Incident Reports'} · Local Summary`,
      category: category || 'Incident Reports',
      date,
      from: from || date,
      to: to || date,
      status: 'Generated',
    };
    setReports((current) => [report, ...current]);
    notify(`${report.id} generated locally. No external report service was called.`);
  };

  const navigateToModule = (route) => {
    window.location.hash = route;
  };

  let content;
  if (activeSection === 'overview') {
    content = <ArchiveOverview incidents={incidents} maintenance={maintenance} onNavigateModule={navigateToModule} />;
  } else if (activeSection === 'incidents') {
    content = (
      <IncidentRecords
        records={incidents}
        onAdd={() => openRecordForm('incidents')}
        onEdit={(record) => openRecordForm('incidents', record)}
        onUpdateStatus={(record, status) => updateRecordStatus('incidents', record, status)}
        onResolve={resolveIncident}
      />
    );
  } else if (activeSection === 'maintenance') {
    content = (
      <MaintenanceLogs
        records={maintenance}
        onAdd={() => openRecordForm('maintenance')}
        onEdit={(record) => openRecordForm('maintenance', record)}
        onUpdateStatus={(record, status) => updateRecordStatus('maintenance', record, status)}
        onComplete={(record) => updateRecordStatus('maintenance', record, 'Complete')}
      />
    );
  } else if (activeSection === 'operations') {
    content = <OperationalHistory records={OPERATION_HISTORY} />;
  } else if (activeSection === 'analytics') {
    content = <ArchiveAnalytics />;
  } else {
    content = <ReportsExport records={reports} onGenerate={generateReport} />;
  }

  return (
    <SpiceOperationsLayout
      className="dune-archives"
      activeSection={activeSection}
      sectionTitle={currentSection.label}
      moduleName="DUNE ARCHIVES"
      moduleSubtitle="Maintenance & Incident History"
      brandCaption="SECURE OPERATIONS ARCHIVE"
      sections={ARCHIVE_SECTIONS}
      sidebarHeading="ARCHIVE INDEX"
      footerLabel="SECURE ARCHIVE LINK"
      onSectionChange={setActiveSection}
      onBack={onBack}
      notice={notice}
    >
      {content}
      {modal && (
        <RecordFormDialog
          key={`${modal.collection}-${modal.record?.id || 'new'}`}
          title={`${modal.record ? 'Edit' : 'Add'} ${modal.collection === 'incidents' ? 'Incident Record' : 'Maintenance Log'}`}
          fields={modal.fields}
          initialValues={modal.initialValues}
          onClose={() => setModal(null)}
          onSave={saveRecord}
          submitLabel={modal.record ? 'Save Changes' : 'Add Record'}
          lockedKeys={modal.record ? ['id'] : []}
        />
      )}
    </SpiceOperationsLayout>
  );
}

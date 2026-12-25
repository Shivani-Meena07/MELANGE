import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  EXTRACTION_SCHEDULES,
  SITE_CONFIG,
  SITE_RECORDS,
} from '../../data/spiceOperationsDemo.js';
import { RecordFormDialog } from '../module-shared/ModuleSupport.jsx';
import SpiceOperationsLayout from './SpiceOperationsLayout.jsx';
import ExtractionDashboard from './ExtractionDashboard.jsx';
import '../../styles/spice-operations.css';

const SITE_ID_PREFIX = 'SP';
const SCHEDULE_FIELDS = [
  { key: 'site', label: 'Extraction Site', type: 'select', required: true, options: [] },
  { key: 'date', label: 'Operation Date', type: 'date', required: true },
  { key: 'startTime', label: 'Start Time', type: 'time', required: true },
  { key: 'duration', label: 'Estimated Duration', type: 'text', required: true },
  { key: 'priority', label: 'Priority', type: 'select', options: ['Standard', 'Elevated', 'Critical'] },
  { key: 'notes', label: 'Planning Note', type: 'textarea', fullWidth: true },
];

function nextId(prefix, records) {
  const highest = records.reduce((max, record) => {
    const match = String(record.id).match(/(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `${prefix}-${String(highest + 1).padStart(3, '0')}`;
}

function makeDefaultSite(records) {
  return SITE_CONFIG.fields.reduce((values, field) => {
    values[field.key] = field.key === 'id'
      ? nextId(SITE_ID_PREFIX, records)
      : field.type === 'number' ? 0 : field.type === 'select' ? field.options?.[0] || '' : '';
    return values;
  }, {});
}

function numericFields(values, fields) {
  return Object.fromEntries(Object.entries(values).map(([key, value]) => {
    const field = fields.find((item) => item.key === key);
    return [key, field?.type === 'number' && value !== '' ? Number(value) : value];
  }));
}

export default function SpiceOperations({ onBack }) {
  const [sites, setSites] = useState(() => SITE_RECORDS.map((site) => ({ ...site })));
  const [schedules, setSchedules] = useState(() => EXTRACTION_SCHEDULES.map((schedule) => ({ ...schedule })));
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState('');
  const siteOptions = useMemo(
    () => sites.map((site) => `${site.id} · ${site.name}`),
    [sites],
  );

  const notify = useCallback((message) => setNotice(message), []);
  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(''), 3800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const openSiteForm = (record = null) => setModal({
    type: 'site',
    record,
    initialValues: record ? { ...record } : makeDefaultSite(sites),
  });

  const saveSite = (values) => {
    const site = numericFields(values, SITE_CONFIG.fields);
    const duplicate = sites.some((item) => item.id === site.id && item.id !== modal.record?.id);
    if (duplicate) return `A site with ID ${site.id} already exists.`;
    setSites((current) => modal.record
      ? current.map((item) => item.id === modal.record.id ? site : item)
      : [site, ...current]);
    notify(`${modal.record ? 'Updated' : 'Added'} ${site.id} in this local demo.`);
    return undefined;
  };

  const updateSiteStatus = (site, status) => {
    setSites((current) => current.map((item) => item.id === site.id ? { ...item, status } : item));
    notify(`${site.id} operation status updated to ${status}.`);
  };

  const openSchedule = (schedule = null) => setModal({
    type: 'schedule',
    record: schedule,
    fields: SCHEDULE_FIELDS.map((field) => field.key === 'site' ? { ...field, options: siteOptions } : field),
    initialValues: schedule
      ? { ...schedule }
      : { site: siteOptions[0] || '', date: '', startTime: '', duration: '', priority: 'Standard', notes: '' },
  });

  const saveSchedule = (values) => {
    if (modal.record) {
      setSchedules((current) => current.map((item) => item.id === modal.record.id ? { ...item, ...values } : item));
      notify(`${modal.record.id} extraction plan updated locally.`);
    } else {
      const schedule = {
        ...values,
        id: nextId('OPS', schedules),
        status: 'Planned',
      };
      setSchedules((current) => [schedule, ...current]);
      notify(`${schedule.id} scheduled locally for ${schedule.date}.`);
    }
    return undefined;
  };

  return (
    <SpiceOperationsLayout
      className="spice-extraction-module"
      moduleName="SPICE OPERATIONS"
      moduleSubtitle="Extraction Planning & Monitoring"
      brandCaption="SPICE EXTRACTION COMMAND"
      onBack={onBack}
      notice={notice}
      showSidebar={false}
    >
      <ExtractionDashboard
        sites={sites}
        schedules={schedules}
        onAddSite={() => openSiteForm()}
        onEditSite={openSiteForm}
        onUpdateSiteStatus={updateSiteStatus}
        onSchedule={openSchedule}
        onEditSchedule={openSchedule}
      />
      {modal && (
        <RecordFormDialog
          key={`${modal.type}-${modal.record?.id || 'new'}`}
          title={modal.type === 'site'
            ? `${modal.record ? 'Edit' : 'Add'} Extraction Site`
            : `${modal.record ? 'Update' : 'Schedule'} Extraction Plan`}
          fields={modal.type === 'site' ? SITE_CONFIG.fields : modal.fields}
          initialValues={modal.initialValues}
          onClose={() => setModal(null)}
          onSave={modal.type === 'site' ? saveSite : saveSchedule}
          submitLabel={modal.record ? 'Save Changes' : modal.type === 'site' ? 'Add Site' : 'Save Schedule'}
          lockedKeys={modal.record && modal.type === 'site' ? ['id'] : []}
        />
      )}
    </SpiceOperationsLayout>
  );
}

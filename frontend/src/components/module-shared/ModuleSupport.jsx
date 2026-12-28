import React, { useMemo, useState } from 'react';
import {
  ActionButton,
  DemoBadge,
  FormFields,
  Modal,
  ModalActions,
  Panel,
  SectionHeading,
  StatGrid,
  StatusPill,
} from '../spice-operations/SpiceUi.jsx';
import { DataTable, DetailList, FilterSelect, SearchField } from '../spice-operations/SpiceTable.jsx';
import '../../styles/module-shared.css';

export function ModulePage({
  eyebrow,
  title,
  description,
  actions,
  stats,
  children,
  badgeLabel,
}) {
  return (
    <div className="spice-section-page module-page">
      <SectionHeading
        eyebrow={eyebrow}
        title={title}
        description={description}
        actions={
          <div className="module-page__actions">
            {actions}
            {badgeLabel ? (
  <span className="spice-demo-badge">{badgeLabel}</span>
) : (
  <DemoBadge />
)}
          </div>
        }
      />
      {stats && <StatGrid items={stats} />}
      {children}
    </div>
  );
}

export function RecordsSection({
  title,
  eyebrow = 'LOCAL DEMO REGISTER',
  description,
  records,
  config,
  stats,
  addLabel,
  onAdd,
  onEdit,
  onAssign,
  onUpdateStatus,
  statusOptions = [],
  detailActions = [],
  tableActions = true,
  note,
  actions,
  children,
  recordFilter,
}) {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({});
  const [selectedId, setSelectedId] = useState(records[0]?.id || null);
  const [sort, setSort] = useState({ key: '', direction: 'asc' });

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    const filtered = records.filter((record) => {
      const matchesSearch = !query || config.searchKeys.some((key) =>
        String(record[key] ?? '').toLowerCase().includes(query),
      );
      const matchesFilters = (config.filters || []).every(({ key }) =>
        !filters[key] || String(record[key]) === filters[key],
      );
      return matchesSearch && matchesFilters && (!recordFilter || recordFilter(record));
    });

    if (!sort.key) return filtered;
    return [...filtered].sort((left, right) => {
      const leftValue = left[sort.key];
      const rightValue = right[sort.key];
      const comparison = typeof leftValue === 'number' && typeof rightValue === 'number'
        ? leftValue - rightValue
        : String(leftValue ?? '').localeCompare(String(rightValue ?? ''), undefined, {
          numeric: true,
          sensitivity: 'base',
        });
      return sort.direction === 'asc' ? comparison : -comparison;
    });
  }, [config, filters, records, recordFilter, search, sort]);

  const selectedRecord = filteredRecords.find((record) => record.id === selectedId)
    || filteredRecords[0];
  const selectRecord = (record) => setSelectedId(record.id);
  const toggleSort = (key) => setSort((current) => ({
    key,
    direction: current.key === key && current.direction === 'asc' ? 'desc' : 'asc',
  }));

  return (
    <ModulePage
      eyebrow={eyebrow}
      title={title}
      description={description}
      actions={
        <>
          {actions}
          {addLabel && <ActionButton icon="plus" variant="primary" onClick={onAdd}>{addLabel}</ActionButton>}
        </>
      }
      stats={stats}
    >
      {children}
      <div className="spice-management-layout module-record-layout">
        <Panel
          className="spice-management-panel"
          title={config.registerTitle || `${title} Register`}
          eyebrow="SIMULATED INVENTORY"
          action={<span className="spice-record-count">{filteredRecords.length} RECORDS</span>}
        >
          <div className="spice-toolbar">
            <SearchField
              value={search}
              onChange={setSearch}
              placeholder={config.searchPlaceholder || 'Search records'}
            />
            {(config.filters || []).map((filter) => (
              <FilterSelect
                key={filter.key}
                label={filter.label}
                value={filters[filter.key] || ''}
                options={filter.options}
                onChange={(value) => setFilters((current) => ({ ...current, [filter.key]: value }))}
              />
            ))}
          </div>
          <DataTable
            columns={config.columns}
            records={filteredRecords}
            selectedId={selectedRecord?.id}
            onSelect={selectRecord}
            onView={tableActions ? selectRecord : undefined}
            onEdit={tableActions ? onEdit : undefined}
            onAssign={tableActions ? onAssign : undefined}
            sortKey={sort.key}
            sortDirection={sort.direction}
            onSort={toggleSort}
            emptyMessage="No simulated records match these search and filter settings."
          />
          <p className="spice-table-note">
            {note || `Showing ${filteredRecords.length} of ${records.length} simulated records.`}
          </p>
        </Panel>

        <Panel
          className="spice-detail-panel"
          eyebrow="SELECTED RECORD"
          title={selectedRecord?.[config.detailTitleKey || 'name'] || selectedRecord?.id || 'Record Details'}
        >
          {selectedRecord ? (
            <>
              <span className="spice-detail-panel__id">{selectedRecord.id}</span>
              <DetailList record={selectedRecord} fields={config.detailFields} />
              {config.statusKey && onUpdateStatus && (
                <label className="spice-form-field module-status-control">
                  <span>Update {config.statusLabel || 'Status'}</span>
                  <select
                    value={selectedRecord[config.statusKey]}
                    onChange={(event) => onUpdateStatus(selectedRecord, event.target.value)}
                  >
                    {(config.statusOptions || statusOptions).map((option) => (
                      <option value={option} key={option}>{option}</option>
                    ))}
                  </select>
                </label>
              )}
              <div className="spice-detail-panel__actions">
                {onEdit && (
                  <ActionButton icon="edit" variant="quiet" onClick={() => onEdit(selectedRecord)}>
                    Edit Record
                  </ActionButton>
                )}
                {onAssign && (
                  <ActionButton icon="assign" variant="secondary" onClick={() => onAssign(selectedRecord)}>
                    Assign
                  </ActionButton>
                )}
                {detailActions.map((action) => (
                  <ActionButton
                    icon={action.icon || 'arrow'}
                    variant={action.variant || 'secondary'}
                    key={action.label}
                    onClick={() => action.onClick(selectedRecord)}
                    disabled={action.disabled?.(selectedRecord)}
                  >
                    {action.label}
                  </ActionButton>
                ))}
              </div>
            </>
          ) : (
            <p className="spice-empty-note">No record matches the current filters.</p>
          )}
        </Panel>
      </div>
    </ModulePage>
  );
}


export function RecordFormDialog({
  title,
  fields,
  initialValues,
  onClose,
  onSave,
  submitLabel = 'Save Changes',
  lockedKeys = [],
}) {
  const [values, setValues] = useState(() => ({ ...initialValues }));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async (event) => {
    event.preventDefault();

    if (saving) return;

    setSaving(true);
    setError('');

    try {
      const result = await onSave(values);

      if (typeof result === 'string') {
        setError(result);
        return;
      }

      onClose();
    } catch (err) {
      setError(err.message || 'Unable to save this record.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal title={title} onClose={onClose} size={fields.length > 6 ? 'wide' : 'normal'}>
      <form className="spice-form" onSubmit={submit}>
        <FormFields
          fields={fields}
          values={values}
          onChange={(key, value) => {
            setValues((current) => ({ ...current, [key]: value }));
            setError('');
          }}
          disabledKeys={lockedKeys}
        />

        {error && <p className="spice-form-error" role="alert">{error}</p>}

        <ModalActions
          onCancel={onClose}
          submitLabel={saving ? 'Saving...' : submitLabel}
        />
      </form>
    </Modal>
  );
}


export function QuickLinks({ title = 'RELATED COMMANDS', links, onNavigate }) {
  return (
    <Panel className="module-quick-links" eyebrow="SYSTEM NAVIGATION" title={title}>
      <div className="module-quick-links__grid">
        {links.map((link) => (
          <ActionButton
            key={link.label}
            icon={link.icon || 'arrow'}
            variant="secondary"
            onClick={() => onNavigate(link.route)}
          >
            {link.label}
          </ActionButton>
        ))}
      </div>
    </Panel>
  );
}

export function DistributionLegend({ items }) {
  return (
    <ul className="module-distribution-legend">
      {items.map(({ label, value, tone }) => (
        <li key={label}>
          <StatusPill value={label} />
          <strong>{value}</strong>
          {tone && <span>{tone}</span>}
        </li>
      ))}
    </ul>
  );
}

export function exportCsv(records, fields, fileName) {
  const escape = (value) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const csv = [
    fields.map((field) => escape(field.label)).join(','),
    ...records.map((record) => fields.map((field) => escape(record[field.key])).join(',')),
  ].join('\r\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = fileName;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 0);
}

export { ActionButton, DemoBadge, FilterSelect, Modal, Panel, SectionHeading, StatGrid, StatusPill };

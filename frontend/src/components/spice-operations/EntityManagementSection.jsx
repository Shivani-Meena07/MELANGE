import React, { useMemo, useState } from 'react';
import { ActionButton, Panel, SectionHeading, StatGrid } from './SpiceUi.jsx';
import { DataTable, DetailList, FilterSelect, SearchField } from './SpiceTable.jsx';

export default function EntityManagementSection({
  config,
  summary,
  records,
  onAdd,
  onEdit,
  onAssign,
}) {
  const [search, setSearch] = useState('');
  const [filters, setFilters] = useState({});
  const [selectedId, setSelectedId] = useState(records[0]?.id || null);

  const filteredRecords = useMemo(() => {
    const query = search.trim().toLowerCase();
    return records.filter((record) => {
      const matchesSearch = !query || config.searchKeys.some((key) =>
        String(record[key] ?? '').toLowerCase().includes(query),
      );
      const matchesFilters = config.filters.every(({ key }) =>
        !filters[key] || String(record[key]) === filters[key],
      );
      return matchesSearch && matchesFilters;
    });
  }, [config, filters, records, search]);

  const selectedRecord = records.find((record) => record.id === selectedId);
  const selectRecord = (record) => setSelectedId(record.id);

  return (
    <div className="spice-section-page">
      <SectionHeading
        eyebrow="FIELD OPERATIONS / SIMULATION"
        title={config.title}
        description={config.description}
        actions={
          <ActionButton icon="plus" variant="primary" onClick={onAdd}>
            {config.addLabel}
          </ActionButton>
        }
      />
      <StatGrid items={summary} />

      <div className="spice-management-layout">
        <Panel
          className="spice-management-panel"
          title="Operations Register"
          eyebrow="SIMULATED INVENTORY"
          action={<span className="spice-record-count">{filteredRecords.length} RECORDS</span>}
        >
          <div className="spice-toolbar">
            <SearchField
              value={search}
              onChange={setSearch}
              placeholder={config.searchPlaceholder}
            />
            {config.filters.map((filter) => (
              <FilterSelect
                key={filter.key}
                label={filter.label}
                value={filters[filter.key] || ''}
                options={filter.options}
                onChange={(value) =>
                  setFilters((current) => ({ ...current, [filter.key]: value }))
                }
              />
            ))}
          </div>
          <DataTable
            columns={config.columns}
            records={filteredRecords}
            selectedId={selectedId}
            onSelect={selectRecord}
            onView={selectRecord}
            onEdit={onEdit}
            onAssign={onAssign}
          />
          <p className="spice-table-note">
            Showing {filteredRecords.length} of {records.length} displayed demo records.
          </p>
        </Panel>

        <Panel
          className="spice-detail-panel"
          eyebrow="SELECTED RECORD"
          title={selectedRecord?.name || selectedRecord?.id || 'Record Details'}
        >
          {selectedRecord ? (
            <>
              <span className="spice-detail-panel__id">{selectedRecord.id}</span>
              <DetailList record={selectedRecord} fields={config.detailFields} />
              <div className="spice-detail-panel__actions">
                <ActionButton
                  icon="edit"
                  variant="quiet"
                  onClick={() => onEdit(selectedRecord)}
                >
                  Edit Record
                </ActionButton>
                {onAssign && (
                  <ActionButton
                    icon="assign"
                    variant="secondary"
                    onClick={() => onAssign(selectedRecord)}
                  >
                    Assign
                  </ActionButton>
                )}
              </div>
            </>
          ) : (
            <p className="spice-empty-note">Select a record to inspect its demo details.</p>
          )}
        </Panel>
      </div>
    </div>
  );
}

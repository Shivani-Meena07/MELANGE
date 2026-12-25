import React from 'react';
import SpiceIcon from './SpiceIcon.jsx';
import { StatusPill } from './SpiceUi.jsx';

export function SearchField({ value, onChange, placeholder }) {
  return (
    <label className="spice-search">
      <SpiceIcon name="search" size={16} />
      <span className="visually-hidden">Search records</span>
      <input
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
      />
    </label>
  );
}

export function FilterSelect({ label, value, options, onChange }) {
  return (
    <label className="spice-filter-select">
      <span className="visually-hidden">{label}</span>
      <select value={value} onChange={(event) => onChange(event.target.value)}>
        <option value="">{label}</option>
        {options.map((option) => (
          <option value={option} key={option}>
            {option}
          </option>
        ))}
      </select>
      <SpiceIcon name="filter" size={14} />
    </label>
  );
}

function CellValue({ record, column }) {
  if (column.render) return column.render(record);
  const value = record[column.key];
  if (column.variant) return <StatusPill value={value} />;
  if (column.format === 'percent') return `${value}%`;
  return value || '—';
}

export function DataTable({
  columns,
  records,
  selectedId,
  onSelect,
  onView,
  onEdit,
  onAssign,
  sortKey,
  sortDirection = 'asc',
  onSort,
  emptyMessage = 'No matching records found.',
}) {
  return (
    <div className="spice-table-scroll">
      <table className="spice-data-table">
        <thead>
          <tr>
            {columns.map((column) => (
              <th
                key={column.key}
                scope="col"
                aria-sort={onSort
                  ? sortKey === column.key
                    ? sortDirection === 'asc' ? 'ascending' : 'descending'
                    : 'none'
                  : undefined}
              >
                {onSort ? (
                  <button
                    className="spice-table-sort"
                    type="button"
                    onClick={() => onSort(column.key)}
                    aria-label={`Sort by ${column.label}`}
                  >
                    {column.label}
                    <span aria-hidden="true">
                      {sortKey === column.key ? sortDirection === 'asc' ? ' ↑' : ' ↓' : ' ↕'}
                    </span>
                  </button>
                ) : column.label}
              </th>
            ))}
            {(onView || onEdit || onAssign) && (
              <th className="spice-data-table__actions" scope="col">
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {records.length === 0 ? (
            <tr>
              <td
                className="spice-data-table__empty"
                colSpan={columns.length + (onView || onEdit || onAssign ? 1 : 0)}
              >
                {emptyMessage}
              </td>
            </tr>
          ) : (
            records.map((record) => (
              <tr
                className={selectedId === record.id ? 'spice-data-table__row--selected' : ''}
                key={record.id}
                onClick={() => onSelect?.(record)}
                onKeyDown={(event) => {
                  if (event.key === 'Enter' || event.key === ' ') {
                    event.preventDefault();
                    onSelect?.(record);
                  }
                }}
                tabIndex={onSelect ? 0 : undefined}
              >
                {columns.map((column) => (
                  <td key={column.key}>
                    <CellValue record={record} column={column} />
                  </td>
                ))}
                {(onView || onEdit || onAssign) && (
                  <td className="spice-row-actions" onClick={(event) => event.stopPropagation()}>
                    {onView && (
                      <button
                        type="button"
                        aria-label={`View details for ${record.id}`}
                        title="View details"
                        onClick={() => onView(record)}
                      >
                        <SpiceIcon name="eye" size={15} />
                      </button>
                    )}
                    {onAssign && (
                      <button
                        type="button"
                        aria-label={`Assign ${record.id}`}
                        title="Assign"
                        onClick={() => onAssign(record)}
                      >
                        <SpiceIcon name="assign" size={15} />
                      </button>
                    )}
                    {onEdit && (
                      <button
                        type="button"
                        aria-label={`Edit ${record.id}`}
                        title="Edit"
                        onClick={() => onEdit(record)}
                      >
                        <SpiceIcon name="edit" size={15} />
                      </button>
                    )}
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export function DetailList({ record, fields }) {
  return (
    <dl className="spice-detail-list">
      {fields.map((field) => (
        <div key={field.key}>
          <dt>{field.label}</dt>
          <dd>
            {field.variant ? (
              <StatusPill value={record[field.key]} />
            ) : field.format === 'percent' ? (
              `${record[field.key]}%`
            ) : (
              record[field.key] || '—'
            )}
          </dd>
        </div>
      ))}
    </dl>
  );
}

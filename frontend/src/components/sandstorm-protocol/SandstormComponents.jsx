import React from 'react';
import {
  ActionButton,
  DemoBadge,
  Modal,
  Panel,
  SectionHeading,
  StatGrid,
  StatusPill,
} from '../spice-operations/SpiceUi.jsx';
import SpiceIcon from '../spice-operations/SpiceIcon.jsx';

export function ProtocolHeading({ eyebrow, title, description, actions }) {
  return (
    <SectionHeading
      eyebrow={eyebrow}
      title={title}
      description={description}
      actions={
        <div className="sandstorm-heading-actions">
          {actions}
          <DemoBadge />
        </div>
      }
    />
  );
}

export function ProtocolStats({ items }) {
  return <StatGrid items={items} />;
}

export function ProtocolPanel({ title, eyebrow, action, className = '', children }) {
  return (
    <Panel
      title={title}
      eyebrow={eyebrow}
      action={action}
      className={`sandstorm-panel ${className}`}
    >
      {children}
    </Panel>
  );
}

export function ProtocolBadge({ value }) {
  const key = String(value || 'unknown').toLowerCase().replace(/\s+/g, '-');
  return <span className={`sandstorm-badge sandstorm-badge--${key}`}>{value || '—'}</span>;
}

export function ProtocolTable({
  columns,
  records,
  selectedId,
  onSelect,
  emptyMessage = 'No matching records found.',
}) {
  return (
    <div className="spice-table-scroll">
      <table className="spice-data-table sandstorm-data-table">
        <thead>
          <tr>{columns.map((column) => <th key={column.key} scope="col">{column.label}</th>)}</tr>
        </thead>
        <tbody>
          {records.length === 0 ? (
            <tr><td className="spice-data-table__empty" colSpan={columns.length}>{emptyMessage}</td></tr>
          ) : records.map((record) => (
            <tr
              className={selectedId === record.id ? 'spice-data-table__row--selected' : ''}
              key={record.id}
              onClick={() => onSelect?.(record)}
              onKeyDown={(event) => {
                if (onSelect && (event.key === 'Enter' || event.key === ' ')) {
                  event.preventDefault();
                  onSelect(record);
                }
              }}
              tabIndex={onSelect ? 0 : undefined}
            >
              {columns.map((column) => (
                <td key={column.key}>
                  {column.render
                    ? column.render(record)
                    : column.status
                      ? <ProtocolBadge value={record[column.key]} />
                      : record[column.key] || '—'}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function DetailRows({ items }) {
  return (
    <dl className="spice-detail-list sandstorm-detail-list">
      {items.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function ProgressTrack({ value, label = 'Response progress' }) {
  return (
    <div className="sandstorm-progress" role="progressbar" aria-label={label} aria-valuemin="0" aria-valuemax="100" aria-valuenow={value}>
      <span style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
    </div>
  );
}

export function ProtocolToggle({ label, checked, onChange, description }) {
  return (
    <label className="sandstorm-toggle">
      <span className="sandstorm-toggle__copy">
        <strong>{label}</strong>
        {description && <small>{description}</small>}
      </span>
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
      <span className="sandstorm-toggle__switch" aria-hidden="true" />
    </label>
  );
}

export function ProtocolModal({ title, onClose, children, size = 'normal' }) {
  return <Modal title={title} onClose={onClose} size={size}>{children}</Modal>;
}

export function DetailAction({ children, onClick, icon = 'arrow', variant = 'quiet' }) {
  return (
    <ActionButton variant={variant} icon={icon} onClick={onClick}>
      {children}
    </ActionButton>
  );
}

export function EmptyState({ children }) {
  return (
    <div className="sandstorm-empty">
      <SpiceIcon name="search" size={22} />
      <p>{children}</p>
    </div>
  );
}

export { ActionButton, Panel, StatusPill };

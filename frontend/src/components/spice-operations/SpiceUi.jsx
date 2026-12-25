import React, { useEffect, useRef } from 'react';
import SpiceIcon from './SpiceIcon.jsx';

export function SectionHeading({ eyebrow, title, description, actions }) {
  return (
    <div className="spice-section-heading">
      <div>
        {eyebrow && <span className="spice-eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {actions && <div className="spice-section-heading__actions">{actions}</div>}
    </div>
  );
}

export function DemoBadge() {
  return <span className="spice-demo-badge">SIMULATED DATA</span>;
}

export function StatGrid({ items }) {
  return (
    <div className="spice-stat-grid">
      {items.map((item) => (
        <article
          className={`spice-stat-card${item.tone ? ` spice-stat-card--${item.tone}` : ''}`}
          key={item.label}
        >
          <div className="spice-stat-card__icon">
            <SpiceIcon name={item.icon} size={21} />
          </div>
          <div className="spice-stat-card__body">
            <span>{item.label}</span>
            <strong>{item.value}</strong>
            {item.trend && <small>{item.trend}</small>}
          </div>
        </article>
      ))}
    </div>
  );
}

export function StatusPill({ value }) {
  const state = String(value || 'unknown').toLowerCase().replace(/\s+/g, '-');
  return <span className={`spice-status spice-status--${state}`}>{value || '—'}</span>;
}

export function Panel({ title, eyebrow, action, className = '', children }) {
  return (
    <section className={`spice-panel ${className}`}>
      {(title || eyebrow || action) && (
        <div className="spice-panel__header">
          <div>
            {eyebrow && <span className="spice-eyebrow">{eyebrow}</span>}
            {title && <h3>{title}</h3>}
          </div>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

export function ActionButton({
  children,
  icon = 'arrow',
  variant = 'secondary',
  onClick,
  type = 'button',
  ...props
}) {
  return (
    <button
      className={`spice-button spice-button--${variant}`}
      type={type}
      onClick={onClick}
      {...props}
    >
      {icon && <SpiceIcon name={icon} size={16} />}
      {children}
    </button>
  );
}

export function Modal({ title, onClose, children, size = 'normal' }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    dialogRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="spice-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className={`spice-modal spice-modal--${size}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby="spice-modal-title"
        ref={dialogRef}
        tabIndex={-1}
      >
        <header className="spice-modal__header">
          <div>
            <span className="spice-eyebrow">LOCAL DEMO WORKSPACE</span>
            <h2 id="spice-modal-title">{title}</h2>
          </div>
          <button
            className="spice-icon-button"
            type="button"
            aria-label="Close dialog"
            onClick={onClose}
          >
            <SpiceIcon name="close" size={18} />
          </button>
        </header>
        <div className="spice-modal__body">{children}</div>
      </section>
    </div>
  );
}

export function FormFields({ fields, values, onChange, disabledKeys = [] }) {
  return (
    <div className="spice-form-grid">
      {fields.map((field) => (
        <label
          className={`spice-form-field${field.fullWidth ? ' spice-form-field--wide' : ''}`}
          htmlFor={`spice-field-${field.key}`}
          key={field.key}
        >
          <span>{field.label}</span>
          {field.type === 'select' ? (
            <select
              id={`spice-field-${field.key}`}
              value={values[field.key] ?? ''}
              required={field.required}
              onChange={(event) => onChange(field.key, event.target.value)}
              disabled={disabledKeys.includes(field.key)}
            >
              <option value="" disabled>
                Select {field.label.toLowerCase()}
              </option>
              {field.options?.map((option) => (
                <option value={option} key={option}>
                  {option}
                </option>
              ))}
            </select>
          ) : field.type === 'textarea' ? (
            <textarea
              id={`spice-field-${field.key}`}
              value={values[field.key] ?? ''}
              required={field.required}
              rows={field.rows || 3}
              onChange={(event) => onChange(field.key, event.target.value)}
              disabled={disabledKeys.includes(field.key)}
            />
          ) : (
            <input
              id={`spice-field-${field.key}`}
              type={field.type || 'text'}
              value={values[field.key] ?? ''}
              min={field.min}
              max={field.max}
              required={field.required}
              onChange={(event) => onChange(field.key, event.target.value)}
              disabled={disabledKeys.includes(field.key)}
            />
          )}
        </label>
      ))}
    </div>
  );
}

export function ModalActions({ onCancel, submitLabel = 'Save Changes' }) {
  return (
    <div className="spice-modal__actions">
      <ActionButton variant="quiet" icon={null} onClick={onCancel}>
        Cancel
      </ActionButton>
      <ActionButton variant="primary" icon="check" type="submit">
        {submitLabel}
      </ActionButton>
    </div>
  );
}

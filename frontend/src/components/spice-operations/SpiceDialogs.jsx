import React, { useState } from 'react';
import { FormFields, Modal, ModalActions } from './SpiceUi.jsx';
import SpiceIcon from './SpiceIcon.jsx';

function ModalForm({ modal, title, fields, initialValues, onClose, onSave, submitLabel }) {
  const [values, setValues] = useState(initialValues);
  const [error, setError] = useState('');
  const disabledKeys = modal.mode === 'edit'
    ? fields.filter((field) => field.lockedOnEdit).map((field) => field.key)
    : [];

  const updateValue = (key, value) => {
    setValues((current) => ({ ...current, [key]: value }));
    setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const result = onSave(values);
    if (typeof result === 'string') {
      setError(result);
    } else {
      onClose();
    }
  };

  return (
    <Modal title={title} onClose={onClose}>
      <form className="spice-form" onSubmit={handleSubmit}>
        <FormFields
          fields={fields}
          values={values}
          onChange={updateValue}
          disabledKeys={disabledKeys}
        />
        {error && <p className="spice-form-error" role="alert">{error}</p>}
        <ModalActions onCancel={onClose} submitLabel={submitLabel} />
      </form>
    </Modal>
  );
}

export function EntityFormModal({ modal, onClose, onSave }) {
  const { config, record, entity } = modal;
  const title = `${record ? 'Edit' : 'Add'} ${entity === 'sites' ? 'Site' : entity === 'machinery' ? 'Machinery' : 'Personnel'}`;
  return (
    <ModalForm
      modal={{ ...modal, mode: record ? 'edit' : 'add' }}
      title={title}
      fields={config.fields}
      initialValues={record || modal.initialValues}
      onClose={onClose}
      onSave={onSave}
      submitLabel={record ? 'Save Changes' : `Add ${entity === 'sites' ? 'Site' : entity === 'machinery' ? 'Machinery' : 'Personnel'}`}
    />
  );
}

export function AllocationFormModal({ modal, onClose, onSave }) {
  return (
    <ModalForm
      modal={{ mode: 'add' }}
      title="Allocate Resources"
      fields={modal.fields}
      initialValues={modal.initialValues}
      onClose={onClose}
      onSave={onSave}
      submitLabel="Save Allocation"
    />
  );
}

export function ScheduleFormModal({ modal, onClose, onSave }) {
  return (
    <ModalForm
      modal={{ mode: 'add' }}
      title="Schedule Operation"
      fields={modal.fields}
      initialValues={modal.initialValues}
      onClose={onClose}
      onSave={onSave}
      submitLabel="Save Schedule"
    />
  );
}

export function AssignmentModal({ modal, onClose, onSave }) {
  const [site, setSite] = useState(modal.record.site || 'Unassigned');
  const assigned = site !== 'Unassigned';

  return (
    <Modal title={`Assign ${modal.record.id}`} onClose={onClose}>
      <form
        className="spice-form"
        onSubmit={(event) => {
          event.preventDefault();
          onSave(site);
          onClose();
        }}
      >
        <p className="spice-form-intro">
          Select an extraction site for this {modal.entity === 'machinery' ? 'machine' : 'personnel record'}.
          Assignment is stored locally for this demo.
        </p>
        <label className="spice-form-field" htmlFor="assignment-site">
          <span>Extraction Site</span>
          <select
            id="assignment-site"
            value={site}
            onChange={(event) => setSite(event.target.value)}
          >
            {modal.sites.map((option) => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        </label>
        <ModalActions onCancel={onClose} submitLabel={assigned ? 'Confirm Assignment' : 'Set Unassigned'} />
      </form>
    </Modal>
  );
}

export function InformationModal({ modal, onClose }) {
  return (
    <Modal title={modal.title || 'Demo Information'} onClose={onClose}>
      {modal.record ? (
        <div className="spice-modal-record">
          <div className="spice-modal-record__icon">
            <SpiceIcon name={modal.icon || 'reports'} size={23} />
          </div>
          <p>{modal.description || 'Simulated record details for this local demo workspace.'}</p>
          <dl>
            {Object.entries(modal.record)
              .filter(([key]) => key !== 'id')
              .map(([key, value]) => (
                <div key={key}>
                  <dt>{key.replace(/([A-Z])/g, ' $1')}</dt>
                  <dd>{String(value)}</dd>
                </div>
              ))}
          </dl>
        </div>
      ) : (
        <div className="spice-modal-information">
          <SpiceIcon name={modal.icon || 'operations'} size={26} />
          <p>{modal.description}</p>
          {modal.note && <small>{modal.note}</small>}
        </div>
      )}
      <div className="spice-modal__actions">
        <button className="spice-button spice-button--primary" type="button" onClick={onClose}>
          Acknowledge
        </button>
      </div>
    </Modal>
  );
}

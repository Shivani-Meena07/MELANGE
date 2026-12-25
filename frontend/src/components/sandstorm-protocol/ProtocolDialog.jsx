import React, { useState } from 'react';
import { REGIONS, RESPONSE_TEAMS, THREAT_LEVELS } from '../../data/sandstormProtocolDemo.js';
import { ActionButton } from '../spice-operations/SpiceUi.jsx';
import { ProtocolModal } from './SandstormComponents.jsx';

function ResponsePlanForm({ modal, onClose, onSave }) {
  const existing = modal.plan;
  const [values, setValues] = useState({
    name: existing?.name || '',
    region: existing?.region || REGIONS[0],
    threat: existing?.threat || 'High',
    team: existing?.team || RESPONSE_TEAMS[0],
    overview: existing?.overview || '',
  });

  const update = (key, value) => setValues((current) => ({ ...current, [key]: value }));
  const submit = (event) => {
    event.preventDefault();
    onSave(values, existing);
  };

  return (
    <ProtocolModal
      title={existing ? 'Edit Response Plan' : 'Create Response Plan'}
      onClose={onClose}
      size="wide"
    >
      <form className="spice-form" onSubmit={submit}>
        <div className="spice-form-grid">
          <label className="spice-form-field spice-form-field--wide">
            <span>Plan Name</span>
            <input required maxLength="100" value={values.name} onChange={(event) => update('name', event.target.value)} />
          </label>
          <label className="spice-form-field">
            <span>Affected Region</span>
            <select value={values.region} onChange={(event) => update('region', event.target.value)}>
              {REGIONS.map((region) => <option key={region}>{region}</option>)}
            </select>
          </label>
          <label className="spice-form-field">
            <span>Threat Level</span>
            <select value={values.threat} onChange={(event) => update('threat', event.target.value)}>
              {THREAT_LEVELS.map((level) => <option key={level}>{level}</option>)}
            </select>
          </label>
          <label className="spice-form-field">
            <span>Assigned Response Team</span>
            <select value={values.team} onChange={(event) => update('team', event.target.value)}>
              {RESPONSE_TEAMS.map((team) => <option key={team}>{team}</option>)}
            </select>
          </label>
          <label className="spice-form-field spice-form-field--wide">
            <span>Incident Overview</span>
            <textarea required rows="3" maxLength="300" value={values.overview} onChange={(event) => update('overview', event.target.value)} />
          </label>
        </div>
        <div className="spice-modal__actions">
          <ActionButton icon={null} variant="quiet" onClick={onClose}>Cancel</ActionButton>
          <ActionButton icon="operations" variant="primary" type="submit">
            {existing ? 'Save Plan' : 'Create Plan'}
          </ActionButton>
        </div>
      </form>
    </ProtocolModal>
  );
}

function AssignTeamForm({ modal, onClose, onSave }) {
  const [team, setTeam] = useState(modal.plan.team);
  return (
    <ProtocolModal title={`Assign Team · ${modal.plan.id}`} onClose={onClose}>
      <form
        className="spice-form"
        onSubmit={(event) => {
          event.preventDefault();
          onSave(team, modal.plan);
        }}
      >
        <p className="sandstorm-dialog-copy">Select a simulated response team for {modal.plan.name}.</p>
        <label className="spice-form-field">
          <span>Response Team</span>
          <select value={team} onChange={(event) => setTeam(event.target.value)}>
            {RESPONSE_TEAMS.map((option) => <option key={option}>{option}</option>)}
          </select>
        </label>
        <div className="spice-modal__actions">
          <ActionButton icon={null} variant="quiet" onClick={onClose}>Cancel</ActionButton>
          <ActionButton icon="assign" variant="primary" type="submit">Confirm Assignment</ActionButton>
        </div>
      </form>
    </ProtocolModal>
  );
}

export default function ProtocolDialog({ modal, onClose, onSavePlan, onAssignTeam }) {
  if (!modal) return null;
  if (modal.type === 'plan-form') {
    return <ResponsePlanForm modal={modal} onClose={onClose} onSave={onSavePlan} />;
  }
  if (modal.type === 'assign-team') {
    return <AssignTeamForm modal={modal} onClose={onClose} onSave={onAssignTeam} />;
  }

  return (
    <ProtocolModal title={modal.title} onClose={onClose} size={modal.size || 'normal'}>
      <div className="sandstorm-dialog-content">
        {modal.description && <p className="sandstorm-dialog-copy">{modal.description}</p>}
        {modal.items?.length > 0 && (
          <dl className="spice-detail-list sandstorm-detail-list">
            {modal.items.map((item) => (
              <div key={item.label}>
                <dt>{item.label}</dt>
                <dd>{item.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {modal.operations?.length > 0 && (
          <ul className="sandstorm-dialog-list">
            {modal.operations.map((operation) => <li key={operation}>{operation}</li>)}
          </ul>
        )}
        <div className="spice-modal__actions">
          <ActionButton icon="operations" variant="primary" onClick={onClose}>Acknowledge</ActionButton>
        </div>
      </div>
    </ProtocolModal>
  );
}

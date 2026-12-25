import React from 'react';
import { ActionButton } from '../spice-operations/SpiceUi.jsx';
import {
  DetailRows,
  ProgressTrack,
  ProtocolBadge,
  ProtocolHeading,
  ProtocolPanel,
  ProtocolStats,
  ProtocolTable,
} from './SandstormComponents.jsx';

const RESPONSE_STAT_ICONS = ['operations', 'personnel', 'warning', 'pulse'];

export default function ResponseSection({
  plans,
  selectedPlanId,
  onSelectPlan,
  onCreatePlan,
  onEditPlan,
  onAssignTeam,
  onUpdateStatus,
  onToggleChecklist,
  onActivatePlan,
}) {
  const selectedPlan = plans.find((plan) => plan.id === selectedPlanId) || plans[0];
  const stats = [
    { label: 'Active Response Plans', value: plans.filter((plan) => plan.status === 'Active').length, icon: RESPONSE_STAT_ICONS[0] },
    { label: 'Teams Deployed', value: new Set(plans.filter((plan) => plan.status === 'Active').map((plan) => plan.team)).size, icon: RESPONSE_STAT_ICONS[1] },
    { label: 'Operations Suspended', value: plans.filter((plan) => plan.status === 'Suspended').length, icon: RESPONSE_STAT_ICONS[2], tone: 'red' },
    { label: 'Response Readiness', value: '82%', icon: RESPONSE_STAT_ICONS[3], tone: 'amber' },
  ];
  const columns = [
    { key: 'id', label: 'Plan ID' },
    { key: 'name', label: 'Response Plan' },
    { key: 'region', label: 'Region' },
    { key: 'threat', label: 'Threat', status: true },
    { key: 'team', label: 'Assigned Team' },
    { key: 'status', label: 'Status', status: true },
    {
      key: 'progress',
      label: 'Progress',
      render: (plan) => <span>{plan.progress}%</span>,
    },
  ];

  return (
    <div className="spice-section-page sandstorm-section">
      <ProtocolHeading
        eyebrow="SANDSTORM PROTOCOL / RESPONSE"
        title="Emergency Response Command"
        description="Coordinate simulated response plans, teams, and safety checklists."
        actions={
          <ActionButton icon="plus" variant="primary" onClick={onCreatePlan}>
            Create Response Plan
          </ActionButton>
        }
      />
      <ProtocolStats items={stats} />

      <div className="sandstorm-management-grid sandstorm-response-grid">
        <ProtocolPanel
          className="sandstorm-list-panel"
          eyebrow="LOCAL RESPONSE REGISTER"
          title="Response Plans"
          action={<span className="sandstorm-panel-code">{plans.length} PLANS</span>}
        >
          <ProtocolTable
            columns={columns}
            records={plans}
            selectedId={selectedPlan?.id}
            onSelect={onSelectPlan}
            emptyMessage="No response plans have been added."
          />
          <p className="spice-table-note">Plans are local simulations; no emergency dispatch or external communication is connected.</p>
        </ProtocolPanel>

        <ProtocolPanel
          className="sandstorm-detail-panel sandstorm-plan-detail"
          eyebrow="RESPONSE PLAN DETAIL"
          title={selectedPlan?.name || 'Select a response plan'}
          action={selectedPlan && <ProtocolBadge value={selectedPlan.status} />}
        >
          {selectedPlan ? (
            <>
              <span className="spice-detail-panel__id">{selectedPlan.id}</span>
              <p className="sandstorm-detail-copy">{selectedPlan.overview}</p>
              <DetailRows
                items={[
                  { label: 'Affected Region', value: selectedPlan.region },
                  { label: 'Threat Level', value: <ProtocolBadge value={selectedPlan.threat} /> },
                  { label: 'Assigned Team', value: selectedPlan.team },
                  { label: 'Estimated Completion', value: selectedPlan.completion },
                ]}
              />

              <div className="sandstorm-plan-progress">
                <div><span>Current Progress</span><strong>{selectedPlan.progress}%</strong></div>
                <ProgressTrack value={selectedPlan.progress} />
              </div>

              <div className="sandstorm-plan-detail__section">
                <h4>Response Objectives</h4>
                <ul className="sandstorm-plain-list">
                  {selectedPlan.objectives.map((objective) => <li key={objective}>{objective}</li>)}
                </ul>
              </div>

              <div className="sandstorm-plan-detail__section">
                <h4>Step-by-Step Response Checklist</h4>
                <div className="sandstorm-checklist">
                  {selectedPlan.checklist.map((item) => (
                    <label className="sandstorm-checklist__item" key={item.id}>
                      <input
                        type="checkbox"
                        checked={item.complete}
                        onChange={() => onToggleChecklist(selectedPlan.id, item.id)}
                      />
                      <span>{item.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="sandstorm-plan-detail__section">
                <h4>Assigned Personnel</h4>
                <ul className="sandstorm-plain-list">
                  {selectedPlan.personnel.map((person) => <li key={person}>{person}</li>)}
                </ul>
                <h4>Required Equipment</h4>
                <ul className="sandstorm-plain-list">
                  {selectedPlan.equipment.map((equipment) => <li key={equipment}>{equipment}</li>)}
                </ul>
              </div>

              <label className="sandstorm-status-control">
                <span>Update Plan Status</span>
                <select
                  value={selectedPlan.status}
                  onChange={(event) => onUpdateStatus(selectedPlan.id, event.target.value)}
                >
                  {['Planned', 'Standby', 'Active', 'Suspended', 'Complete'].map((status) => (
                    <option value={status} key={status}>{status}</option>
                  ))}
                </select>
              </label>

              <div className="sandstorm-detail-actions">
                <ActionButton icon="edit" variant="quiet" onClick={() => onEditPlan(selectedPlan)}>
                  Edit Plan
                </ActionButton>
                <ActionButton icon="assign" variant="secondary" onClick={() => onAssignTeam(selectedPlan)}>
                  Assign Response Team
                </ActionButton>
                <ActionButton icon="warning" variant="primary" onClick={() => onActivatePlan(selectedPlan)}>
                  Activate Response Protocol
                </ActionButton>
              </div>
            </>
          ) : (
            <p className="spice-empty-note">Create or select a response plan to view its simulated response details.</p>
          )}
        </ProtocolPanel>
      </div>
    </div>
  );
}

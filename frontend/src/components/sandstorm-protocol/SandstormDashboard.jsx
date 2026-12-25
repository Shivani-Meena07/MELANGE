import React, { useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import AlertsSection from './AlertsSection.jsx';
import ForecastSection from './ForecastSection.jsx';
import ResponseSection from './ResponseSection.jsx';
import SafetySection from './SafetySection.jsx';

function DashboardDisclosure({ id, index, eyebrow, title, count, open, onToggle, sectionRef, children }) {
  return (
    <details
      className="sandstorm-dashboard-disclosure"
      open={open}
      ref={sectionRef}
      onToggle={(event) => onToggle(id, event.currentTarget.open)}
    >
      <summary>
        <span className="sandstorm-dashboard-disclosure__index">{index}</span>
        <span className="sandstorm-dashboard-disclosure__title">
          <small>{eyebrow}</small>
          <strong>{title}</strong>
        </span>
        <span className="sandstorm-dashboard-disclosure__count">{count}</span>
        <span className="sandstorm-dashboard-disclosure__indicator" aria-hidden="true" />
      </summary>
      <div className="sandstorm-dashboard-disclosure__content">{children}</div>
    </details>
  );
}

export default function SandstormDashboard({
  controls,
  onControl,
  alerts,
  selectedAlertId,
  onSelectAlert,
  onUpdateAlertStatus,
  onViewAlertDetails,
  onViewAffectedOperations,
  plans,
  selectedPlanId,
  onSelectPlan,
  onCreatePlan,
  onEditPlan,
  onAssignTeam,
  onUpdatePlanStatus,
  onToggleChecklist,
  onActivatePlan,
  personnel,
  selectedPersonnelId,
  onSelectPersonnel,
  onUpdatePersonnelStatus,
  onCheckInPersonnel,
  onViewPersonnelDetails,
  onViewProtocol,
}) {
  const [expanded, setExpanded] = useState({ alerts: true, response: false, safety: false });
  const refs = useRef({});
  const reducedMotion = useReducedMotion();

  const setDisclosure = (id, open) => {
    setExpanded((current) => ({ ...current, [id]: open }));
  };
  const openDisclosure = (id) => {
    setDisclosure(id, true);
    window.setTimeout(() => {
      refs.current[id]?.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
    }, 0);
  };

  return (
    <div className="sandstorm-dashboard">
      <ForecastSection controls={controls} onControl={onControl} onNavigate={openDisclosure} />

      <DashboardDisclosure
        id="alerts"
        index="01"
        eyebrow="LIVE ENVIRONMENTAL WARNINGS"
        title="Active Threat Alerts"
        count={`${alerts.filter((alert) => alert.status !== 'Resolved').length} OPEN`}
        open={expanded.alerts}
        onToggle={setDisclosure}
        sectionRef={(node) => { refs.current.alerts = node; }}
      >
        <AlertsSection
          alerts={alerts}
          selectedAlertId={selectedAlertId}
          onSelectAlert={onSelectAlert}
          onUpdateStatus={onUpdateAlertStatus}
          onViewDetails={onViewAlertDetails}
          onViewOperations={onViewAffectedOperations}
        />
      </DashboardDisclosure>

      <DashboardDisclosure
        id="response"
        index="02"
        eyebrow="COORDINATED FIELD ACTIONS"
        title="Response Plans & Safety Protocols"
        count={`${plans.filter((plan) => plan.status === 'Active').length} ACTIVE PLANS`}
        open={expanded.response}
        onToggle={setDisclosure}
        sectionRef={(node) => { refs.current.response = node; }}
      >
        <ResponseSection
          plans={plans}
          selectedPlanId={selectedPlanId}
          onSelectPlan={onSelectPlan}
          onCreatePlan={onCreatePlan}
          onEditPlan={onEditPlan}
          onAssignTeam={onAssignTeam}
          onUpdateStatus={onUpdatePlanStatus}
          onToggleChecklist={onToggleChecklist}
          onActivatePlan={onActivatePlan}
        />
      </DashboardDisclosure>

      <DashboardDisclosure
        id="safety"
        index="03"
        eyebrow="FIELD PERSONNEL / REGIONAL STATUS"
        title="Personnel Safety & Check-ins"
        count={`${personnel.filter((person) => person.status === 'At Risk' || person.status === 'Unconfirmed').length} NEED REVIEW`}
        open={expanded.safety}
        onToggle={setDisclosure}
        sectionRef={(node) => { refs.current.safety = node; }}
      >
        <SafetySection
          personnel={personnel}
          selectedPersonnelId={selectedPersonnelId}
          onSelectPersonnel={onSelectPersonnel}
          onUpdateStatus={onUpdatePersonnelStatus}
          onCheckIn={onCheckInPersonnel}
          onViewPerson={onViewPersonnelDetails}
          onViewProtocol={onViewProtocol}
        />
      </DashboardDisclosure>
    </div>
  );
}

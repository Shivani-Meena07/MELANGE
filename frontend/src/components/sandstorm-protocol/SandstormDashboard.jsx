import React, { useRef } from 'react';
import { useReducedMotion } from 'framer-motion';
import AlertsSection from './AlertsSection.jsx';
import ForecastSection from './ForecastSection.jsx';
import ResponseSection from './ResponseSection.jsx';
import SafetySection from './SafetySection.jsx';

export default function SandstormDashboard({
  threatDashboard,
  alertSource,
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
  const refs = useRef({});
  const reducedMotion = useReducedMotion();

  const navigateToSection = (id) => {
    refs.current[id]?.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return (
    <div className="sandstorm-dashboard">
      <ForecastSection
        threatDashboard={threatDashboard}
        controls={controls}
        onControl={onControl}
        onNavigate={navigateToSection}
      />
      <AlertsSection
        sectionRef={(node) => { refs.current.alerts = node; }}
        alerts={alerts}
        alertSource={alertSource}
        selectedAlertId={selectedAlertId}
        onSelectAlert={onSelectAlert}
        onUpdateStatus={onUpdateAlertStatus}
        onViewDetails={onViewAlertDetails}
        onViewOperations={onViewAffectedOperations}
      />
      <ResponseSection
        sectionRef={(node) => { refs.current.response = node; }}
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
      <SafetySection
        sectionRef={(node) => { refs.current.safety = node; }}
        personnel={personnel}
        selectedPersonnelId={selectedPersonnelId}
        onSelectPersonnel={onSelectPersonnel}
        onUpdateStatus={onUpdatePersonnelStatus}
        onCheckIn={onCheckInPersonnel}
        onViewPerson={onViewPersonnelDetails}
        onViewProtocol={onViewProtocol}
      />
    </div>
  );
}

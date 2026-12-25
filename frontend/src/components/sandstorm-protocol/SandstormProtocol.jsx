import React, { useCallback, useEffect, useState } from 'react';
import {
  ALERT_RECORDS,
  DEFAULT_SETTINGS,
  INCIDENT_HISTORY,
  PERSONNEL_RECORDS,
  RESPONSE_PLANS,
} from '../../data/sandstormProtocolDemo.js';
import AlertsSection from './AlertsSection.jsx';
import ForecastSection from './ForecastSection.jsx';
import HistorySection from './HistorySection.jsx';
import ProtocolDialog from './ProtocolDialog.jsx';
import ResponseSection from './ResponseSection.jsx';
import SafetySection from './SafetySection.jsx';
import SandstormLayout from './SandstormLayout.jsx';
import SettingsSection from './SettingsSection.jsx';
import '../../styles/sandstorm-protocol.css';

function initialSettings() {
  return {
    alerts: { ...DEFAULT_SETTINGS.alerts },
    thresholds: { ...DEFAULT_SETTINGS.thresholds },
    safety: { ...DEFAULT_SETTINGS.safety },
    display: { ...DEFAULT_SETTINGS.display },
  };
}

function nextPlanId(plans) {
  const maxId = plans.reduce((max, plan) => {
    const match = plan.id.match(/(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 200);
  return `RSP-${maxId + 1}`;
}

export default function SandstormProtocol({ onBack }) {
  const [activeSection, setActiveSection] = useState('forecast');
  const [alerts, setAlerts] = useState(() => ALERT_RECORDS.map((alert) => ({ ...alert })));
  const [plans, setPlans] = useState(() => RESPONSE_PLANS.map((plan) => ({
    ...plan,
    objectives: [...plan.objectives],
    checklist: plan.checklist.map((item) => ({ ...item })),
    personnel: [...plan.personnel],
    equipment: [...plan.equipment],
  })));
  const [personnel, setPersonnel] = useState(() => PERSONNEL_RECORDS.map((person) => ({ ...person })));
  const [incidents] = useState(() => INCIDENT_HISTORY.map((incident) => ({ ...incident })));
  const [settings, setSettings] = useState(initialSettings);
  const [controls, setControls] = useState({ shields: false, secure: false, teams: false });
  const [selectedAlertId, setSelectedAlertId] = useState(ALERT_RECORDS[0]?.id);
  const [selectedPlanId, setSelectedPlanId] = useState(RESPONSE_PLANS[0]?.id);
  const [selectedPersonnelId, setSelectedPersonnelId] = useState(PERSONNEL_RECORDS[0]?.id);
  const [selectedIncidentId, setSelectedIncidentId] = useState(INCIDENT_HISTORY[0]?.id);
  const [modal, setModal] = useState(null);
  const [notice, setNotice] = useState('');

  const closeModal = useCallback(() => setModal(null), []);
  const notify = useCallback((message) => setNotice(message), []);

  useEffect(() => {
    if (!notice) return undefined;
    const timeout = window.setTimeout(() => setNotice(''), 4000);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  const updateAlertStatus = (id, status) => {
    setAlerts((current) => current.map((alert) => (
      alert.id === id ? { ...alert, status } : alert
    )));
    notify(`${id} marked ${status.toLowerCase()} in the local alert register.`);
  };

  const toggleControl = (id, label) => {
    setControls((current) => {
      const active = !current[id];
      notify(`${label} ${active ? 'activated' : 'deactivated'} in local simulation.`);
      return { ...current, [id]: active };
    });
  };

  const savePlan = (values, existing) => {
    if (existing) {
      setPlans((current) => current.map((plan) => (
        plan.id === existing.id ? { ...plan, ...values } : plan
      )));
      setSelectedPlanId(existing.id);
      notify(`${existing.id} response plan updated locally.`);
    } else {
      const plan = {
        id: nextPlanId(plans),
        ...values,
        status: 'Planned',
        progress: 0,
        objectives: ['Confirm affected team check-ins', 'Secure the regional perimeter', 'Record the all-clear'],
        checklist: [
          { id: 'c1', label: 'Confirm affected team check-ins', complete: false },
          { id: 'c2', label: 'Secure the regional perimeter', complete: false },
          { id: 'c3', label: 'Record the all-clear', complete: false },
        ],
        personnel: [],
        equipment: ['Regional safety kit', 'Dust-seal PPE', 'Command comms unit'],
        completion: 'Pending local plan review',
      };
      setPlans((current) => [plan, ...current]);
      setSelectedPlanId(plan.id);
      notify(`${plan.id} response plan created in the local register.`);
    }
    setModal(null);
  };

  const assignPlanTeam = (team, plan) => {
    setPlans((current) => current.map((item) => (
      item.id === plan.id ? { ...item, team } : item
    )));
    setModal(null);
    notify(`${team} assigned to ${plan.id} locally.`);
  };

  const updatePlanStatus = (id, status) => {
    setPlans((current) => current.map((plan) => (
      plan.id === id ? { ...plan, status } : plan
    )));
    notify(`${id} status updated to ${status}.`);
  };

  const toggleChecklist = (planId, itemId) => {
    setPlans((current) => current.map((plan) => {
      if (plan.id !== planId) return plan;
      const checklist = plan.checklist.map((item) => (
        item.id === itemId ? { ...item, complete: !item.complete } : item
      ));
      const completeCount = checklist.filter((item) => item.complete).length;
      return {
        ...plan,
        checklist,
        progress: Math.round((completeCount / checklist.length) * 100),
      };
    }));
  };

  const activatePlan = (plan) => {
    setPlans((current) => current.map((item) => (
      item.id === plan.id ? { ...item, status: 'Active' } : item
    )));
    notify(`${plan.id} response protocol activated in local simulation.`);
  };

  const updatePersonnelStatus = (id, status) => {
    setPersonnel((current) => current.map((person) => (
      person.id === id ? { ...person, status } : person
    )));
    notify(`${id} demo safety status updated to ${status}.`);
  };

  const checkInPersonnel = (id) => {
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setPersonnel((current) => current.map((person) => (
      person.id === id ? { ...person, status: 'Safe', checkIn: `${time} · Today` } : person
    )));
    notify(`${id} marked safe and checked in locally.`);
  };

  const updateSettings = (group, key, value) => {
    setSettings((current) => ({
      ...current,
      [group]: { ...current[group], [key]: value },
    }));
  };

  const saveSettings = () => notify('Sandstorm Protocol preferences saved for this demo session.');
  const resetSettings = () => {
    setSettings(initialSettings());
    notify('Sandstorm Protocol settings restored to defaults.');
  };

  const openAlertDetails = (alert) => {
    setModal({
      type: 'details',
      title: `Alert Detail · ${alert.id}`,
      description: alert.description,
      items: [
        { label: 'Severity', value: alert.severity },
        { label: 'Affected Region', value: alert.region },
        { label: 'Detected', value: alert.detected },
        { label: 'Current Status', value: alert.status },
        { label: 'Potential Consequences', value: alert.consequences },
        { label: 'Recommended Precautions', value: alert.precautions },
      ],
    });
  };

  const openAffectedOperations = (alert) => {
    setModal({
      type: 'details',
      title: `Affected Operations · ${alert.id}`,
      description: `Simulated operations associated with the ${alert.region} alert.`,
      operations: alert.operations,
    });
  };

  const openPersonnelDetails = (person) => {
    setModal({
      type: 'details',
      title: `Personnel Detail · ${person.id}`,
      description: 'Simulated personnel safety record. No live location or communications data is connected.',
      items: [
        { label: 'Name', value: person.name },
        { label: 'Role', value: person.role },
        { label: 'Assigned Region', value: person.region },
        { label: 'Safety Status', value: person.status },
        { label: 'Last Check-in', value: person.checkIn },
        { label: 'Assigned Operation', value: person.operation },
      ],
    });
  };

  const openSafetyProtocol = (protocol) => {
    setModal({
      type: 'details',
      title: `${protocol.id} · ${protocol.title}`,
      description: protocol.description,
    });
  };

  const openIncidentDetails = (incident) => {
    setModal({
      type: 'details',
      title: `Incident Report · ${incident.id}`,
      description: incident.description,
      items: [
        { label: 'Incident', value: incident.name },
        { label: 'Region', value: incident.region },
        { label: 'Severity', value: incident.severity },
        { label: 'Date / Duration', value: `${incident.date} · ${incident.duration}` },
        { label: 'Environmental Conditions', value: incident.conditions },
        { label: 'Operations Impacted', value: incident.operations },
        { label: 'Response Actions', value: incident.response },
        { label: 'Personnel Safety Outcome', value: incident.outcome },
      ],
    });
  };

  let content;
  if (activeSection === 'forecast') {
    content = (
      <ForecastSection
        controls={controls}
        onControl={toggleControl}
        onNavigate={setActiveSection}
      />
    );
  } else if (activeSection === 'alerts') {
    content = (
      <AlertsSection
        alerts={alerts}
        selectedAlertId={selectedAlertId}
        onSelectAlert={(alert) => setSelectedAlertId(alert.id)}
        onUpdateStatus={updateAlertStatus}
        onViewDetails={openAlertDetails}
        onViewOperations={openAffectedOperations}
      />
    );
  } else if (activeSection === 'response') {
    content = (
      <ResponseSection
        plans={plans}
        selectedPlanId={selectedPlanId}
        onSelectPlan={(plan) => setSelectedPlanId(plan.id)}
        onCreatePlan={() => setModal({ type: 'plan-form' })}
        onEditPlan={(plan) => setModal({ type: 'plan-form', plan })}
        onAssignTeam={(plan) => setModal({ type: 'assign-team', plan })}
        onUpdateStatus={updatePlanStatus}
        onToggleChecklist={toggleChecklist}
        onActivatePlan={activatePlan}
      />
    );
  } else if (activeSection === 'safety') {
    content = (
      <SafetySection
        personnel={personnel}
        selectedPersonnelId={selectedPersonnelId}
        onSelectPersonnel={(person) => setSelectedPersonnelId(person.id)}
        onUpdateStatus={updatePersonnelStatus}
        onCheckIn={checkInPersonnel}
        onViewPerson={openPersonnelDetails}
        onViewProtocol={openSafetyProtocol}
      />
    );
  } else if (activeSection === 'history') {
    content = (
      <HistorySection
        incidents={incidents}
        selectedIncidentId={selectedIncidentId}
        onSelectIncident={(incident) => setSelectedIncidentId(incident.id)}
        onViewIncident={openIncidentDetails}
      />
    );
  } else {
    content = (
      <SettingsSection
        settings={settings}
        onChange={updateSettings}
        onSave={saveSettings}
        onReset={resetSettings}
      />
    );
  }

  return (
    <SandstormLayout
      activeSection={activeSection}
      onSectionChange={setActiveSection}
      onBack={onBack}
      notice={notice}
    >
      {content}
      {modal && (
        <ProtocolDialog
          key={`${modal.type}-${modal.plan?.id || modal.title || 'new'}`}
          modal={modal}
          onClose={closeModal}
          onSavePlan={savePlan}
          onAssignTeam={assignPlanTeam}
        />
      )}
    </SandstormLayout>
  );
}

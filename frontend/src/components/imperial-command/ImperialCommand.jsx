import React, { useCallback, useEffect, useState } from 'react';
import {
  COMMAND_REPORTS,
  IMPERIAL_SECTIONS,
  OPERATION_RECORDS,
} from '../../data/imperialCommandDemo.js';
import SpiceOperationsLayout from '../spice-operations/SpiceOperationsLayout.jsx';
import {
  CommandOverview,
  EnvironmentalStatus,
  OperationsMonitor,
  PersonnelSecurity,
  ResourceIntelligence,
  SystemReports,
  IMPERIAL_ROUTES,
} from './ImperialSections.jsx';
import '../../styles/imperial-command.css';

function getNextReportId(records) {
  const highest = records.reduce((max, record) => {
    const match = String(record.id).match(/(\d+)$/);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 2600);
  return `SYS-${highest + 1}`;
}

export default function ImperialCommand({ onBack }) {
  const [activeSection, setActiveSection] = useState('overview');
  const [reports, setReports] = useState(() => COMMAND_REPORTS.map((report) => ({ ...report })));
  const [notice, setNotice] = useState('');
  const currentSection = IMPERIAL_SECTIONS.find((item) => item.id === activeSection) || IMPERIAL_SECTIONS[0];

  const notify = useCallback((message) => setNotice(message), []);
  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(''), 3800);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const navigateToModule = (route) => {
    if (route === IMPERIAL_ROUTES.command) {
      setActiveSection('overview');
    } else {
      window.location.hash = route;
    }
  };

  const generateReport = (category) => {
    const date = new Date().toISOString().slice(0, 10);
    const report = {
      id: getNextReportId(reports),
      name: `${category} Command Summary`,
      category,
      date,
      status: 'Generated',
    };
    setReports((current) => [report, ...current]);
    notify(`${report.id} generated locally for the ${category.toLowerCase()} category.`);
  };

  let content;
  if (activeSection === 'overview') {
    content = <CommandOverview onRouteNavigate={navigateToModule} />;
  } else if (activeSection === 'operations') {
    content = <OperationsMonitor records={OPERATION_RECORDS} />;
  } else if (activeSection === 'resources') {
    content = <ResourceIntelligence />;
  } else if (activeSection === 'environment') {
    content = <EnvironmentalStatus onOpenProtocol={() => navigateToModule(IMPERIAL_ROUTES.environment)} />;
  } else if (activeSection === 'personnel') {
    content = <PersonnelSecurity />;
  } else {
    content = <SystemReports reports={reports} onGenerate={generateReport} />;
  }

  return (
    <SpiceOperationsLayout
      className="imperial-command"
      activeSection={activeSection}
      sectionTitle={currentSection.label}
      moduleName="IMPERIAL COMMAND"
      moduleSubtitle="Command Centre Dashboard"
      brandCaption="ARRAKIS COMMAND SYSTEM"
      sections={IMPERIAL_SECTIONS}
      sidebarHeading="COMMAND"
      footerLabel="SECURE COMMAND LINK"
      onSectionChange={setActiveSection}
      onBack={onBack}
      notice={notice}
    >
      {content}
    </SpiceOperationsLayout>
  );
}

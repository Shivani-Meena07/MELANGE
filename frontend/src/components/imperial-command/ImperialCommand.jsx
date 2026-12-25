import React from 'react';
import SpiceOperationsLayout from '../spice-operations/SpiceOperationsLayout.jsx';
import SpiceIntelligenceDashboard from './ImperialSections.jsx';
import '../../styles/imperial-command.css';

export default function ImperialCommand({ onBack }) {
  return (
    <SpiceOperationsLayout
      className="imperial-command"
      moduleName="IMPERIAL COMMAND"
      moduleSubtitle="Spice Intelligence Dashboard"
      brandCaption="ARRAKIS COMMAND SYSTEM"
      onBack={onBack}
      showSidebar={false}
    >
      <SpiceIntelligenceDashboard onNavigate={(route) => { window.location.hash = route; }} />
    </SpiceOperationsLayout>
  );
}

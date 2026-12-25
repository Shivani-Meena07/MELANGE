import React, { lazy, Suspense, useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import ArrakisScan from './arrakis-scan/ArrakisScan.jsx';
import ParticleField from './ParticleField.jsx';
import SpiceOperations from './spice-operations/SpiceOperations.jsx';
import SandstormProtocol from './sandstorm-protocol/SandstormProtocol.jsx';

const ImperialCommand = lazy(() => import('./imperial-command/ImperialCommand.jsx'));
const WaterReserves = lazy(() => import('./water-reserves/WaterReserves.jsx'));
const HarvesterControl = lazy(() => import('./harvester-control/HarvesterControl.jsx'));
const DuneArchives = lazy(() => import('./dune-archives/DuneArchives.jsx'));

const MODULES = [
  {
    id: 'resource-mapping',
    label: 'Resource Mapping',
    displayLabel: 'ARRAKIS SCAN',
    screen: 1,
  },
  {
    id: 'extraction-planning',
    label: 'Extraction Planning',
    displayLabel: 'SPICE OPERATIONS',
    screen: 2,
  },
  {
    id: 'environmental-threats',
    label: 'Environmental Threat Prediction & Response',
    displayLabel: 'SANDSTORM PROTOCOL',
    screen: 3,
  },
  {
    id: 'command-centre',
    label: 'Command Centre Dashboard',
    displayLabel: 'IMPERIAL COMMAND',
    screen: 4,
  },
  {
    id: 'water-reserves',
    label: 'Stillsuit Reserves',
    displayLabel: 'STILLSUIT RESERVES',
    screen: 5,
  },
  {
    id: 'machinery-allocation',
    label: 'Machinery Management',
    displayLabel: 'HARVESTER CONTROL',
    screen: 6,
  },
  {
    id: 'maintenance-history',
    label: 'Maintenance & Incident History',
    displayLabel: 'DUNE ARCHIVES',
    screen: 7,
  },
];

const MONITOR_HOTSPOTS = [
  { screen: 1, left: 20.2, top: 28.6, width: 9.2, height: 9.6 },
  { screen: 2, left: 31.1, top: 27.9, width: 8.4, height: 9.6 },
  { screen: 3, left: 41.2, top: 27.8, width: 8.3, height: 9.2 },
  { screen: 4, left: 51.1, top: 27.6, width: 8.7, height: 8.2 },
  { screen: 5, left: 61, top: 27.9, width: 8.4, height: 8.6 },
  { screen: 6, left: 70.3, top: 28, width: 8.8, height: 10.1 },
  { screen: 7, left: 80.2, top: 27.8, width: 8.4, height: 9.4 },
];

function getModuleFromHash() {
  const hash = window.location.hash.slice(1);
  return MODULES.some((module) => module.id === hash) ? hash : null;
}

export default function ControlRoom({ reducedMotion: parentReducedMotion }) {
  const prefersReducedMotion = useReducedMotion();
  const reducedMotion = parentReducedMotion || prefersReducedMotion;
  const [activeModule, setActiveModule] = useState(getModuleFromHash);

  useEffect(() => {
    const syncModuleFromHistory = () => setActiveModule(getModuleFromHash());
    window.addEventListener('hashchange', syncModuleFromHistory);
    window.addEventListener('popstate', syncModuleFromHistory);

    return () => {
      window.removeEventListener('hashchange', syncModuleFromHistory);
      window.removeEventListener('popstate', syncModuleFromHistory);
    };
  }, []);

  const selectedModule = MODULES.find((module) => module.id === activeModule);
  const returnToCommand = () => {
    window.history.replaceState(
      null,
      '',
      `${window.location.pathname}${window.location.search}`,
    );
    setActiveModule(null);
  };

  if (selectedModule?.id === 'resource-mapping') {
    const proceedToExtractionPlanning = () => {
      window.location.hash = 'extraction-planning';
    };

    return (
      <ArrakisScan
        onBack={returnToCommand}
        onProceed={proceedToExtractionPlanning}
      />
    );
  }

  if (selectedModule?.id === 'extraction-planning') {
    return <SpiceOperations onBack={returnToCommand} />;
  }

  if (selectedModule?.id === 'environmental-threats') {
    return <SandstormProtocol onBack={returnToCommand} />;
  }

  if (selectedModule?.id === 'command-centre') {
    return (
      <Suspense fallback={<div className="module-chunk-loading" role="status">LOADING COMMAND CENTRE...</div>}>
        <ImperialCommand onBack={returnToCommand} />
      </Suspense>
    );
  }

  if (selectedModule?.id === 'water-reserves') {
    return (
      <Suspense fallback={<div className="module-chunk-loading" role="status">OPENING STILLSUIT RESERVES...</div>}>
        <WaterReserves onBack={returnToCommand} />
      </Suspense>
    );
  }

  if (selectedModule?.id === 'machinery-allocation') {
    return (
      <Suspense fallback={<div className="module-chunk-loading" role="status">LOADING FLEET SYSTEMS...</div>}>
        <HarvesterControl onBack={returnToCommand} />
      </Suspense>
    );
  }

  if (selectedModule?.id === 'maintenance-history') {
    return (
      <Suspense fallback={<div className="module-chunk-loading" role="status">OPENING SECURE ARCHIVE...</div>}>
        <DuneArchives onBack={returnToCommand} />
      </Suspense>
    );
  }

  return (
    <motion.main
      className="control-room-screen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: reducedMotion ? 0 : 1.25, ease: 'easeInOut' }}
      aria-label={selectedModule ? selectedModule.label : 'MELANGE control room'}
    >
      <div className="control-room-scene" aria-hidden="true">
        <div className="control-room-image-frame">
          <img
            className="control-room-image"
            src="/images/control-room.png"
            alt=""
            fetchPriority="high"
          />
        </div>
        <div className="control-room-atmosphere" />
        <div className="control-room-vignette" />
      </div>

      <ParticleField scene="control-room" />

      <nav className="monitor-navigation" aria-label="Control room modules">
        {MONITOR_HOTSPOTS.map((hotspot) => {
          const module = MODULES.find(
            (item) => item.screen === hotspot.screen,
          );

          return (
            <a
              className="monitor-hotspot"
              key={hotspot.screen}
              href={`#${module.id}`}
              aria-label={`Open ${module.label}`}
              data-label={module.displayLabel}
              style={{
                left: `${hotspot.left}%`,
                top: `${hotspot.top}%`,
                width: `${hotspot.width}%`,
                height: `${hotspot.height}%`,
              }}
            />
          );
        })}
      </nav>

      {selectedModule && (
        <motion.section
          className="module-placeholder"
          key={selectedModule.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: reducedMotion ? 0 : 0.7 }}
          aria-live="polite"
        >
          <p>COMMAND INTERFACE</p>
          <h1>MODULE INTERFACE</h1>
          <span>MODULE INTERFACE RESERVED</span>
        </motion.section>
      )}
    </motion.main>
  );
}

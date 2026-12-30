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
    label: 'Water Reserves',
    displayLabel: 'WATER RESERVES',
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

const MISSION_BRIEFING = [
  'WELCOME, COMMANDER!!',
  'Your mission begins here, Commander.',
  'The sands of Arrakis await your command. Enter the control centre and take your place in the fate of the desert.',
  'Select a computer station to access its module.',
  'THE FUTURE OF ARRAKIS IS IN YOUR HANDS.',
];
const MISSION_BRIEFING_LENGTH = MISSION_BRIEFING.reduce(
  (length, line) => length + line.length,
  0,
);
let missionBriefingCompleted = false;

function getTypedMissionLines(visibleCharacters) {
  let offset = 0;
  return MISSION_BRIEFING.map((text) => {
    const start = offset;
    offset += text.length;
    return {
      text,
      visible: text.slice(0, Math.max(0, visibleCharacters - start)),
      typing: visibleCharacters >= start && visibleCharacters < offset,
    };
  });
}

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
  const [visibleMissionCharacters, setVisibleMissionCharacters] = useState(
    () => missionBriefingCompleted ? MISSION_BRIEFING_LENGTH : 0,
  );

  useEffect(() => {
    const syncModuleFromHistory = () => setActiveModule(getModuleFromHash());
    window.addEventListener('hashchange', syncModuleFromHistory);
    window.addEventListener('popstate', syncModuleFromHistory);

    return () => {
      window.removeEventListener('hashchange', syncModuleFromHistory);
      window.removeEventListener('popstate', syncModuleFromHistory);
    };
  }, []);

  useEffect(() => {
    if (missionBriefingCompleted) {
      setVisibleMissionCharacters(MISSION_BRIEFING_LENGTH);
      return undefined;
    }

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      missionBriefingCompleted = true;
      setVisibleMissionCharacters(MISSION_BRIEFING_LENGTH);
      return undefined;
    }

    let visibleCharacters = 0;
    const timer = window.setInterval(() => {
      visibleCharacters = Math.min(
        visibleCharacters + 1,
        MISSION_BRIEFING_LENGTH,
      );
      setVisibleMissionCharacters(visibleCharacters);

      if (visibleCharacters === MISSION_BRIEFING_LENGTH) {
        missionBriefingCompleted = true;
        window.clearInterval(timer);
      }
    }, 60);

    return () => window.clearInterval(timer);
  }, []);

  const missionLines = getTypedMissionLines(visibleMissionCharacters);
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
      <Suspense fallback={<div className="module-chunk-loading" role="status">OPENING WATER RESERVES...</div>}>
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
        <h1 className="control-room-mission-heading" aria-label={MISSION_BRIEFING[0]}>
          <span aria-hidden="true">
            {missionLines[0].visible}
            {missionLines[0].typing && <i className="mission-briefing-cursor" />}
          </span>
        </h1>

        <section
          className={`control-room-mission-briefing${visibleMissionCharacters >= MISSION_BRIEFING[0].length ? ' control-room-mission-briefing--active' : ''}`}
          aria-label="Mission briefing"
          aria-live="off"
        >
          <p aria-label={MISSION_BRIEFING[1]}>
            <span aria-hidden="true">
              {missionLines[1].visible}
              {missionLines[1].typing && <i className="mission-briefing-cursor" />}
            </span>
          </p>
          <p aria-label={MISSION_BRIEFING[2]}>
            <span aria-hidden="true">
              {missionLines[2].visible}
              {missionLines[2].typing && <i className="mission-briefing-cursor" />}
            </span>
          </p>
          <p aria-label={MISSION_BRIEFING[3]}>
            <span aria-hidden="true">
              {missionLines[3].visible}
              {missionLines[3].typing && <i className="mission-briefing-cursor" />}
            </span>
          </p>
          <p className="control-room-mission-briefing__final" aria-label={MISSION_BRIEFING[4]}>
            <strong aria-hidden="true">
              {missionLines[4].visible}
              {missionLines[4].typing && <i className="mission-briefing-cursor" />}
            </strong>
          </p>
        </section>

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

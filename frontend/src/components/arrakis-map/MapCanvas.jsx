import CameraControls from './CameraControls.jsx';
import ShieldLayer from './shields/ShieldLayer.jsx';
import ThreatLayer, { ThreatLabels } from './threats/ThreatLayer.jsx';
import { useReducedMotion } from 'framer-motion';
import MachineryLayer from './machinery/MachineryLayer.jsx';
import { SiteLayer, SiteButtons } from './zones/SiteLayer.jsx';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import SectorSurface from './SectorSurface.jsx';

function AnimationClock({ elapsed }) {
  const reduced = useReducedMotion();
  useFrame((_, delta) => {
    if (!reduced) elapsed.current += Math.min(delta, .1);
  }, -1);
  const invalidate = useThree(state => state.invalidate);
  useEffect(() => {
    invalidate();
    if (reduced) return;
    const timer = setInterval(() => {
      if (!document.hidden) invalidate();
    }, 1000 / 30);
    return () => clearInterval(timer);
  }, [invalidate, reduced]);

  return null;
}

function ContextMonitor({ onLoss }) {
  const canvas = useThree(state => state.gl.domElement);
  useEffect(() => {
    canvas.addEventListener('webglcontextlost', onLoss);
    return () => canvas.removeEventListener('webglcontextlost', onLoss);
  }, [canvas, onLoss]);
  return null;
}

export default function MapCanvas({ sites, fleet, events, demoMode, onReady, activeFilters, selectedId, onSelect, fallback }) {
  const risks = events.length > 0 && activeFilters.has('risk-zones');
  const machines = fleet.length > 0 && activeFilters.has('active-sites');
  const frames = useMemo(() => ({ current: new Map() }), [demoMode, machines]);
  const material = useRef();
  const elapsed = useRef(4);
  const readout = useMemo(() => ({ current: null }), [selectedId]);
  const labels = useRef([]);
  const buttons = useRef([]);
  const projectedSites = useRef([]);
  const [available, setAvailable] = useState(true);

  if (!available) return fallback;

  return (
    <>
      <Canvas
        orthographic
        camera={{ position: [0, 64, 52], near: 1, far: 200, zoom: 1 }}
        frameloop="demand"
        dpr={[1, 1.5]}
        gl={{ antialias: false }}
      >
        <ContextMonitor onLoss={() => setAvailable(false)} />
        <CameraControls sites={sites} onReady={onReady} />
        {(risks || machines) && <AnimationClock elapsed={elapsed} />}
        <SectorSurface sites={sites} activeFilters={activeFilters} material={material} />
        <SiteLayer sites={sites} buttons={buttons} projectedSites={projectedSites} />
        {risks && <ThreatLayer events={events} projectedSites={projectedSites} elapsed={elapsed} selectedId={selectedId} material={material} labels={labels} />}
        {machines && <MachineryLayer fleet={fleet} frames={frames} elapsed={elapsed} />}
        {machines && <ShieldLayer fleet={fleet} frames={frames} elapsed={elapsed} selectedId={selectedId} readout={readout} />}
      </Canvas>
      {risks && <ThreatLabels events={events} labels={labels} />}
      {machines && fleet.some(unit => unit.siteId === selectedId) && (
        <div key={selectedId} ref={readout} className="sector-mission" />
      )}
      <SiteButtons sites={sites} buttons={buttons} selectedId={selectedId} onSelect={onSelect} />
    </>
  );
}

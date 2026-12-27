import { fleet } from './machinery/routes.js';
import ShieldLayer from './shields/ShieldLayer.jsx';
import ThreatLayer, { ThreatLabels } from './threats/ThreatLayer.jsx';
import { useReducedMotion } from 'framer-motion';
import MachineryLayer from './machinery/MachineryLayer.jsx';
import { SiteLayer, SiteButtons } from './zones/SiteLayer.jsx';
import { CameraContext } from './CameraContext.js';
import { useContext, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { MapControls } from '@react-three/drei';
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

function CameraControls() {
  const size = useThree(state => state.size);
  const scale = Math.max(size.width / 64, size.height / 36);

  const camera = useThree(state => state.camera);
  const register = useContext(CameraContext);
  const invalidate = useThree(state => state.invalidate);
  const previousScale = useRef(1);
  const controls = useRef(null);

  useLayoutEffect(() => {
    camera.zoom *= scale / previousScale.current;
    previousScale.current = scale;
    camera.updateProjectionMatrix();
  }, [camera, scale]);

  useEffect(() => {
    if (!register) return;
    register({
      adjust(factor) {
        if (factor === 0) {
          controls.current.target.set(0, 0, 0);
          camera.position.set(0, 64, 52);
          camera.zoom = scale;
        } else {
          camera.zoom = Math.max(scale, Math.min(scale * 4, camera.zoom * factor));
        }
        camera.updateProjectionMatrix();
        controls.current.update();
        invalidate();
      },
    });
    return () => register(null);
  }, [camera, invalidate, register, scale]);

  return (
    <MapControls
      ref={controls}
      enableRotate={false}
      enableDamping={false}
      screenSpacePanning={false}
      minZoom={scale}
      maxZoom={scale * 4}
      onChange={() => {
        const { target, object } = controls.current;
        for (const axis of ['x', 'z']) {
          const bounded = Math.max(-12, Math.min(12, target[axis]));
          object.position[axis] += bounded - target[axis];
          target[axis] = bounded;
        }
      }}
    />
  );
}

function ContextMonitor({ onLoss }) {
  const canvas = useThree(state => state.gl.domElement);
  useEffect(() => {
    canvas.addEventListener('webglcontextlost', onLoss);
    return () => canvas.removeEventListener('webglcontextlost', onLoss);
  }, [canvas, onLoss]);
  return null;
}

export default function MapCanvas({ activeFilters, selectedId, onSelect, fallback }) {
  const risks = activeFilters.has('risk-zones');
  const machines = activeFilters.has('active-sites');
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
        <CameraControls />
        {(risks || machines) && <AnimationClock elapsed={elapsed} />}
        <SectorSurface activeFilters={activeFilters} material={material} />
        <SiteLayer buttons={buttons} projectedSites={projectedSites} />
        {risks && <ThreatLayer projectedSites={projectedSites} elapsed={elapsed} selectedId={selectedId} material={material} labels={labels} />}
        {machines && <MachineryLayer elapsed={elapsed} />}
        {machines && <ShieldLayer elapsed={elapsed} selectedId={selectedId} readout={readout} />}
      </Canvas>
      {risks && <ThreatLabels labels={labels} />}
      {machines && fleet.some(site => site.id === selectedId) && (
        <div key={selectedId} ref={readout} className="sector-mission" />
      )}
      <SiteButtons buttons={buttons} selectedId={selectedId} onSelect={onSelect} />
    </>
  );
}

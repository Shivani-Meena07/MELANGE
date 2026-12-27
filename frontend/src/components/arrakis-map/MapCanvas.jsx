import ThreatLayer, { ThreatLabels } from './threats/ThreatLayer.jsx';
import { useReducedMotion } from 'framer-motion';
import MachineryLayer from './machinery/MachineryLayer.jsx';
import { SiteLayer, SiteButtons } from './zones/SiteLayer.jsx';
import { CameraContext } from './CameraContext.js';
import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { MapControls } from '@react-three/drei';
import SectorSurface from './SectorSurface.jsx';

function AnimationClock() {
  const reduced = useReducedMotion();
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

export default function MapCanvas({ activeFilters, selectedId, onSelect }) {
  const risks = activeFilters.has('risk-zones');
  const machines = activeFilters.has('active-sites');
  const material = useRef();
  const labels = useRef([]);
  const buttons = useRef([]);
  const [available, setAvailable] = useState(() =>
    Boolean(document.createElement('canvas').getContext('webgl2')),
  );

  if (!available) return <span role="status">Terrain unavailable · WebGL 2 required</span>;

  return (
    <>
      <Canvas
        orthographic
        camera={{ position: [0, 64, 52], near: 1, far: 200, zoom: 1 }}
        frameloop="demand"
        dpr={[1, 1.5]}
      >
        <ContextMonitor onLoss={() => setAvailable(false)} />
        <CameraControls />
        {(risks || machines) && <AnimationClock />}
        <SectorSurface activeFilters={activeFilters} material={material} />
        {risks && <ThreatLayer selectedId={selectedId} material={material} labels={labels} />}
        {machines && <MachineryLayer />}
        <SiteLayer buttons={buttons} />
      </Canvas>
      {risks && <ThreatLabels labels={labels} />}
      <SiteButtons buttons={buttons} selectedId={selectedId} onSelect={onSelect} />
    </>
  );
}

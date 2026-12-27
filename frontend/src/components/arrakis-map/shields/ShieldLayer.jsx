import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { fleet, groundPose } from '../machinery/routes.js';
import { sampleMission } from './mission.js';
import { vertexShader, fragmentShader } from './material.js';
import './shields.css';

function Shield({ site, index, elapsed, readout }) {
  const dome = useRef();
  const uniforms = useMemo(() => ({
    seconds: { value: 0 }, charge: { value: 0 }, activation: { value: 0 },
    impact: { value: 0 }, bearing: { value: 0 },
  }), []);

  useFrame(() => {
    const time = elapsed.current;
    const { pose, activation, impact, bearing, reserve, energy, status, load } =
      sampleMission(site, index, time);
    const { base } = groundPose(pose);
    const mesh = dome.current;
    mesh.visible = activation > 0;
    mesh.position.set(pose.x, base + .14, pose.z);
    const u = mesh.material.uniforms;
    u.seconds.value = time;
    u.charge.value = energy;
    u.activation.value = activation;
    u.impact.value = impact;
    u.bearing.value = bearing;
    if (readout?.current) {
      const text = [
        `${site.id} · ${status}`,
        `Shield ${Math.round(energy * 100)}% · ${impact > .1 ? 'Impact' : activation > 0 ? 'On' : 'Standby'}`,
        `Load ${Math.round(load * 100)}% · Seam ${reserve.toFixed(1)}%`,
      ].join('\n');
      if (readout.current.textContent !== text) readout.current.textContent = text;
    }
  });

  return (
    <mesh ref={dome} scale={[2.1, 1.93, 2.1]} renderOrder={2}>
      <sphereGeometry args={[1, 40, 24, 0, Math.PI * 2, 0, Math.PI * .69]} />
      <shaderMaterial transparent depthWrite={false} uniforms={uniforms}
        vertexShader={vertexShader} fragmentShader={fragmentShader} />
    </mesh>
  );
}

export default function ShieldLayer({ elapsed, selectedId, readout }) {
  return fleet.map((site, index) => (
    <Shield key={site.id} site={site} index={index} elapsed={elapsed}
      readout={site.id === selectedId ? readout : null} />
  ));
}

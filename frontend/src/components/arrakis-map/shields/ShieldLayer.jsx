import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { vertexShader, fragmentShader } from './material.js';
import './shields.css';

function Shield({ id, elapsed, frames }) {
  const dome = useRef();
  const uniforms = useMemo(() => ({
    seconds: { value: 0 }, charge: { value: 0 }, activation: { value: 0 },
    impact: { value: 0 }, bearing: { value: 0 }, integrity: { value: 1 },
  }), []);

  useFrame(() => {
    const frame = frames.current.get(id);
    const mesh = dome.current;
    const shield = frame?.shield;
    mesh.visible = Boolean(shield?.activation);
    if (!mesh.visible) return;
    const { pose, ground } = frame;
    mesh.position.set(pose.x, ground.base + .14, pose.z);
    mesh.scale.set(shield.radius, shield.radius * .92, shield.radius);
    const u = mesh.material.uniforms;
    u.seconds.value = elapsed.current;
    u.charge.value = shield.energy;
    u.integrity.value = shield.integrity ?? 1;
    u.activation.value = shield.activation;
    u.impact.value = shield.impact;
    u.bearing.value = shield.bearing;
  });

  return (
    <mesh ref={dome} renderOrder={2}>
      <sphereGeometry args={[1, 40, 24, 0, Math.PI * 2, 0, Math.PI * .69]} />
      <shaderMaterial transparent depthWrite={false} uniforms={uniforms}
        vertexShader={vertexShader} fragmentShader={fragmentShader} />
    </mesh>
  );
}

const percent = n => Math.round(n * 100) + '%';

function describe(unit, frame) {
  if (!frame) return '';
  const { mission, shield } = frame;
  const header = [unit.siteId, mission?.status || unit.status];
  const details = [];
  if (shield) {
    header.push('Shield ' + percent(shield.energy), shield.impact > .1 ? 'Impact' :
      shield.activation > 0 ? 'On' : 'Standby');
    if (shield.integrity != null) details.push('Integrity ' + percent(shield.integrity));
  }
  if (mission?.progress != null) details.push('Progress ' + percent(mission.progress));
  if (mission?.load != null) details.push('Load ' + percent(mission.load));
  if (mission?.remaining != null) details.push('Seam ' + (mission.remaining * 100).toFixed(1) + '%');
  return [header.filter(Boolean).join(' · '), details.join(' · ')].filter(Boolean).join('\n');
}

export default function ShieldLayer({ fleet, frames, elapsed, selectedId, readout }) {
  const selected = fleet.find(unit => unit.siteId === selectedId);
  useFrame(() => {
    if (!readout.current) return;
    const text = selected ? describe(selected, frames.current.get(selected.id)) : '';
    if (readout.current.textContent !== text) readout.current.textContent = text;
  });
  return fleet.filter(unit => unit.sample || unit.shield).map(unit => (
    <Shield key={unit.id} id={unit.id} elapsed={elapsed} frames={frames} />
  ));
}

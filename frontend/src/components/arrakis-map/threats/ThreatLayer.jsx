import { mockLocations } from '../data/mockLocations.js';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';
import { Vector3 } from 'three';
import { events, sampleEvent } from './events.js';
import { terrainHeight } from '../terrain/terrain.js';
import './threats.css';

const count = 240;

export function ThreatLabels({ labels }) {
  return events.map(({ id, kind, label }, i) => (
    <span key={id} ref={node => { labels.current[i] = node; }}
      className={`sector-threat sector-threat--${kind}`}>{label}</span>
  ));
}

export default function ThreatLayer({ material, labels, selectedId }) {
  const selected = mockLocations.find(site => site.id === selectedId);
  const reduced = useReducedMotion();
  const elapsed = useRef(0);
  const dust = useRef();
  const positions = useMemo(() => new Float32Array(count * 3), []);
  const point = useMemo(() => new Vector3(), []);

  useFrame(({ camera, size }, delta) => {
    if (!reduced) elapsed.current += Math.min(delta, .1);
    const time = elapsed.current;
    const uniforms = material.current.uniforms;
    uniforms.eventTime.value = time;
    camera.updateMatrixWorld();

    events.forEach((event, index) => {
      const { x, z, radius, strength } = sampleEvent(event, time);
      uniforms[event.kind].value.set(x, z, radius, strength);
      const label = labels.current[index];
      if (label) {
        point.set(x, terrainHeight(x, z) + .5, z).project(camera);
        const left = (point.x + 1) * size.width / 2;
        const top = (1 - point.y) * size.height / 2;
        label.style.opacity = top < 0 || top > size.height || Math.abs(point.x) > 1
          ? 0 : Math.min(1, strength * 2);
        const labelX = Math.max(46, Math.min(size.width - 46, left));
        let labelY = top < 42 ? top + 22 : top - 26;
        if (selected) {
          const { x: sx, z: sz } = selected;
          point.set(sx, terrainHeight(sx, sz) + 1, sz).project(camera);
          const siteX = (point.x + 1) * size.width / 2;
          const siteY = (1 - point.y) * size.height / 2;
          if (Math.abs(labelX - siteX) < 80 && Math.abs(labelY - siteY) < 50) {
            labelY = siteY < 65 ? siteY + 52 : siteY - 54;
          }
        }
        label.style.transform = `translate(${labelX}px, ${labelY}px) translate(-50%, -50%)`;
      }
      if (event.kind !== 'storm') return;
      dust.current.material.opacity = strength * .66;
      const buffer = dust.current.geometry.attributes.position;
      for (let i = 0; i < count; i++) {
        const phase = (i * .618 + time * .13) % 1;
        const cross = Math.sin(i * 17.1) * .82;
        const px = x + (phase * 2 - 1) * radius * Math.sqrt(1 - cross * cross);
        const pz = z + cross * radius * .92 + .17 * Math.sin(time * 2 + i);
        const lift = Math.sin(phase * Math.PI) * (1.3 + Math.cos(i * 2.7));
        buffer.setXYZ(i, px, terrainHeight(px, pz) + lift, pz);
      }
      buffer.needsUpdate = true;
    });
  });

  return (
    <points ref={dust} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={2} transparent depthWrite={false} color="#ffdf95" />
    </points>
  );
}

import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Vector3 } from 'three';
import { terrainHeight } from '../terrain/terrain.js';
import './threats.css';

const count = 240;

// Prefer nearby gaps between site markers without measuring DOM bounds each frame.
function warningRow(top, left, height, sites, selectedId) {
  for (const offset of [-26, 26, -48, 48, -64, 64]) {
    const y = top + offset;
    if (y < 11 || y > height - 12) continue;
    const blocked = sites.some(site => {
      if (!site) return false;
      const selected = site.id === selectedId;
      return Math.abs(site.left - left) < (selected ? 76 : 53)
        && Math.abs(site.top - y) < (selected ? 49 : 20);
    });
    if (!blocked) return y;
  }
  return top < 42 ? top + 22 : top - 26;
}

export function ThreatLabels({ events, labels }) {
  return events.map(({ id, kind, label }, i) => (
    <span key={id} ref={node => { labels.current[i] = node; }}
      className={`sector-threat sector-threat--${kind}`}>{label}</span>
  ));
}

export default function ThreatLayer({ events, material, labels, selectedId, elapsed, projectedSites }) {
  const dust = useRef(new Map());
  const point = useMemo(() => new Vector3(), []);

  useFrame(({ camera, size }) => {
    const time = elapsed.current;
    const uniforms = material.current.uniforms;
    uniforms.eventTime.value = time;
    camera.updateMatrixWorld();

    events.forEach((event, index) => {
      const { x, z, radius, strength } = event.sample ? event.sample(time) : event;
      const slot = uniforms[event.kind + 'Count'].value++;
      uniforms[event.kind + 's'].value[slot].set(x, z, radius, strength);
      const label = labels.current[index];
      if (label) {
        point.set(x, terrainHeight(x, z) + .5, z).project(camera);
        const left = (point.x + 1) * size.width / 2;
        const top = (1 - point.y) * size.height / 2;
        label.style.opacity = top < 0 || top > size.height || Math.abs(point.x) > 1
          ? 0 : Math.min(1, strength * 2);
        const labelMargin = Math.min(
          size.width / 2,
          Math.max(48, label.textContent.length * 3.2 + 8),
        );
        const labelX = Math.max(
          labelMargin,
          Math.min(size.width - labelMargin, left),
        );
        const labelY = warningRow(top, labelX, size.height, projectedSites.current, selectedId);
        label.style.transform = `translate(${labelX}px, ${labelY}px) translate(-50%, -50%)`;
      }
      if (event.kind !== 'storm') return;
      const cloud = dust.current.get(event.id);
      if (!cloud) return;
      cloud.material.opacity = strength * .66;
      const buffer = cloud.geometry.attributes.position;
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

  return events.filter(event => event.kind === 'storm').map(event => (
    <Dust key={event.id} id={event.id} clouds={dust} />
  ));
}

function Dust({ id, clouds }) {
  const positions = useMemo(() => new Float32Array(count * 3), []);
  return (
    <points ref={node => {
      if (node) clouds.current.set(id, node);
      else clouds.current.delete(id);
    }} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial size={2} transparent depthWrite={false} color="#ffdf95" />
    </points>
  );
}

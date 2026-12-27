import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';
import { Color } from 'three';
import { terrainHeight } from '../terrain/terrain.js';
import { createRig, drawCrawler } from './crawler.js';
import { fleet, route } from './routes.js';

const colors = new Map();
const particles = 22;

export default function MachineryLayer() {
  const body = useRef();
  const light = useRef();
  const dust = useRef();
  const elapsed = useRef(0);
  const rig = useMemo(createRig, []);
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

  useFrame((_, delta) => {
    if (!reduced) elapsed.current += Math.min(delta, .1);
    const time = elapsed.current;
    const meshes = { body: body.current, light: light.current, dust: dust.current };
    const counts = { body: 0, light: 0, dust: 0 };
    function batch(layer, matrix, color) {
      const mesh = meshes[layer];
      const i = counts[layer]++;
      mesh.setMatrixAt(i, matrix);
      if (color) {
        if (!colors.has(color)) colors.set(color, new Color(color));
        mesh.setColorAt(i, colors.get(color));
      }
    }

    fleet.forEach((site, index) => {
      const pose = route(site, index, time);
      drawCrawler(pose, time, batch, rig.chassis, rig.part);
      if (reduced) return;
      for (let i = 0; i < particles; i++) {
        const age = (time / 2 + i / particles) % 1;
        if (time < age * 2) continue;
        const source = route(site, index, time - age * 2);
        if (!source.moving) continue;
        const drift = Math.sin(i * 71) * (.42 + age * .68);
        const x = source.x - Math.sin(source.yaw) + Math.cos(source.yaw) * drift + age * .8;
        const z = source.z - Math.cos(source.yaw) - Math.sin(source.yaw) * drift;
        const size = .39 * Math.sin(age * Math.PI);
        rig.part.position.set(x, terrainHeight(x, z) + .2 + age * .68, z);
        rig.part.scale.set(size, size * .66, size);
        rig.part.updateMatrix();
        batch('dust', rig.part.matrix);
      }
    });
    for (const [key, mesh] of Object.entries(meshes)) {
      mesh.count = counts[key];
      mesh.instanceMatrix.needsUpdate = true;
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    }
  });

  return (
    <>
      <hemisphereLight args={['#fff1da', '#c09b75', 1.45]} />
      <directionalLight position={[-8, 7, 1]} intensity={2.4} />
      <instancedMesh ref={body} args={[null, null, fleet.length * 80]} frustumCulled={false}>
        <boxGeometry />
        <meshStandardMaterial roughness={0.78} metalness={0.15} />
      </instancedMesh>
      <instancedMesh ref={light} args={[null, null, fleet.length * 2]} frustumCulled={false}>
        <boxGeometry />
        <meshBasicMaterial />
      </instancedMesh>
      <instancedMesh ref={dust} args={[null, null, fleet.length * particles]} frustumCulled={false}>
        <icosahedronGeometry args={[1, 0]} />
        <meshBasicMaterial transparent opacity={0.14} color="#ffcf8a" depthWrite={false} />
      </instancedMesh>
    </>
  );
}

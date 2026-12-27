import { MAX_PER_KIND } from './data/adapter.js';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { BufferAttribute, Vector4 } from 'three';
import { columns, rows, sector, step } from './terrain/terrain.js';
import { vertexShader, fragmentShader } from './terrain/material.js';

import { useFrame, useThree } from '@react-three/fiber';
import { useReducedMotion } from 'framer-motion';
import { buildFields } from './overlays/fields.js';

const filters = ['resource-rich', 'risk-zones', 'active-sites', 'restricted'];

export default function SectorSurface({ activeFilters, material, sites }) {
  const invalidate = useThree(state => state.invalidate);
  const reduced = useReducedMotion();
  const target = useMemo(
    () => new Vector4(...filters.map(id => Number(activeFilters.has(id)))),
    [activeFilters],
  );
  const uniforms = useMemo(() => ({
    visibility: { value: new Vector4(0, 0, 0, 0) },
    storms: { value: Array.from({ length: MAX_PER_KIND }, () => new Vector4(0, 0, 1, 0)) },
    worms: { value: Array.from({ length: MAX_PER_KIND }, () => new Vector4(0, 0, 1, 0)) },
    stormCount: { value: 0 },
    wormCount: { value: 0 },
    eventTime: { value: 0 },
  }), []);

  useLayoutEffect(() => { invalidate(); }, [target, invalidate]);
  useFrame((_, delta) => {
    // The threat layer populates only the slots present in this frame.
    material.current.uniforms.stormCount.value = 0;
    material.current.uniforms.wormCount.value = 0;
    const weights = material.current.uniforms.visibility.value;
    if (weights.equals(target)) return;
    if (reduced) weights.copy(target);
    else {
      const amount = Math.min(delta, .05) / .28;
      for (let i = 0; i < 4; i++) {
        const current = weights.getComponent(i);
        const diff = target.getComponent(i) - current;
        weights.setComponent(i, current + Math.sign(diff) * Math.min(Math.abs(diff), amount));
      }
      if (!weights.equals(target)) invalidate();
    }
  }, -0.75);

  const fields = useMemo(() => buildFields([]), []);
  const surface = useRef();
  useLayoutEffect(() => {
    const geometry = surface.current;
    const points = geometry.attributes.position;
    sector.heights.forEach((height, i) => points.setZ(i, height));
    points.needsUpdate = true;
    geometry.setAttribute('rock', new BufferAttribute(sector.rock, 1));
    geometry.setAttribute('shade', new BufferAttribute(sector.shade, 1));
    geometry.setAttribute('resourceField', new BufferAttribute(fields.resources, 3));
    geometry.setAttribute('riskField', new BufferAttribute(fields.risk, 3));
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
  }, [fields]);

  useLayoutEffect(() => {
    buildFields(sites, fields);
    const attributes = surface.current.attributes;
    attributes.resourceField.needsUpdate = true;
    attributes.riskField.needsUpdate = true;
    invalidate();
  }, [sites, fields, invalidate]);

  return (
    <mesh rotation-x={-Math.PI / 2}>
      <planeGeometry ref={surface} args={[columns * step, rows * step, columns, rows]} />
      <shaderMaterial ref={material} uniforms={uniforms} vertexShader={vertexShader} fragmentShader={fragmentShader} />
    </mesh>
  );
}

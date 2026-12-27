import { useLayoutEffect, useRef } from 'react';
import { BufferAttribute } from 'three';
import { columns, rows, sector, step } from './terrain/terrain.js';
import { vertexShader, fragmentShader } from './terrain/material.js';

export default function SectorSurface() {
  const surface = useRef();
  useLayoutEffect(() => {
    const geometry = surface.current;
    const points = geometry.attributes.position;
    sector.heights.forEach((height, i) => points.setZ(i, height));
    points.needsUpdate = true;
    geometry.setAttribute('rock', new BufferAttribute(sector.rock, 1));
    geometry.setAttribute('shade', new BufferAttribute(sector.shade, 1));
    geometry.computeVertexNormals();
    geometry.computeBoundingSphere();
  }, []);

  return (
    <mesh rotation-x={-Math.PI / 2}>
      <planeGeometry ref={surface} args={[columns * step, rows * step, columns, rows]} />
      <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} />
    </mesh>
  );
}

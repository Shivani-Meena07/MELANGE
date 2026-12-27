import { useLayoutEffect, useRef } from 'react';
import { createNoise2D } from 'simplex-noise';

// Fixed preview relief for checking camera framing before site data is connected.
function shapeSurface(geometry) {
  let seed = 742;
  const noise = createNoise2D(() => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return seed / 4294967296;
  });
  const points = geometry.attributes.position;
  for (let i = 0; i < points.count; i++) {
    const x = points.getX(i);
    const y = points.getY(i);
    const drift = noise(x / 18, y / 21);
    const wave = Math.sin(x * 0.76 + y * 0.32 + drift * 2.5);
    const crest = 1 - Math.sqrt(0.51 - 0.5 * wave);
    points.setZ(i, 1.9 * crest + drift * 1.3 + 0.15 * noise(x / 3, y / 5));
  }
  points.needsUpdate = true;
  geometry.computeVertexNormals();
}

export default function SectorSurface() {
  const surface = useRef();
  useLayoutEffect(() => shapeSurface(surface.current), []);

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry ref={surface} args={[96, 80, 240, 200]} />
        <meshStandardMaterial color="#ba804c" roughness={1} />
      </mesh>
      <gridHelper args={[96, 24, '#ffcd81', '#ffcd81']} position-y={4}
        material-transparent material-opacity={0.13} />
    </group>
  );
}

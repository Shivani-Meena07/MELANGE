import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const controlRoomParticles = Array.from({ length: 96 }, (_, index) => {
  const depth = index < 42 ? 0 : index < 78 ? 1 : 2;
  const random = (salt) => {
    const value = Math.sin((index + 1) * 12.9898 + salt * 78.233) * 43758.5453;
    return value - Math.floor(value);
  };
  const directionX = random(1) > 0.5 ? 1 : -1;
  const directionY = random(2) > 0.5 ? 1 : -1;
  const size = depth === 0
    ? 2 + random(3)
    : depth === 1
      ? 4 + random(4) * 2
      : 7 + random(5) * 3;
  const durations = [
    8 + random(6) * 4,
    6.5 + random(7) * 3.5,
    5 + random(8) * 3,
  ];
  const glow = index % 9 === 0 || index % 13 === 0;

  return {
    id: index,
    depth,
    left: `${random(9) * 100}%`,
    top: `${random(10) * 100}%`,
    size: `${size.toFixed(1)}px`,
    directionX,
    directionY,
    driftX: `${directionX * (90 + random(11) * (90 + depth * 70))}px`,
    driftY: `${directionY * (45 + random(12) * (65 + depth * 45))}px`,
    duration: durations[depth],
    delay: -random(13) * durations[depth],
    peakOpacity: [0.56, 0.66, 0.72][depth],
    tone: index % 3,
    glow,
    isSpice: glow,
  };
});

export default function ParticleField({ scene = 'opening' }) {
  const reducedMotion = useReducedMotion();
  const controlRoom = scene === 'control-room';
  const visibleParticles = controlRoomParticles;

  if (reducedMotion) return null;

  return (
    <div
      className={`particle-field particle-field--spice-dust${
        controlRoom ? ' particle-field--control-room' : ''
      }`}
      aria-hidden="true"
    >
      {visibleParticles.map((particle) => (
        <motion.span
          className={[
            'sand-particle',
            `sand-particle--depth-${particle.depth}`,
            particle.isSpice ? 'sand-particle--spice' : '',
            `sand-particle--control-tone-${particle.tone}`,
            particle.glow ? 'sand-particle--control-glow' : '',
          ].filter(Boolean).join(' ')}
          key={particle.id}
          style={{
            left: particle.left,
            top: particle.top,
            width: particle.size,
            height: particle.size,
          }}
          animate={{
            x: [0, `${Number.parseFloat(particle.driftX) * 0.45}px`, particle.driftX, 0],
            y: [0, `${Number.parseFloat(particle.driftY) * 0.45}px`, particle.driftY, 0],
            opacity: [
              0,
              particle.peakOpacity,
              particle.peakOpacity * 0.82,
              particle.peakOpacity,
              0,
            ],
            scale: particle.depth === 2
              ? [0.82, 1.08, 0.92, 1.04, 0.82]
              : [0.92, 1.06, 0.96, 1.02, 0.92],
            ...(particle.glow
              ? {
                  rotate: [
                    0,
                    particle.directionX * 12,
                    particle.directionY * 20,
                    0,
                  ],
                }
              : {}),
          }}
          transition={{
            duration: particle.duration,
            delay: particle.delay,
            repeat: Infinity,
            ease: 'linear',
          }}
        />
      ))}
    </div>
  );
}

import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

const particles = Array.from({ length: 38 }, (_, index) => {
  const depth = index % 3;
  const isSpice = index % 11 === 0;
  const sizes = [2.4, 1.9, 1.55];
  const peakOpacities = [0.28, 0.4, 0.52];
  const spiceOpacities = [0.38, 0.52, 0.64];

  return {
    id: index,
    left: `${(index * 37 + 13) % 100}%`,
    top: `${(index * 61 + 17) % 100}%`,
    size: `${isSpice ? 2.2 : sizes[depth] + (index % 2) * 0.4}px`,
    depth,
    isSpice,
    duration: 15 + ((index * 11) % 17) + depth * 3,
    delay: -((index * 3) % 20),
    drift: `${((index * 17) % 70) - 35}px`,
    rise: `${28 + (2 - depth) * 28}px`,
    peakOpacity: (isSpice ? spiceOpacities : peakOpacities)[depth],
  };
});

export default function ParticleField() {
  const reducedMotion = useReducedMotion();

  if (reducedMotion) return null;

  return (
    <div className="particle-field" aria-hidden="true">
      {particles.map((particle) => (
        <motion.span
          className={`sand-particle sand-particle--depth-${particle.depth}${
            particle.isSpice ? ' sand-particle--spice' : ''
          }`}
          key={particle.id}
          style={{
            left: particle.left,
            top: particle.top,
            width: particle.size,
            height: particle.size,
          }}
          animate={{
            x: [0, particle.drift, 0],
            y: [0, `-${particle.rise}`, `-${Number.parseInt(particle.rise, 10) * 1.8}px`],
            opacity: [0, particle.peakOpacity, particle.peakOpacity * 0.55, 0],
            scale: particle.isSpice ? [0.8, 1.15, 0.85] : 1,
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

import React, { useMemo } from 'react';

const PARTICLES = Array.from({ length: 16 }, (_, i) => ({
  left: (i * 61) % 100,
  top: (i * 47) % 100,
  size: 2 + (i % 3),
  dur: 16 + (i % 7) * 3,
  delay: -(i * 1.7),
}));

export default function ParticleField() {
  const items = useMemo(() => PARTICLES, []);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      {items.map((p, i) => (
        <span
          key={i}
          className="absolute rounded-full bg-white/15"
          style={{
            left: `${p.left}%`,
            top: `${p.top}%`,
            width: p.size,
            height: p.size,
            animation: `drift ${p.dur}s ease-in-out infinite`,
            animationDelay: `${p.delay}s`,
          }}
        />
      ))}
    </div>
  );
}
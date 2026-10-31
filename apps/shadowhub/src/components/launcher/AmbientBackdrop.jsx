import React, { useEffect } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import ParticleField from './ParticleField';

export default function AmbientBackdrop() {
  const mx = useMotionValue(50);
  const my = useMotionValue(18);
  const sx = useSpring(mx, { stiffness: 36, damping: 22 });
  const sy = useSpring(my, { stiffness: 36, damping: 22 });
  const glow = useMotionTemplate`radial-gradient(620px circle at ${sx}% ${sy}%, rgba(139,92,255,0.17), transparent 70%)`;

  useEffect(() => {
    const onMove = (e) => {
      mx.set((e.clientX / Math.max(1, window.innerWidth)) * 100);
      my.set((e.clientY / Math.max(1, window.innerHeight)) * 100);
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, [mx, my]);

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <div className="absolute inset-0 bg-[#050510]" />
      <motion.div className="absolute inset-0" style={{ background: glow }} />
      <div className="absolute -left-40 top-[-12%] h-[520px] w-[520px] rounded-full bg-arcade-violet/25 blur-[140px] animate-aurora" />
      <div className="absolute right-[-12%] top-[8%] h-[460px] w-[460px] rounded-full bg-arcade-cyan/20 blur-[140px] animate-aurora-slow" />
      <div
        className="absolute bottom-[-18%] left-[28%] h-[540px] w-[540px] rounded-full bg-arcade-pink/15 blur-[150px] animate-aurora"
        style={{ animationDelay: '-9s' }}
      />
      <div className="grid-veil absolute inset-0 opacity-40" />
      <ParticleField />
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_30%,#050510_92%)]" />
    </div>
  );
}
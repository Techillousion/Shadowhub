import React from 'react';
import { motion } from 'framer-motion';

export function LevelBar({ pct }) {
  return (
    <div className="relative mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
      <motion.div
        className="h-full rounded-full bg-gradient-to-r from-arcade-violet via-arcade-cyan to-arcade-lime"
        initial={{ width: 0 }}
        whileInView={{ width: `${Math.max(2, pct)}%` }}
        viewport={{ once: true }}
        transition={{ type: 'spring', stiffness: 90, damping: 18, delay: 0.15 }}
      />
      <span className="pointer-events-none absolute inset-y-0 left-0 w-1/4 animate-sheen bg-gradient-to-r from-transparent via-white/60 to-transparent opacity-60" />
    </div>
  );
}
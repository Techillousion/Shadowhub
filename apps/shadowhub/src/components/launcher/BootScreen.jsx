import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const LINES = [
  'gathering shadow',
  'threading the veil',
  'waking the wisps',
  'binding game cores',
  'syncing your echoes',
  'hollowing the gate',
  'shadowhub ready',
];

const ORBS = [
  { x: '16%', y: '26%', size: 520, color: 'rgba(124, 92, 255, 0.30)', dur: 16, dx: 90, dy: -50 },
  { x: '78%', y: '64%', size: 460, color: 'rgba(56, 232, 255, 0.16)', dur: 21, dx: -70, dy: 40 },
  { x: '48%', y: '12%', size: 380, color: 'rgba(255, 79, 216, 0.14)', dur: 19, dx: 50, dy: 60 },
  { x: '28%', y: '82%', size: 420, color: 'rgba(139, 92, 255, 0.18)', dur: 24, dx: 60, dy: -30 },
];

const MOTES = Array.from({ length: 30 }, (_, i) => ({
  left: (i * 37) % 100,
  delay: (i % 11) * 0.8,
  size: (i % 3) + 1,
  dur: 9 + (i % 7) * 2,
}));

const SMOKE = [
  'M-120,520 C 180,430 400,650 680,520 S 1040,360 1340,470',
  'M-140,300 C 200,220 460,400 760,320 S 1080,220 1360,300',
  'M-120,660 C 240,600 520,760 820,660 S 1120,560 1380,650',
];

function Wordmark() {
  const letters = 'SHADOWHUB'.split('');
  return (
    <div className="relative flex items-center justify-center">
      {letters.map((ch, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, y: 14, filter: 'blur(14px)' }}
          animate={{ opacity: ch === 'H' && i === 6 ? 0.55 : 1, y: 0, filter: 'blur(0px)' }}
          transition={{ delay: 0.12 + i * 0.06, duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="font-display text-[26px] font-semibold tracking-[0.34em] text-white/90 sm:text-[32px]"
        >
          {ch}
        </motion.span>
      ))}
    </div>
  );
}

export default function BootScreen({ onDone, duration = 2100, compact = false }) {
  const [pct, setPct] = useState(0);
  const [logIndex, setLogIndex] = useState(0);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    let frame;
    const start = performance.now();
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 2.4);
      setPct(Math.round(eased * 100));
      if (t < 1) frame = requestAnimationFrame(step);
      else window.setTimeout(() => doneRef.current?.(), 320);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [duration]);

  useEffect(() => {
    setLogIndex(Math.min(LINES.length - 1, Math.floor((pct / 100) * LINES.length)));
  }, [pct]);

  return (
    <motion.div
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, filter: 'blur(22px)', scale: 1.03 }}
      transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[90] flex flex-col items-center justify-center overflow-hidden bg-[#04030a]"
    >
      {/* deep fog */}
      <div className="absolute inset-0 bg-[radial-gradient(120%_100%_at_50%_10%,#120b26_0%,#08060f_45%,#030208_100%)]" />

      {ORBS.map((o, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full blur-[120px]"
          style={{ left: o.x, top: o.y, width: o.size, height: o.size, background: o.color }}
          animate={{ x: [0, o.dx, 0], y: [0, o.dy, 0], scale: [1, 1.16, 1], opacity: [0.45, 0.85, 0.45] }}
          transition={{ duration: o.dur, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}

      {/* drifting smoke strokes */}
      <svg className="absolute inset-0 h-full w-full" viewBox="0 0 1200 800" preserveAspectRatio="none">
        <defs>
          <linearGradient id="smoke" x1="0" x2="1">
            <stop offset="0%" stopColor="#8b5cff" stopOpacity="0" />
            <stop offset="45%" stopColor="#c7b6ff" stopOpacity="0.5" />
            <stop offset="100%" stopColor="#38e8ff" stopOpacity="0" />
          </linearGradient>
        </defs>
        {SMOKE.map((d, i) => (
          <motion.path
            key={i}
            d={d}
            fill="none"
            stroke="url(#smoke)"
            strokeWidth={i === 0 ? 1.6 : 1}
            animate={{ x: [0, 90, -40, 0], opacity: [0.12, 0.5, 0.2, 0.12] }}
            transition={{ duration: 16 + i * 6, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
      </svg>

      {/* rising motes */}
      {MOTES.map((m, i) => (
        <motion.span
          key={i}
          className="absolute rounded-full bg-white/60"
          style={{ left: `${m.left}%`, bottom: '-8%', width: m.size, height: m.size }}
          animate={{ y: ['0vh', '-112vh'], opacity: [0, 0.5, 0], x: [0, 24, -14, 0] }}
          transition={{ duration: m.dur, repeat: Infinity, delay: m.delay, ease: 'linear' }}
        />
      ))}

      {/* vignette */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(70%_60%_at_50%_50%,transparent_0%,rgba(3,2,8,0.75)_100%)]" />

      <div className={`relative flex flex-col items-center px-6 ${compact ? 'scale-[0.86]' : ''}`}>
        {/* sigil */}
        <div className="relative mb-10 flex h-28 w-28 items-center justify-center">
          <motion.span
            className="absolute inset-0 rounded-full border border-white/10"
            animate={{ rotate: 360 }}
            transition={{ duration: 46, repeat: Infinity, ease: 'linear' }}
          />
          <motion.span
            className="absolute inset-3 rounded-full border border-dashed border-arcade-violet/40"
            animate={{ rotate: -360 }}
            transition={{ duration: 32, repeat: Infinity, ease: 'linear' }}
          />
          <motion.span
            className="absolute inset-6 rounded-full bg-arcade-violet/25 blur-2xl"
            animate={{ scale: [0.9, 1.25, 0.9], opacity: [0.4, 0.9, 0.4] }}
            transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.span
            initial={{ opacity: 0, scale: 0.7, filter: 'blur(10px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            transition={{ duration: 1.1, ease: [0.22, 1, 0.36, 1] }}
            className="relative font-display text-4xl font-semibold text-white/90"
            style={{ textShadow: '0 0 32px rgba(139,92,255,0.85)' }}
          >
            ◐
          </motion.span>
        </div>

        <Wordmark />

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7, duration: 0.9 }}
          className="mono mt-4 text-[9px] uppercase tracking-[0.5em] text-white/25"
        >
          the quiet side of the web
        </motion.p>

        <div className="mono relative mt-9 text-5xl font-extralight tracking-tight text-white/80 sm:text-6xl">
          <span className="inline-block tabular-nums">{String(pct).padStart(3, '0')}</span>
          <span className="ml-1 text-base text-arcade-violet/70">%</span>
        </div>

        {/* smoke line */}
        <div className="relative mt-6 h-[2px] w-[240px] overflow-hidden rounded-full bg-white/[0.07] sm:w-[320px]">
          <motion.div
            className="h-full rounded-full bg-gradient-to-r from-arcade-violet/60 via-white/80 to-arcade-cyan/50"
            animate={{ width: `${pct}%` }}
            transition={{ duration: 0.2, ease: 'linear' }}
            style={{ filter: 'blur(0.4px)' }}
          />
        </div>

        <div className="mono mt-5 flex h-5 items-center gap-2 text-[10px] uppercase tracking-[0.32em] text-white/35">
          <motion.span
            className="h-1 w-1 rounded-full bg-arcade-violet"
            animate={{ opacity: [0.3, 1, 0.3] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          />
          <motion.span
            key={logIndex}
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            {LINES[logIndex]}
          </motion.span>
        </div>
      </div>
    </motion.div>
  );
}
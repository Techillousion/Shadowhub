import React, { useRef } from 'react';
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion';
import { Play, Trophy, Radio, Lock } from 'lucide-react';
import GameArt from './GameArt';
import { formatNumber } from '@/lib/leveling';

export default function GameCard({ game, progress, index = 0, locked = false, onPlay }) {
  const best = progress?.high_score || 0;
  const plays = progress?.plays || 0;
  const cardRef = useRef(null);

  const rx = useSpring(0, { stiffness: 260, damping: 22 });
  const ry = useSpring(0, { stiffness: 260, damping: 22 });
  const lift = useSpring(0, { stiffness: 300, damping: 26 });
  const glow = useSpring(0, { stiffness: 180, damping: 26 });
  const glareX = useMotionValue(0);
  const glareY = useMotionValue(0);
  const spotlight = useMotionTemplate`radial-gradient(260px circle at ${glareX}px ${glareY}px, rgba(255,255,255,0.16), transparent 62%)`;

  const handleMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const rect = cardRef.current?.getBoundingClientRect();
    if (!rect) return;
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    ry.set(px * 13);
    rx.set(-py * 10);
    glareX.set(e.clientX - rect.left);
    glareY.set(e.clientY - rect.top);
  };

  const handleEnter = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    glow.set(1);
    lift.set(-7);
  };

  const handleLeave = () => {
    rx.set(0);
    ry.set(0);
    glow.set(0);
    lift.set(0);
  };

  return (
    <motion.button
      ref={cardRef}
      type="button"
      onClick={onPlay}
      onPointerMove={handleMove}
      onPointerEnter={handleEnter}
      onPointerLeave={handleLeave}
      initial={{ opacity: 0, scale: 0.94 }}
      animate={{ opacity: locked ? 0.72 : 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.18 } }}
      transition={{ duration: 0.65, delay: Math.min(index * 0.055, 0.4), ease: [0.22, 1, 0.36, 1] }}
      whileTap={{ scale: 0.975 }}
      style={{ rotateX: rx, rotateY: ry, y: lift, transformPerspective: 1000 }}
      className="group preserve-3d relative block w-full rounded-2xl border border-white/10 bg-white/[0.025] p-2 text-left outline-none focus-visible:ring-2 focus-visible:ring-arcade-violet/70"
    >
      <motion.span
        aria-hidden
        className="pointer-events-none absolute inset-0 z-20 rounded-2xl"
        style={{ background: spotlight, opacity: glow }}
      />
      <motion.span
        aria-hidden
        className="pointer-events-none absolute -inset-px z-0 rounded-2xl"
        style={{ opacity: glow, boxShadow: `0 34px 80px -34px ${game.accent}, inset 0 0 0 1px ${game.accent}55` }}
      />

      <div className="relative overflow-hidden rounded-xl">
        <GameArt game={game} className="h-40 w-full rounded-xl sm:h-44" />

        <span className="pointer-events-none absolute inset-0 z-10 overflow-hidden rounded-xl">
          <span className="absolute -top-10 left-0 h-[200%] w-1/3 -translate-x-[160%] bg-gradient-to-r from-transparent via-white/25 to-transparent opacity-0 group-hover:animate-sheen group-hover:opacity-100" />
        </span>

        <span className="absolute left-3 top-3 z-10 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.18em] text-white/70 backdrop-blur">
          {game.category}
        </span>

        <span className="mono absolute right-3 top-3 z-10 flex items-center gap-1.5 rounded-full border border-white/10 bg-black/45 px-2.5 py-1 text-[11px] text-white/70 backdrop-blur">
          {locked ? (
            <>
              <Lock className="h-3 w-3 text-arcade-amber" /> locked
            </>
          ) : game.external ? (
            <>
              <Radio className="h-3 w-3" style={{ color: game.accent }} /> live
            </>
          ) : (
            <>
              <Trophy className="h-3 w-3" style={{ color: game.accent }} />
              {best > 0 ? formatNumber(best) : '—'}
            </>
          )}
        </span>

        <span className="pointer-events-none absolute bottom-3 right-3 flex h-11 w-11 items-center justify-center rounded-full bg-white/10 text-white/70 backdrop-blur transition-all duration-300 group-hover:scale-0 group-hover:opacity-0">
          <Play className="h-4 w-4 translate-x-[1px] fill-current" />
        </span>
        <span
          className="pointer-events-none absolute bottom-3 right-3 flex h-11 w-11 scale-75 items-center justify-center rounded-full text-[#08080f] opacity-0 shadow-lg transition-all duration-300 group-hover:scale-100 group-hover:opacity-100"
          style={{ background: `linear-gradient(135deg, ${game.accent}, ${game.accent2})` }}
        >
          <Play className="h-4 w-4 translate-x-[1px] fill-current" />
        </span>
      </div>

      <div className="relative z-10 px-2 pb-1 pt-3.5">
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="font-display text-[17px] font-semibold tracking-tight text-white transition-colors duration-300 group-hover:text-white">
            {game.name}
          </h3>
          <span className="mono shrink-0 text-[11px] text-white/35">
            {plays > 0 ? `${plays} run${plays === 1 ? '' : 's'}` : 'new'}
          </span>
        </div>
        <p className="mt-1 line-clamp-1 text-[13px] text-white/45">{game.tagline}</p>
        <span
          className="mono mt-2.5 flex h-[2px] w-0 rounded-full transition-all duration-500 ease-out group-hover:w-full"
          style={{ background: `linear-gradient(90deg, ${game.accent}, ${game.accent2})` }}
        />
      </div>
    </motion.button>
  );
}
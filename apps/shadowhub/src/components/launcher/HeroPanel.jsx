import React, { useRef } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';
import { Play, Shuffle, Trophy, ArrowUpRight } from 'lucide-react';
import GameArt from './GameArt';
import CountUp from '@/components/CountUp';
import { formatNumber, levelProgress, rankForLevel, nextRank } from '@/lib/leveling';

export default function HeroPanel({ name, level, xp = 0, featured, progress, gameCount = 0, onPlay, onRandom }) {
  const Icon = featured.icon;
  const prog = levelProgress(xp);
  const rank = rankForLevel(level);
  const upcoming = nextRank(level);
  const hasProgress = Boolean(progress?.last_played);
  const sectionRef = useRef(null);

  const mx = useSpring(0, { stiffness: 110, damping: 20 });
  const my = useSpring(0, { stiffness: 110, damping: 20 });
  const cardX = useTransform(mx, [-1, 1], [-16, 16]);
  const cardY = useTransform(my, [-1, 1], [-12, 12]);
  const cardRotY = useTransform(mx, [-1, 1], [-10, 10]);
  const cardRotX = useTransform(my, [-1, 1], [8, -8]);

  const handleMove = (e) => {
    if (e.pointerType && e.pointerType !== 'mouse') return;
    const rect = sectionRef.current?.getBoundingClientRect();
    if (!rect) return;
    mx.set(((e.clientX - rect.left) / rect.width) * 2 - 1);
    my.set(((e.clientY - rect.top) / rect.height) * 2 - 1);
  };

  const resetTilt = () => {
    mx.set(0);
    my.set(0);
  };

  return (
    <section
      ref={sectionRef}
      onPointerMove={handleMove}
      onPointerLeave={resetTilt}
      className="relative overflow-hidden rounded-[26px] border border-white/[0.09] bg-white/[0.03] noise"
    >
      <div className="grid-veil absolute inset-0 opacity-50" />
      <motion.div
        className="absolute -left-24 -top-24 h-72 w-72 rounded-full bg-arcade-violet/25 blur-[100px]"
        animate={{ x: [0, 24, 0], y: [0, 18, 0], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute -bottom-32 left-1/3 h-72 w-72 rounded-full bg-arcade-cyan/15 blur-[110px]"
        animate={{ x: [0, -28, 0], y: [0, -16, 0], opacity: [0.5, 0.9, 0.5] }}
        transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="relative grid items-center gap-10 p-6 sm:p-9 lg:grid-cols-[1.1fr_0.9fr] lg:p-12">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 12, filter: 'blur(6px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-3 py-1.5"
          >
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-arcade-lime" />
            <span className="mono text-[10px] uppercase tracking-[0.24em] text-white/60">
              Pilot {name} · {rank}
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 22, filter: 'blur(8px)' }}
            animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
            transition={{ duration: 0.8, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 font-display text-[34px] font-semibold leading-[1.04] tracking-[-0.03em] text-white sm:text-5xl lg:text-[56px]"
          >
            Pick up where
            <br />
            <span className="text-shimmer">you left off.</span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.16 }}
            className="mt-4 max-w-[420px] text-[14.5px] leading-relaxed text-white/50"
          >
            {gameCount} games, one launcher, and every point saved to your account. You start with nothing —
            every level, rank and record here is earned by playing.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.22 }}
            className="mt-7 max-w-[440px] rounded-2xl border border-white/10 bg-white/[0.03] p-4"
          >
            <div className="flex items-baseline justify-between gap-3">
              <span className="mono text-[10px] uppercase tracking-[0.22em] text-white/45">
                Level {level} · {rank}
              </span>
              <span className="mono text-[10px] text-white/40">
                <CountUp value={prog.into} format={(v) => `${v}`} /> / {prog.needed} XP
              </span>
            </div>
            <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/10">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-arcade-violet via-arcade-cyan to-arcade-lime"
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(2, prog.pct)}%` }}
                transition={{ type: 'spring', stiffness: 90, damping: 18, delay: 0.35 }}
              />
            </div>
            <div className="mono mt-2 flex flex-wrap items-center justify-between gap-2 text-[10px] text-white/30">
              <span>{prog.remaining} XP to level {level + 1}</span>
              {upcoming ? (
                <span>
                  Next rank: {upcoming.name} · Lv {upcoming.min}
                </span>
              ) : (
                <span>Top rank reached</span>
              )}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="mt-7 flex flex-wrap items-center gap-3"
          >
            <motion.button
              type="button"
              onClick={onPlay}
              whileHover={{ scale: 1.035 }}
              whileTap={{ scale: 0.985 }}
              transition={{ type: 'spring', stiffness: 340, damping: 22 }}
              className="group relative flex items-center gap-3 overflow-hidden rounded-full bg-gradient-to-r from-arcade-violet to-arcade-cyan px-6 py-3.5 font-display text-sm font-semibold text-[#07070f]"
            >
              <span className="absolute inset-0 -translate-x-full bg-white/30 blur-md transition-transform duration-700 group-hover:translate-x-full" />
              <Play className="relative h-4 w-4 fill-current" />
              <span className="relative">
                {hasProgress ? 'Continue' : 'Play'} {featured.name}
              </span>
            </motion.button>
            <motion.button
              type="button"
              onClick={onRandom}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.98 }}
              transition={{ type: 'spring', stiffness: 340, damping: 22 }}
              className="flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-5 py-3.5 font-display text-sm font-medium text-white/75 transition-colors hover:border-white/25 hover:bg-white/[0.08] hover:text-white"
            >
              <Shuffle className="h-4 w-4" />
              Surprise me
            </motion.button>
          </motion.div>

          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3 text-[11px] text-white/35">
            <span className="mono flex items-center gap-1.5">
              <Trophy className="h-3.5 w-3.5 text-arcade-amber" />
              BEST {progress?.high_score ? formatNumber(progress.high_score) : '—'}
            </span>
            <span className="mono">{progress?.plays || 0} RUNS LOGGED</span>
            <span className="mono flex items-center gap-1">
              {gameCount} GAMES ONLINE <ArrowUpRight className="h-3 w-3" />
            </span>
          </div>
        </div>

        <motion.div
          style={{ x: cardX, y: cardY, rotateY: cardRotY, rotateX: cardRotX, transformPerspective: 1100 }}
          className="preserve-3d relative mx-auto w-full max-w-[360px]"
        >
          <div className="absolute inset-0 animate-spin-slow rounded-[32px] bg-[conic-gradient(from_0deg,rgba(139,92,255,0.5),transparent_35%,rgba(56,232,255,0.45),transparent_70%,rgba(139,92,255,0.5))] blur-2xl opacity-60" />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, rotate: -3 }}
            transition={{ duration: 0.9, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="relative"
          >
            <button
              type="button"
              onClick={onPlay}
              className="group relative block w-full overflow-hidden rounded-[26px] border border-white/15 bg-[#0a0a16] p-2 text-left shadow-[0_40px_80px_-40px_rgba(0,0,0,0.9)] transition hover:border-white/30"
            >
              <GameArt game={featured} className="h-[190px] w-full rounded-[18px] sm:h-[210px]" iconClass="h-44 w-44" />
              <div className="flex items-center justify-between gap-3 px-2.5 pb-1 pt-3">
                <div>
                  <div className="font-display text-[15px] font-semibold text-white">{featured.name}</div>
                  <div className="mono mt-0.5 text-[10px] uppercase tracking-[0.18em] text-white/35">
                    {featured.category} · Featured
                  </div>
                </div>
                <span
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-[#07070f]"
                  style={{ background: `linear-gradient(135deg, ${featured.accent}, ${featured.accent2})` }}
                >
                  <Play className="h-4 w-4 translate-x-[1px] fill-current" />
                </span>
              </div>
            </button>

            <motion.div
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6, duration: 0.5 }}
              className="absolute -right-3 -top-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0b0b19]/95 px-3 py-1.5 backdrop-blur"
            >
              <Icon className="h-3.5 w-3.5" style={{ color: featured.accent }} />
              <span className="mono text-[10px] uppercase tracking-[0.16em] text-white/60">Featured</span>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
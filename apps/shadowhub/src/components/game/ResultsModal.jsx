import React from 'react';
import { motion } from 'framer-motion';
import { Home, RotateCcw, Sparkles, Trophy, TrendingUp } from 'lucide-react';
import { formatNumber, rankForLevel } from '@/lib/leveling';
import CountUp from '@/components/CountUp';

export default function ResultsModal({ game, result, onReplay, onExit }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[70] flex items-center justify-center bg-[#05050d]/80 px-4 backdrop-blur-md"
    >
      <motion.div
        initial={{ opacity: 0, y: 24, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 26 }}
        className="relative w-full max-w-[420px] overflow-hidden rounded-3xl border border-white/12 bg-[#0a0a17] p-7 text-center noise"
      >
        <div
          className="absolute -top-24 left-1/2 h-48 w-48 -translate-x-1/2 rounded-full blur-[70px]"
          style={{ background: game.accent, opacity: 0.35 }}
        />

        <div className="relative">
          <div className="mono text-[10px] uppercase tracking-[0.34em] text-white/35">Run complete</div>
          <h2 className="mt-2 font-display text-2xl font-semibold text-white">{game.name}</h2>

          <CountUp
            value={result.score}
            className="mono mt-6 block text-5xl font-light tracking-tight text-white"
          />
          <div className="mono mt-1 text-[10px] uppercase tracking-[0.28em] text-white/35">points</div>

          {result.isRecord ? (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.15, type: 'spring', stiffness: 300 }}
              className="mx-auto mt-4 flex w-fit items-center gap-1.5 rounded-full border border-arcade-amber/40 bg-arcade-amber/15 px-3 py-1.5 text-[11px] text-arcade-amber"
            >
              <Trophy className="h-3.5 w-3.5" /> New personal best
            </motion.div>
          ) : (
            <div className="mono mx-auto mt-4 w-fit rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[11px] text-white/45">
              BEST {formatNumber(result.best ?? result.score)}
            </div>
          )}

          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            <span className="flex items-center gap-1.5 rounded-full border border-arcade-violet/40 bg-arcade-violet/15 px-3 py-1.5 text-[11px] text-white/80">
              <Sparkles className="h-3.5 w-3.5 text-arcade-violet" /> +{result.xp} XP
            </span>
            {result.won && (
              <span className="rounded-full border border-arcade-lime/40 bg-arcade-lime/15 px-3 py-1.5 text-[11px] text-arcade-lime">
                Victory
              </span>
            )}
          </div>

          {result.levelUp && (
            <motion.div
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.25, type: 'spring', stiffness: 280 }}
              className="mt-4 rounded-2xl border border-arcade-lime/40 bg-arcade-lime/10 px-4 py-3"
            >
              <div className="mono flex items-center justify-center gap-1.5 text-[10px] uppercase tracking-[0.26em] text-arcade-lime">
                <TrendingUp className="h-3.5 w-3.5" /> Level up
              </div>
              <div className="mt-1 font-display text-lg font-semibold text-white">
                Level {result.levelAfter} · {rankForLevel(result.levelAfter)}
              </div>
            </motion.div>
          )}

          <div className="mt-7 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={onReplay}
              className="flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-arcade-violet to-arcade-cyan px-6 py-3 font-display text-sm font-semibold text-[#07070f] transition hover:scale-[1.02]"
            >
              <RotateCcw className="h-4 w-4" /> Play again
            </button>
            <button
              type="button"
              onClick={onExit}
              className="flex items-center justify-center gap-2 rounded-full border border-white/12 px-6 py-2.5 text-[13px] text-white/60 transition hover:bg-white/5 hover:text-white"
            >
              <Home className="h-4 w-4" /> Back to launcher
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
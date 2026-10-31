import React from 'react';
import { motion } from 'framer-motion';
import { Play, RotateCcw, Home } from 'lucide-react';

export default function PauseOverlay({ game, onResume, onRestart, onExit }) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-6 rounded-2xl bg-[#05050d]/88 backdrop-blur-md"
    >
      <div className="text-center">
        <div className="mono text-[10px] uppercase tracking-[0.4em] text-white/35">Paused</div>
        <div className="mt-2 font-display text-2xl font-semibold text-white">{game.name}</div>
      </div>
      <div className="flex flex-col items-center gap-2.5">
        <button
          type="button"
          onClick={onResume}
          className="flex items-center gap-2 rounded-full bg-gradient-to-r from-arcade-violet to-arcade-cyan px-7 py-3 font-display text-sm font-semibold text-[#07070f] transition hover:scale-[1.03]"
        >
          <Play className="h-4 w-4 fill-current" /> Resume
        </button>
        <button
          type="button"
          onClick={onRestart}
          className="flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.04] px-6 py-2.5 text-[13px] text-white/70 transition hover:bg-white/10 hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Restart run
        </button>
        <button
          type="button"
          onClick={onExit}
          className="flex items-center gap-2 rounded-full px-5 py-2 text-[12px] text-white/40 transition hover:text-white"
        >
          <Home className="h-3.5 w-3.5" /> Back to launcher
        </button>
      </div>
    </motion.div>
  );
}
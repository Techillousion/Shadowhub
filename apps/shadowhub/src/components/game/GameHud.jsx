import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Pause, RotateCcw, Trophy } from 'lucide-react';
import { formatNumber } from '@/lib/leveling';

export default function GameHud({ game, score, best, paused, onPause, onRestart }) {
  return (
    <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#050510]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-4xl items-center justify-between gap-3 px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link
            to="/"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/60 transition hover:bg-white/10 hover:text-white"
            aria-label="Back to launcher"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="min-w-0">
            <div className="truncate font-display text-[15px] font-semibold text-white">{game.name}</div>
            <div className="mono text-[9px] uppercase tracking-[0.22em] text-white/35">{game.category}</div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5">
            <div className="mono text-[8px] uppercase tracking-[0.18em] text-white/35">Score</div>
            <div className="mono text-[13px] leading-tight text-white">{formatNumber(score)}</div>
          </div>
          <div className="hidden rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1.5 sm:block">
            <div className="mono text-[8px] uppercase tracking-[0.18em] text-white/35">Best</div>
            <div className="mono flex items-center gap-1 text-[13px] leading-tight text-arcade-amber">
              <Trophy className="h-3 w-3" /> {formatNumber(best)}
            </div>
          </div>
          <button
            type="button"
            onClick={onRestart}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/60 transition hover:bg-white/10 hover:text-white"
            aria-label="Restart game"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onPause}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/70 transition hover:bg-white/10 hover:text-white"
            aria-label={paused ? 'Resume game' : 'Pause game'}
          >
            <Pause className="h-4 w-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
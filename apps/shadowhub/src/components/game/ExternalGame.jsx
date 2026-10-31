import React, { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ExternalLink, Play, Route, Shield } from 'lucide-react';
import GameArt from '@/components/launcher/GameArt';
import ProxyFrame from '@/components/browser/ProxyFrame';
import { LANES, getLane } from '@/lib/proxies';

export default function ExternalGame({ game, onBack, onLaunch }) {
  const isLocal = game.url.startsWith('/');
  const [launched, setLaunched] = useState(false);
  const [lane, setLane] = useState(getLane);
  const counted = useRef(false);

  const host = (() => {
    if (isLocal) return 'this launcher';
    try {
      return new URL(game.url).host;
    } catch {
      return 'the web';
    }
  })();

  const laneMeta = LANES.find((l) => l.id === lane) || LANES[0];

  const launch = () => {
    setLaunched(true);
    if (!counted.current) {
      counted.current = true;
      onLaunch?.();
    }
  };

  return (
    <div className="relative flex min-h-screen flex-col">
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#05040c]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={onBack}
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.04] text-white/60 transition hover:bg-white/10 hover:text-white"
              aria-label="Back to launcher"
            >
              <ArrowLeft className="h-4 w-4" />
            </button>
            <div className="min-w-0">
              <div className="truncate font-display text-[15px] font-semibold text-white">{game.name}</div>
              <div className="mono flex items-center gap-1.5 text-[9px] uppercase tracking-[0.22em] text-white/35">
                {game.category}
                {!isLocal && <span className="text-arcade-cyan/60">· {laneMeta.label}</span>}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {launched && !isLocal && (
              <span className="hidden items-center gap-1.5 rounded-full border border-arcade-cyan/30 bg-arcade-cyan/[0.07] px-3 py-1.5 text-[11px] text-arcade-cyan/80 sm:flex">
                <Route className="h-3.5 w-3.5" /> {laneMeta.short}
              </span>
            )}
            <a
              href={game.url}
              target="_blank"
              rel="noreferrer noopener"
              className="flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-3.5 py-2 text-[12px] text-white/70 transition hover:border-white/25 hover:text-white"
            >
              <ExternalLink className="h-3.5 w-3.5" /> New tab
            </a>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-3 pb-10 pt-5 sm:px-4">
        {!launched ? (
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            className="overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.025]"
          >
            <GameArt game={game} className="h-[220px] w-full sm:h-[300px]" iconClass="h-52 w-52" />
            <div className="flex flex-col gap-5 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div className="max-w-[460px]">
                <h1 className="font-display text-2xl font-semibold tracking-tight text-white">{game.name}</h1>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-white/50">{game.tagline}</p>
                <p className="mono mt-3 text-[10px] uppercase tracking-[0.2em] text-white/25">
                  Session counts toward your XP
                </p>
                {!isLocal && (
                  <div className="mt-4 rounded-xl border border-white/[0.08] bg-white/[0.02] p-3">
                    <span className="flex items-center gap-1.5 text-[12.5px] font-medium text-white">
                      <Shield className="h-3.5 w-3.5 text-arcade-cyan" /> Relay: {laneMeta.label}
                    </span>
                    <span className="mt-0.5 block text-[11px] leading-snug text-white/40">
                      Blank screen? Switch relays any time from the button inside the window — it loads the same game through
                      a different route.
                    </span>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {LANES.map((l) => (
                        <button
                          key={l.id}
                          type="button"
                          onClick={() => setLane(l.id)}
                          className={`rounded-full border px-2.5 py-1 text-[11px] transition ${
                            l.id === lane
                              ? 'border-arcade-cyan/50 bg-arcade-cyan/12 text-arcade-cyan'
                              : 'border-white/10 text-white/50 hover:text-white'
                          }`}
                        >
                          {l.short}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              <div className="flex flex-col gap-2 sm:shrink-0">
                <button
                  type="button"
                  onClick={launch}
                  className="flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-arcade-violet to-arcade-cyan px-6 py-3 font-display text-sm font-semibold text-[#07070f] transition hover:scale-[1.02]"
                >
                  <Play className="h-4 w-4 fill-current" /> Enter game
                </button>
                <a
                  href={game.url}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex items-center justify-center gap-2 rounded-full border border-white/12 px-6 py-2.5 text-[12.5px] text-white/60 transition hover:bg-white/5 hover:text-white"
                >
                  <ExternalLink className="h-3.5 w-3.5" /> Open full screen
                </a>
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div initial={{ opacity: 0, scale: 0.99 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.4 }}>
            {isLocal ? (
              <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#07070f]">
                <iframe
                  src={game.url}
                  title={game.name}
                  allow="fullscreen; autoplay; gamepad; pointer-lock"
                  className="h-[76vh] min-h-[480px] w-full border-0 bg-[#07070f]"
                />
              </div>
            ) : (
              <ProxyFrame url={game.url} title={game.name} heightClass="h-[76vh] min-h-[480px]" onLaneChange={setLane} />
            )}
          </motion.div>
        )}

        <div className="mt-4 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-center">
          <p className="mono text-[10px] uppercase tracking-[0.2em] text-white/30">{game.controls}</p>
          {!isLocal && (
            <a
              href={game.url}
              target="_blank"
              rel="noreferrer noopener"
              className="mono text-[10px] uppercase tracking-[0.2em] text-arcade-cyan/70 transition hover:text-arcade-cyan"
            >
              Window stays blank? Open it directly →
            </a>
          )}
        </div>
      </main>
    </div>
  );
}
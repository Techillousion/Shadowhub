import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertTriangle, Check, ChevronDown, ExternalLink, Loader, RefreshCw, Route } from 'lucide-react';
import { LANES, getLane, saveLane, proxied } from '@/lib/proxies';

const LOAD_TIMEOUT = 11000;

export default function ProxyFrame({
  url,
  title,
  heightClass = 'h-[72vh] min-h-[460px]',
  allow = 'fullscreen; autoplay; gamepad; clipboard-write; gyroscope; accelerometer; pointer-lock',
  onLaneChange,
}) {
  const [lane, setLane] = useState(getLane);
  const [key, setKey] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const [failed, setFailed] = useState(false);
  const [open, setOpen] = useState(false);
  const timer = useRef(null);
  const first = useRef(true);
  const src = proxied(url, lane);
  const laneMeta = LANES.find((l) => l.id === lane) || LANES[0];

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    setLoaded(false);
    setFailed(false);
    setKey((k) => k + 1);
  }, [url, lane]);

  useEffect(() => {
    if (loaded) return undefined;
    timer.current = setTimeout(() => setFailed(true), LOAD_TIMEOUT);
    return () => clearTimeout(timer.current);
  }, [loaded, key, lane]);

  const pick = (id) => {
    saveLane(id);
    onLaneChange?.(id);
    setLane(id);
    setOpen(false);
  };

  const reload = () => {
    setLoaded(false);
    setFailed(false);
    setKey((k) => k + 1);
  };

  return (
    <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#07070f]">
      {!loaded && !failed && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center gap-3 bg-[#07070f] text-white/40">
          <Loader className="h-5 w-5 animate-spin" />
          <span className="mono text-[10px] uppercase tracking-[0.3em]">Loading · {laneMeta.label}</span>
        </div>
      )}

      {failed && !loaded && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center gap-4 bg-[#06060e]/97 px-5 py-8 text-center">
          <AlertTriangle className="h-7 w-7 text-arcade-amber" />
          <div>
            <p className="font-display text-[15px] font-semibold text-white">Blank screen? Switch the relay.</p>
            <p className="mx-auto mt-1 max-w-sm text-[12px] leading-relaxed text-white/45">
              Some hosts block embedding or only answer one route. Try another relay, or open it full screen.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            {LANES.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => pick(l.id)}
                className={`rounded-full border px-3.5 py-2 text-[12px] transition ${
                  l.id === lane
                    ? 'border-arcade-cyan/50 bg-arcade-cyan/12 text-arcade-cyan'
                    : 'border-white/12 text-white/70 hover:bg-white/5'
                }`}
              >
                {l.short}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <button
              type="button"
              onClick={reload}
              className="flex items-center gap-1.5 rounded-full border border-white/15 px-4 py-2 text-[12px] text-white/70 hover:bg-white/5"
            >
              <RefreshCw className="h-3.5 w-3.5" /> Retry
            </button>
            <a
              href={url}
              target="_blank"
              rel="noreferrer noopener"
              className="flex items-center gap-1.5 rounded-full border border-arcade-cyan/40 bg-arcade-cyan/10 px-4 py-2 text-[12px] text-arcade-cyan hover:bg-arcade-cyan/20"
            >
              <ExternalLink className="h-3.5 w-3.5" /> Open full screen
            </a>
          </div>
        </div>
      )}

      {/* always-available relay switcher */}
      <div className="absolute right-2 top-2 z-20">
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex items-center gap-1.5 rounded-full border border-white/15 bg-[#0a0a16]/85 px-2.5 py-1.5 text-[10px] text-white/60 backdrop-blur transition hover:text-white"
        >
          <Route className="h-3 w-3 text-arcade-cyan" />
          {laneMeta.short}
          <ChevronDown className="h-3 w-3" />
        </button>
        <AnimatePresence>
          {open && (
            <motion.div
              initial={{ opacity: 0, y: -6, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -6, scale: 0.97 }}
              className="absolute right-0 mt-1.5 w-56 overflow-hidden rounded-xl border border-white/12 bg-[#0a0a16]/98 p-1 shadow-2xl backdrop-blur"
            >
              {LANES.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => pick(l.id)}
                  className="flex w-full items-start gap-2 rounded-lg px-2.5 py-2 text-left transition hover:bg-white/[0.06]"
                >
                  <span className="mt-0.5 w-3.5 shrink-0 text-arcade-cyan">
                    {l.id === lane ? <Check className="h-3.5 w-3.5" /> : null}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[12px] text-white">{l.label}</span>
                    <span className="block text-[10px] leading-snug text-white/35">{l.hint}</span>
                  </span>
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <iframe
        key={key}
        src={src}
        title={title}
        onLoad={() => {
          setLoaded(true);
          setFailed(false);
        }}
        allow={allow}
        referrerPolicy="no-referrer"
        className={`w-full border-0 bg-[#07070f] ${heightClass}`}
      />
    </div>
  );
}
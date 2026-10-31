import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Compass, House, RefreshCw, Search } from 'lucide-react';
import ProxyFrame from '@/components/browser/ProxyFrame';
import { LANES, getLane, saveLane } from '@/lib/proxies';

const QUICK = [
  { label: 'Wikipedia', url: 'https://en.wikipedia.org/wiki/Main_Page' },
  { label: 'OpenStreetMap', url: 'https://www.openstreetmap.org' },
  { label: 'Archive', url: 'https://archive.org' },
  { label: 'Desmos', url: 'https://www.desmos.com/calculator' },
  { label: 'GeoGebra', url: 'https://www.geogebra.org/calculator' },
];

const normalize = (raw) => {
  const v = raw.trim();
  if (!v) return '';
  if (/^https?:\/\//i.test(v)) return v;
  const looksLikeHost = /^[\w-]+(\.[\w-]+)+(\/.*)?$/.test(v);
  if (looksLikeHost) return `https://${v}`;
  return `https://duckduckgo.com/?q=${encodeURIComponent(v)}`;
};

export default function Browser() {
  const [input, setInput] = useState('');
  const [url, setUrl] = useState('');
  const [lane, setLane] = useState(getLane);
  const [reloadKey, setReloadKey] = useState(0);

  const go = (target) => {
    const next = normalize(target);
    if (!next) return;
    setUrl(next);
    setInput(next);
    setReloadKey((k) => k + 1);
  };

  return (
    <div className="relative min-h-screen">
      <div className="grid-veil pointer-events-none fixed inset-0 -z-10 opacity-30" />

      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#05040c]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-[1240px] items-center gap-3 px-4">
          <Link
            to="/"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-white/60 transition hover:bg-white/10 hover:text-white"
            aria-label="Back to launcher"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              go(input);
            }}
            className="relative flex-1"
          >
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Search or enter an address"
              className="h-10 w-full rounded-full border border-white/10 bg-white/[0.04] pl-9 pr-24 text-[13px] text-white placeholder:text-white/30 outline-none transition focus:border-arcade-violet/60"
            />
            <button
              type="submit"
              className="absolute right-1.5 top-1/2 flex h-7 -translate-y-1/2 items-center gap-1 rounded-full bg-white/90 px-3 text-[11px] font-semibold text-[#07070f] transition hover:bg-white"
            >
              Go <ArrowRight className="h-3 w-3" />
            </button>
          </form>

          <button
            type="button"
            onClick={() => setReloadKey((k) => k + 1)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-white/60 transition hover:bg-white/10 hover:text-white"
            aria-label="Reload"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>

        <div className="mx-auto flex w-full max-w-[1240px] items-center gap-1.5 overflow-x-auto px-4 pb-2.5">
          <span className="mono mr-1 flex items-center gap-1 text-[9px] uppercase tracking-[0.2em] text-white/25">
            <Compass className="h-3 w-3" /> relay
          </span>
          {LANES.map((l) => (
            <button
              key={l.id}
              type="button"
              onClick={() => {
                saveLane(l.id);
                setLane(l.id);
                setReloadKey((k) => k + 1);
              }}
              className={`shrink-0 rounded-full border px-3 py-1 text-[11px] transition ${
                l.id === lane
                  ? 'border-arcade-cyan/50 bg-arcade-cyan/12 text-arcade-cyan'
                  : 'border-white/10 text-white/50 hover:text-white'
              }`}
            >
              {l.short}
            </button>
          ))}
          <span className="mx-1 h-4 w-px shrink-0 bg-white/10" />
          {QUICK.map((q) => (
            <button
              key={q.label}
              type="button"
              onClick={() => go(q.url)}
              className="shrink-0 rounded-full border border-white/[0.08] px-3 py-1 text-[11px] text-white/45 transition hover:text-white"
            >
              {q.label}
            </button>
          ))}
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1240px] px-3 pb-10 pt-4 sm:px-4">
        {url ? (
          <motion.div key={reloadKey} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.3 }}>
            <ProxyFrame
              url={url}
              title="Shadow browser"
              heightClass="h-[calc(100vh-190px)] min-h-[440px]"
              onLaneChange={setLane}
            />
          </motion.div>
        ) : (
          <div className="flex min-h-[60vh] flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 px-6 text-center">
            <House className="h-7 w-7 text-white/25" />
            <h1 className="mt-4 font-display text-xl font-semibold text-white">Shadow browser</h1>
            <p className="mt-1.5 max-w-sm text-[13px] leading-relaxed text-white/45">
              Type any address. If a page comes up blank, switch the relay above — each one takes a different route to the
              same site.
            </p>
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {QUICK.slice(0, 4).map((q) => (
                <button
                  key={q.label}
                  type="button"
                  onClick={() => go(q.url)}
                  className="rounded-full border border-white/12 px-4 py-2 text-[12px] text-white/65 transition hover:bg-white/5 hover:text-white"
                >
                  {q.label}
                </button>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
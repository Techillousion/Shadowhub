import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowLeft, ArrowUpRight, Download, HardDriveDownload, Play } from 'lucide-react';
import { CATALOG, WEB_SOURCES } from '@/lib/catalog';
import FileOpener from '@/components/catalog/FileOpener';
import GameViewer from '@/components/catalog/GameViewer';

export default function Catalog() {
  const [viewer, setViewer] = useState(null);

  return (
    <div className="relative min-h-screen">
      <div className="grid-veil pointer-events-none fixed inset-0 -z-10 opacity-30" />

      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#05040c]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-[1100px] items-center gap-3 px-4">
          <Link
            to="/"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-white/60 transition hover:bg-white/10 hover:text-white"
            aria-label="Back to launcher"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="mono text-[9px] uppercase tracking-[0.3em] text-white/30">Vault</div>
            <div className="font-display text-[15px] font-semibold text-white">Catalog</div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1100px] px-4 pb-24 pt-7 sm:px-5">
        <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">Game downloads</h1>
          <p className="mt-2 max-w-[560px] text-[14px] leading-relaxed text-white/45">
            Single-file games you can keep forever. Download one, or open it right here in the shadow. Anything a friend
            sends you can be launched from the opener below.
          </p>
        </motion.div>

        <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATALOG.map((g, i) => (
            <motion.article
              key={g.id}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05, duration: 0.45 }}
              className="group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 transition hover:border-white/15"
            >
              <div
                className="pointer-events-none absolute -right-10 -top-12 h-32 w-32 rounded-full blur-3xl transition-opacity group-hover:opacity-80"
                style={{ background: g.accent, opacity: 0.22 }}
              />
              <div className="mono flex items-center justify-between text-[9px] uppercase tracking-[0.22em] text-white/30">
                <span>{g.size}</span>
                <span>{g.tags[0]}</span>
              </div>
              <h3 className="mt-3 font-display text-[17px] font-semibold text-white">{g.name}</h3>
              <p className="mt-1 min-h-[36px] text-[12.5px] leading-relaxed text-white/45">{g.blurb}</p>

              <div className="mt-4 flex items-center gap-2">
                <a
                  href={g.file}
                  download
                  className="flex flex-1 items-center justify-center gap-1.5 rounded-full px-3 py-2 text-[12px] font-semibold text-[#07070f] transition hover:brightness-110"
                  style={{ background: g.accent }}
                >
                  <Download className="h-3.5 w-3.5" /> Download
                </a>
                <button
                  type="button"
                  onClick={() => setViewer({ name: g.name, src: g.file, download: g.file, downloadName: `${g.id}.html` })}
                  className="flex items-center justify-center gap-1.5 rounded-full border border-white/12 px-3 py-2 text-[12px] text-white/70 transition hover:bg-white/[0.06] hover:text-white"
                >
                  <Play className="h-3.5 w-3.5" /> Play
                </button>
              </div>
            </motion.article>
          ))}
        </div>

        <section className="mt-12">
          <div className="flex items-center gap-2">
            <HardDriveDownload className="h-4 w-4 text-arcade-cyan" />
            <h2 className="font-display text-lg font-semibold text-white">File opener</h2>
          </div>
          <p className="mt-1 text-[12.5px] text-white/40">Run a game file you already downloaded — it stays on your device.</p>
          <div className="mt-4">
            <FileOpener onOpen={setViewer} />
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-lg font-semibold text-white">More from the web</h2>
          <p className="mt-1 text-[12.5px] text-white/40">Sources worth digging through — open them in the shadow browser.</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {WEB_SOURCES.map((s) => (
              <a
                key={s.name}
                href={s.url}
                target="_blank"
                rel="noreferrer noopener"
                className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.02] px-4 py-3 transition hover:border-white/20 hover:bg-white/[0.04]"
              >
                <span className="min-w-0">
                  <span className="block text-[13px] font-medium text-white/85">{s.name}</span>
                  <span className="block text-[11px] text-white/35">{s.note}</span>
                </span>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-white/30" />
              </a>
            ))}
          </div>
        </section>
      </main>

      <AnimatePresence>{viewer && <GameViewer {...viewer} onClose={() => setViewer(null)} />}</AnimatePresence>
    </div>
  );
}
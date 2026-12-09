import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

export function Logo({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-label="Shadowhub logo">
      <defs>
        <linearGradient id="shg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="hsl(var(--primary))" />
          <stop offset="1" stopColor="hsl(var(--accent))" />
        </linearGradient>
      </defs>
      <path d="M24 3 43 14v20L24 45 5 34V14Z" fill="url(#shg)" />
      <path d="M24 9 37 16.5v15L24 39 11 31.5v-15Z" fill="hsl(var(--background))" />
      <path d="M30 18c-1.5-1.6-3.6-2.4-6-2.4-3.6 0-6 1.9-6 4.6 0 6 12 3.2 12 8.4 0 2.6-2.5 4.4-6.2 4.4-2.6 0-4.8-.9-6.3-2.6" stroke="url(#shg)" strokeWidth="3.2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

const TIPS = ["Booting game engines", "Tuning the phonk generator", "Growing simulation plants", "Syncing your save", "Warming up the AI tutor", "Polishing the arcade cabinets"];

export function LoadingScreen({ label }: { label?: string }) {
  const [pct, setPct] = useState(6);
  const [tip, setTip] = useState(0);
  useEffect(() => {
    const a = setInterval(() => setPct((p) => Math.min(96, p + (100 - p) * 0.06 + Math.random() * 2)), 120);
    const b = setInterval(() => setTip((t) => (t + 1) % TIPS.length), 1400);
    return () => { clearInterval(a); clearInterval(b); };
  }, []);
  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="fixed inset-0 z-[100] grid place-items-center overflow-hidden bg-background text-foreground">
      <div className="aurora" /><div className="grid-veil" />
      {Array.from({ length: 18 }).map((_, i) => (
        <motion.span key={i} className="absolute h-1 w-1 rounded-full bg-primary/60"
          style={{ left: `${(i * 53) % 100}%`, top: `${(i * 37) % 100}%` }}
          animate={{ y: [0, -40, 0], opacity: [0.1, 0.8, 0.1] }} transition={{ duration: 3 + (i % 4), repeat: Infinity, delay: i * 0.2 }} />
      ))}
      <div className="relative flex flex-col items-center">
        <div className="relative grid h-44 w-44 place-items-center">
          <motion.div className="absolute inset-0 rounded-full border-2 border-transparent border-t-primary border-r-primary/40" animate={{ rotate: 360 }} transition={{ duration: 1.6, repeat: Infinity, ease: "linear" }} />
          <motion.div className="absolute inset-4 rounded-full border-2 border-transparent border-b-accent border-l-accent/40" animate={{ rotate: -360 }} transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }} />
          <div className="absolute inset-8 rounded-full bg-primary/15 blur-2xl" />
          <motion.div initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: [1, 1.06, 1], opacity: 1 }} transition={{ scale: { duration: 2, repeat: Infinity }, opacity: { duration: 0.5 } }}><Logo size={80} /></motion.div>
        </div>
        <div className="mt-6 flex">
          {"SHADOWHUB".split("").map((c, i) => (
            <motion.span key={i} initial={{ opacity: 0, y: 12, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ delay: 0.15 + i * 0.06 }}
              className="font-display text-3xl font-bold tracking-[.25em] glow-text">{c}</motion.span>
          ))}
        </div>
        <div className="mt-7 w-72">
          <div className="h-1.5 overflow-hidden rounded-full bg-secondary">
            <div className="relative h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-200" style={{ width: `${pct}%` }}>
              <motion.div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/50 to-transparent" animate={{ x: ["-100%", "100%"] }} transition={{ duration: 1.2, repeat: Infinity }} />
            </div>
          </div>
          <div className="mt-3 flex justify-between font-mono text-xs text-muted-foreground">
            <AnimatePresence mode="wait">
              <motion.span key={label || tip} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }}>{label || TIPS[tip] + "…"}</motion.span>
            </AnimatePresence>
            <span className="tabular-nums text-primary">{Math.round(pct)}%</span>
          </div>
        </div>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9 }} className="mt-10 font-mono text-[10px] uppercase tracking-[.35em] text-muted-foreground">
          Made by <span className="text-primary">Techillousion</span> &amp; <span className="text-accent">Verne</span>
        </motion.p>
      </div>
    </motion.div>
  );
}

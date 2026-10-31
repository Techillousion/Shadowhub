import { useEffect, useState } from "react";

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

const TIPS = ["Booting game engines…", "Tuning the phonk generator…", "Growing simulation plants…", "Syncing your save…", "Warming up the AI tutor…"];

export function LoadingScreen({ label }: { label?: string }) {
  const [pct, setPct] = useState(8);
  const [tip, setTip] = useState(0);
  useEffect(() => {
    const a = setInterval(() => setPct((p) => Math.min(94, p + Math.random() * 9)), 180);
    const b = setInterval(() => setTip((t) => (t + 1) % TIPS.length), 1100);
    return () => { clearInterval(a); clearInterval(b); };
  }, []);
  return (
    <div className="fixed inset-0 z-[100] grid place-items-center bg-background text-foreground">
      <div className="aurora" /><div className="grid-veil" />
      <div className="relative flex flex-col items-center fadeup">
        <div className="relative">
          <div className="absolute inset-0 animate-ping rounded-full bg-primary/20" />
          <div className="relative animate-float"><Logo size={88} /></div>
        </div>
        <h1 className="mt-6 font-display text-3xl font-bold tracking-[.25em] glow-text">SHADOWHUB</h1>
        <div className="mt-6 h-1.5 w-64 overflow-hidden rounded-full bg-secondary">
          <div className="h-full rounded-full bg-gradient-to-r from-primary to-accent transition-all duration-200" style={{ width: `${pct}%` }} />
        </div>
        <p className="mt-3 h-4 font-mono text-xs text-muted-foreground">{label || TIPS[tip]}</p>
      </div>
    </div>
  );
}

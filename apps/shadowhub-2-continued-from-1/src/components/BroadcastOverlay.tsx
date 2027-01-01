import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { pollBroadcasts } from "zitejs/api";
import { Megaphone, Ban } from "lucide-react";

type B = { id: string; kind: string; message: string; durationSeconds: number };

export function BroadcastOverlay({ onAdmin }: { onAdmin: (v: boolean) => void }) {
  const since = useRef(Date.now() - 5000);
  const seen = useRef(new Set<string>());
  const [active, setActive] = useState<B | null>(null);
  const [queue, setQueue] = useState<B[]>([]);
  const [ban, setBan] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    const tick = async () => {
      try {
        const r = await pollBroadcasts({ since: since.current });
        onAdmin(r.isAdmin);
        if (r.banned) setBan(r.banReason || "Banned by admin");
        const fresh = r.broadcasts.filter((b) => !seen.current.has(b.id));
        fresh.forEach((b) => seen.current.add(b.id));
        if (r.broadcasts.length) since.current = Math.max(since.current, ...r.broadcasts.map((b) => b.sentAt));
        if (fresh.length) setQueue((q) => [...q, ...fresh]);
      } catch { /* offline */ }
      if (alive) setTimeout(tick, 3000);
    };
    tick();
    return () => { alive = false; };
  }, [onAdmin]);

  useEffect(() => {
    if (active || !queue.length) return;
    const [next, ...rest] = queue; setActive(next); setQueue(rest);
    const t = setTimeout(() => setActive(null), Math.max(1, next.durationSeconds) * 1000);
    return () => clearTimeout(t);
  }, [active, queue]);

  if (ban) return (
    <div className="fixed inset-0 z-[300] grid place-items-center bg-black p-6 text-center">
      <div><Ban className="mx-auto h-14 w-14 text-destructive" /><h1 className="mt-4 font-display text-3xl font-bold text-destructive">You are banned</h1><p className="mt-2 text-muted-foreground">{ban}</p></div>
    </div>
  );

  return (
    <AnimatePresence>
      {active?.kind === "flashbang" && <motion.div key={active.id} className="pointer-events-auto fixed inset-0 z-[250] bg-white" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ duration: 2, ease: "easeOut" }} />}
      {active?.kind === "blackout" && <motion.div key={active.id} className="pointer-events-auto fixed inset-0 z-[250] grid place-items-center bg-black" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}><span className="animate-pulse font-mono text-xs tracking-[.5em] text-white/30">SIGNAL LOST</span></motion.div>}
      {active?.kind === "msg" && (
        <motion.div key={active.id} className="pointer-events-auto fixed inset-0 z-[250] grid place-items-center bg-black/70 p-6 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <motion.div initial={{ scale: 0.8, y: 20 }} animate={{ scale: 1, y: 0 }} className="max-w-lg rounded-2xl border border-primary bg-card p-8 text-center shadow-[0_0_60px_hsl(var(--primary)/.5)]">
            <Megaphone className="mx-auto text-primary" /><div className="mt-2 font-mono text-[10px] uppercase tracking-[.3em] text-primary">Global message</div>
            <p className="mt-3 whitespace-pre-wrap text-lg font-semibold">{active.message}</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

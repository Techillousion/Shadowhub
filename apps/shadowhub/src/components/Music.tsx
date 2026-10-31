import { useMemo, useState } from "react";
import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Volume2, Search } from "lucide-react";
import { TRACK_COUNT, trackInfo } from "../hooks/useMusic";

type M = ReturnType<typeof import("../hooks/useMusic").useMusic>;

export function MusicBar({ m }: { m: M }) {
  return (
    <div className="flex items-center gap-2 rounded-xl border border-border bg-card/80 px-2 py-1.5">
      <button onClick={m.prev} className="p-1 text-muted-foreground hover:text-foreground"><SkipBack size={14} /></button>
      <button onClick={m.toggle} className="grid h-7 w-7 place-items-center rounded-full bg-primary text-primary-foreground">{m.playing ? <Pause size={13} /> : <Play size={13} />}</button>
      <button onClick={m.next} className="p-1 text-muted-foreground hover:text-foreground"><SkipForward size={14} /></button>
      <div className="hidden max-w-[140px] truncate text-xs md:block">{m.info.name}</div>
    </div>
  );
}

export function MusicPage({ m }: { m: M }) {
  const [q, setQ] = useState("");
  const [shown, setShown] = useState(60);
  const list = useMemo(() => {
    const all = Array.from({ length: TRACK_COUNT }, (_, i) => trackInfo(i + 1));
    const s = q.toLowerCase();
    return s ? all.filter((t) => t.name.toLowerCase().includes(s) || String(t.n) === s) : all;
  }, [q]);
  return (
    <div className="grid gap-5 fadeup lg:grid-cols-[320px_1fr]">
      <div className="h-fit rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/25 via-card to-accent/10 p-6">
        <div className={"mx-auto grid h-40 w-40 place-items-center rounded-full border-4 border-primary/40 bg-background font-display text-3xl font-bold " + (m.playing ? "animate-spin-slow" : "")}>#{m.track}</div>
        <h2 className="mt-5 text-center font-display text-xl font-bold">{m.info.name}</h2>
        <p className="text-center text-xs text-muted-foreground">Drift phonk · {m.info.bpm} BPM · generated live</p>
        <div className="mt-5 flex items-center justify-center gap-3">
          <button onClick={m.shuffle} className="p-2 text-muted-foreground hover:text-foreground"><Shuffle size={17} /></button>
          <button onClick={m.prev} className="p-2"><SkipBack size={20} /></button>
          <button onClick={m.toggle} className="grid h-14 w-14 place-items-center rounded-full bg-primary text-primary-foreground pulse-glow">{m.playing ? <Pause /> : <Play />}</button>
          <button onClick={m.next} className="p-2"><SkipForward size={20} /></button>
          <button onClick={m.toggleRepeat} className={"p-2 " + (m.repeat ? "text-primary" : "text-muted-foreground")}><Repeat size={17} /></button>
        </div>
        <div className="mt-5 flex items-center gap-3"><Volume2 size={15} className="text-muted-foreground" />
          <input type="range" min={0} max={1} step={0.01} value={m.volume} onChange={(e) => m.setVolume(Number(e.target.value))} className="w-full accent-[hsl(var(--primary))]" />
        </div>
        <p className="mt-4 text-center text-[11px] text-muted-foreground">Music only starts when you press play. It keeps going while you browse the hub.</p>
      </div>
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center gap-2 rounded-xl border border-border bg-background px-3">
          <Search size={15} className="text-muted-foreground" />
          <input value={q} onChange={(e) => { setQ(e.target.value); setShown(60); }} placeholder={`Search ${TRACK_COUNT.toLocaleString()} tracks…`} className="w-full bg-transparent py-2.5 text-sm outline-none" />
        </div>
        <div className="mt-3 max-h-[62vh] space-y-1 overflow-y-auto pr-1">
          {list.slice(0, shown).map((t) => (
            <button key={t.n} onClick={() => m.go(t.n)} className={"flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition " + (t.n === m.track ? "bg-primary/20 text-foreground" : "hover:bg-secondary")}>
              <span><span className="mr-3 font-mono text-xs text-muted-foreground">{String(t.n).padStart(4, "0")}</span>{t.name}</span>
              <span className="text-xs text-muted-foreground">{t.bpm} BPM</span>
            </button>
          ))}
          {shown < list.length && <button onClick={() => setShown((s) => s + 100)} className="w-full rounded-lg border border-border py-2 text-xs text-muted-foreground hover:bg-secondary">Show more ({list.length - shown} left)</button>}
        </div>
      </div>
    </div>
  );
}

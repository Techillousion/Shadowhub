import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Pause, SkipBack, SkipForward, Shuffle, Repeat, Volume2, ChevronDown, Rewind, FastForward, Plus, Gauge } from "lucide-react";
import type { MusicApi } from "../hooks/useMusic";
import { AddSongDialog } from "./music/AddSongDialog";

export const fmtTime = (s: number) => { s = Math.max(0, Math.floor(s || 0)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };
const RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];

export function MusicBar({ m }: { m: MusicApi }) {
  const [open, setOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  return (
    <div className="relative">
      <div className="flex items-center gap-2 rounded-xl border border-border bg-card/80 px-2 py-1.5">
        <button onClick={m.prev} className="p-1 text-muted-foreground hover:text-foreground"><SkipBack size={14} /></button>
        <button onClick={m.toggle} className="grid h-7 w-7 place-items-center rounded-full bg-primary text-primary-foreground">{m.playing ? <Pause size={13} /> : <Play size={13} />}</button>
        <button onClick={m.next} className="p-1 text-muted-foreground hover:text-foreground"><SkipForward size={14} /></button>
        <button onClick={() => setOpen((o) => !o)} className="flex items-center gap-1 text-xs">
          <span className="hidden max-w-[140px] truncate md:block">{m.title}</span>
          <motion.span animate={{ rotate: open ? 180 : 0 }}><ChevronDown size={14} /></motion.span>
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div initial={{ opacity: 0, y: -8, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.97 }} transition={{ duration: 0.18 }}
            className="absolute right-0 top-12 z-40 w-[min(360px,90vw)] rounded-2xl border border-border bg-popover p-4 shadow-2xl">
            <div className="truncate font-display font-semibold">{m.title}</div>
            <div className="text-xs text-muted-foreground">{m.current.kind === "gen" ? `General Phonk · ${m.info.bpm} BPM` : m.current.song.playlist}</div>
            <input type="range" min={0} max={m.duration || 1} step={0.5} value={Math.min(m.position, m.duration || 1)} onChange={(e) => m.seek(Number(e.target.value))} className="mt-3 w-full accent-[hsl(var(--primary))]" />
            <div className="flex justify-between font-mono text-[11px] text-muted-foreground"><span>{fmtTime(m.position)}</span><span>{fmtTime(m.duration)}</span></div>
            <div className="mt-2 flex items-center justify-center gap-2">
              <button onClick={m.shuffle} title="Shuffle" className="p-2 text-muted-foreground hover:text-foreground"><Shuffle size={15} /></button>
              <button onClick={() => m.skip(-10)} title="Back 10s" className="p-2"><Rewind size={17} /></button>
              <button onClick={m.toggle} className="grid h-11 w-11 place-items-center rounded-full bg-primary text-primary-foreground">{m.playing ? <Pause size={18} /> : <Play size={18} />}</button>
              <button onClick={() => m.skip(10)} title="Forward 10s" className="p-2"><FastForward size={17} /></button>
              <button onClick={m.toggleRepeat} title="Repeat" className={"p-2 " + (m.repeat ? "text-primary" : "text-muted-foreground")}><Repeat size={15} /></button>
            </div>
            <div className="mt-3 flex items-center gap-2"><Gauge size={14} className="text-muted-foreground" />
              <div className="flex flex-1 gap-1">{RATES.map((r) => <button key={r} onClick={() => m.setRate(r)} className={"flex-1 rounded-md py-1 text-[11px] transition " + (m.rate === r ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground")}>{r}×</button>)}</div>
            </div>
            <div className="mt-3 flex items-center gap-2"><Volume2 size={14} className="text-muted-foreground" />
              <input type="range" min={0} max={1} step={0.01} value={m.volume} onChange={(e) => m.setVolume(Number(e.target.value))} className="w-full accent-[hsl(var(--primary))]" />
            </div>
            <button onClick={() => setAdding(true)} className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-primary/50 py-2 text-sm text-primary hover:bg-primary/10"><Plus size={15} /> Add song</button>
          </motion.div>
        )}
      </AnimatePresence>
      {adding && <AddSongDialog m={m} onClose={() => setAdding(false)} />}
      <div className={"fixed bottom-24 left-4 z-40 overflow-hidden rounded-xl border border-border shadow-2xl transition-all lg:bottom-4 lg:left-64 " + (m.ytVisible ? "h-[124px] w-[220px] opacity-100" : "pointer-events-none h-px w-px opacity-0")}>
        <div id="sh-yt-player" className="h-full w-full" />
      </div>
    </div>
  );
}

export { MusicPage } from "./music/MusicPage";

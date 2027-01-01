import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { deleteSong } from "zitejs/api";
import { ArrowLeft, Play, Pause, Plus, Search, Trash2, Youtube, Music2, Shuffle } from "lucide-react";
import { genQueue, trackInfo, itemTitle, itemKey, Item, MusicApi } from "../../hooks/useMusic";
import { Logo } from "../Brand";
import { AddSongDialog } from "./AddSongDialog";

type Playlist = { id: string; name: string; desc: string; items: Item[]; gradient: string; custom?: boolean };

export function MusicPage({ m }: { m: MusicApi }) {
  const [openId, setOpenId] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const playlists: Playlist[] = useMemo(() => {
    const base: Playlist[] = [
      { id: "general", name: "General Phonk", desc: "All 1,000 drift-phonk tracks", items: genQueue(), gradient: "from-primary/60 to-accent/30" },
      { id: "fast", name: "Overdrive", desc: "150+ BPM bangers", items: genQueue((n) => trackInfo(n).bpm >= 150), gradient: "from-destructive/60 to-primary/30" },
      { id: "slowed", name: "Slowed & Funk", desc: "Late-night cruise", items: genQueue((n) => n % 6 === 4 || n % 6 === 5), gradient: "from-accent/60 to-secondary" },
    ];
    const groups = new Map<string, Item[]>();
    m.songs.forEach((s) => groups.set(s.playlist, [...(groups.get(s.playlist) || []), { kind: "custom", song: s }]));
    groups.forEach((items, name) => base.push({ id: "c:" + name, name, desc: `${items.length} added song${items.length === 1 ? "" : "s"}`, items, gradient: "from-secondary to-primary/40", custom: true }));
    return base;
  }, [m.songs]);

  const open = playlists.find((p) => p.id === openId);
  if (open) return <PlaylistView p={open} m={m} onBack={() => setOpenId(null)} />;

  return (
    <motion.div initial="h" animate="s" variants={{ s: { transition: { staggerChildren: 0.05 } } }} className="space-y-6">
      <motion.section variants={{ h: { opacity: 0, y: 12 }, s: { opacity: 1, y: 0 } }} className="relative flex flex-wrap items-center gap-5 overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/25 via-card to-accent/10 p-6">
        <div className={m.playing ? "animate-spin-slow" : ""}><Logo size={72} /></div>
        <div className="flex-1">
          <div className="font-mono text-xs uppercase tracking-[.3em] text-primary/80">Shadowhub Radio</div>
          <h2 className="font-display text-3xl font-bold glow-text">Music</h2>
          <p className="text-sm text-muted-foreground">Now playing: {m.title}</p>
        </div>
        <button onClick={() => setAdding(true)} className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"><Plus size={15} /> Add song</button>
      </motion.section>
      <h3 className="font-display text-xl font-semibold">Playlists</h3>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {playlists.map((p) => (
          <motion.button key={p.id} variants={{ h: { opacity: 0, y: 12 }, s: { opacity: 1, y: 0 } }} whileHover={{ y: -4 }} onClick={() => setOpenId(p.id)} className="group overflow-hidden rounded-2xl border border-border bg-card text-left">
            <div className={"relative grid h-32 place-items-center bg-gradient-to-br " + p.gradient}>
              {p.custom ? <Music2 size={36} className="text-foreground/80" /> : <Logo size={48} />}
              <span onClick={(e) => { e.stopPropagation(); m.playAt(p.items, 0); }} className="absolute bottom-3 right-3 grid h-10 w-10 translate-y-2 place-items-center rounded-full bg-primary text-primary-foreground opacity-0 shadow-lg transition group-hover:translate-y-0 group-hover:opacity-100"><Play size={16} /></span>
            </div>
            <div className="p-4"><b className="font-display">{p.name}</b><div className="text-xs text-muted-foreground">{p.desc}</div></div>
          </motion.button>
        ))}
      </div>
      {adding && <AddSongDialog m={m} onClose={() => setAdding(false)} />}
    </motion.div>
  );
}

function PlaylistView({ p, m, onBack }: { p: Playlist; m: MusicApi; onBack: () => void }) {
  const [q, setQ] = useState(""), [shown, setShown] = useState(80), [adding, setAdding] = useState(false);
  const list = p.items.map((it, i) => ({ it, i })).filter(({ it }) => itemTitle(it).toLowerCase().includes(q.toLowerCase()));
  const curKey = itemKey(m.current);
  const remove = async (id: string) => { try { await deleteSong({ id }); await m.refreshSongs(); } catch (e) { console.error(e); } };
  return (
    <div className="space-y-4 fadeup">
      <button onClick={onBack} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft size={14} /> Playlists</button>
      <div className={"flex flex-wrap items-end gap-4 rounded-3xl bg-gradient-to-br p-6 " + p.gradient}>
        <div className="flex-1"><div className="font-mono text-xs uppercase tracking-widest">Playlist</div><h2 className="font-display text-3xl font-bold">{p.name}</h2><p className="text-sm text-foreground/80">{p.desc}</p></div>
        <button onClick={() => m.playAt(p.items, 0)} className="grid h-12 w-12 place-items-center rounded-full bg-primary text-primary-foreground pulse-glow"><Play size={18} /></button>
        <button onClick={() => m.playAt(p.items, Math.floor(Math.random() * p.items.length))} className="grid h-12 w-12 place-items-center rounded-full bg-card/80"><Shuffle size={17} /></button>
        {p.custom && <button onClick={() => setAdding(true)} className="grid h-12 w-12 place-items-center rounded-full bg-card/80"><Plus size={17} /></button>}
      </div>
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center gap-2 rounded-xl border border-border bg-background px-3"><Search size={15} className="text-muted-foreground" /><input value={q} onChange={(e) => { setQ(e.target.value); setShown(80); }} placeholder="Search this playlist…" className="w-full bg-transparent py-2.5 text-sm outline-none" /></div>
        <div className="mt-3 max-h-[60vh] space-y-1 overflow-y-auto pr-1">
          {list.slice(0, shown).map(({ it, i }) => {
            const active = itemKey(it) === curKey;
            return (
              <div key={itemKey(it)} className={"group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition " + (active ? "bg-primary/20" : "hover:bg-secondary")}>
                <button onClick={() => (active ? m.toggle() : m.playAt(p.items, i))} className="grid h-7 w-7 place-items-center rounded-full bg-secondary">{active && m.playing ? <Pause size={12} /> : <Play size={12} />}</button>
                <span className="min-w-0 flex-1 truncate">{itemTitle(it)}</span>
                {it.kind === "gen" ? <span className="text-xs text-muted-foreground">{trackInfo(it.n).bpm} BPM</span>
                  : <>{it.song.source === "youtube" && <Youtube size={14} className="text-destructive" />}<button onClick={() => remove(it.song.id)} className="text-muted-foreground opacity-0 hover:text-destructive group-hover:opacity-100"><Trash2 size={14} /></button></>}
              </div>
            );
          })}
          {shown < list.length && <button onClick={() => setShown((s) => s + 100)} className="w-full rounded-lg border border-border py-2 text-xs text-muted-foreground hover:bg-secondary">Show more ({list.length - shown} left)</button>}
        </div>
      </div>
      {adding && <AddSongDialog m={m} defaultPlaylist={p.name} onClose={() => setAdding(false)} />}
    </div>
  );
}

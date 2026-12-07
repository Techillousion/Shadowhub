import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { useUpload } from "zitejs/upload";
import { listGames, getGame, createGame, deleteGame, ListGamesOutputType } from "zitejs/api";
import { ArrowLeft, Code2, ExternalLink, Gamepad2, Loader2, Maximize, Play, Plus, RotateCcw, Search, Trash2, Upload, X } from "lucide-react";

type G = ListGamesOutputType["games"][0];
const wrap = (code: string) => /<html|<body|<canvas|<div|<script/i.test(code) ? code
  : `<!doctype html><html><body style="margin:0;background:#000;color:#fff"><canvas id="c" width="800" height="600"></canvas><script>${code}<\/script></body></html>`;

export function CommunityGames({ notify }: { notify: (s: string) => void }) {
  const [games, setGames] = useState<G[]>([]), [loading, setLoading] = useState(true);
  const [q, setQ] = useState(""), [sort, setSort] = useState("new"), [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState<{ g: G; code: string } | null>(null);

  const load = useCallback(async () => { try { setGames((await listGames({})).games); } catch (e) { console.error(e); notify("Could not load games."); } finally { setLoading(false); } }, [notify]);
  useEffect(() => { load(); }, [load]);

  const play = async (g: G) => {
    try {
      const r = await getGame({ id: g.id });
      if (r.code.startsWith("@file:")) { const res = await fetch(r.code.slice(6)); if (!res.ok) throw new Error(); setPlaying({ g, code: await res.text() }); }
      else if (r.code) setPlaying({ g, code: r.code }); else if (r.link) window.open(r.link, "_blank", "noopener");
    } catch { notify("Could not open game."); }
  };
  const del = async (id: string) => { setGames((x) => x.filter((g) => g.id !== id)); try { await deleteGame({ id }); notify("Deleted."); } catch { notify("Could not delete."); load(); } };

  if (playing) return <Player g={playing.g} code={playing.code} onBack={() => { setPlaying(null); load(); }} />;

  const shown = games.filter((g) => (g.title + g.genre + g.description + g.authorName).toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => sort === "plays" ? b.plays - a.plays : sort === "az" ? a.title.localeCompare(b.title) : 0);

  return (
    <div className="space-y-5 fadeup">
      <section className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-primary/25 via-card to-accent/10 p-6">
        <h2 className="flex items-center gap-2 font-display text-2xl font-bold"><Gamepad2 className="text-primary" /> Community Games</h2>
        <p className="mt-1 text-sm text-muted-foreground">Paste or upload HTML/JavaScript game code and everyone can play it instantly — or share a link to a game hosted elsewhere.</p>
      </section>
      <div className="flex flex-wrap gap-3">
        <div className="flex min-w-60 flex-1 items-center gap-2 rounded-xl border border-border bg-card px-3"><Search size={15} className="text-muted-foreground" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search games…" className="w-full bg-transparent py-2.5 text-sm outline-none" /></div>
        <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-xl border border-border bg-card px-3 text-sm outline-none"><option value="new">Newest</option><option value="plays">Most played</option><option value="az">A–Z</option></select>
        <button onClick={() => setOpen(true)} className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"><Plus size={15} /> Add game</button>
      </div>
      {open && <GameForm onClose={() => setOpen(false)} onDone={() => { setOpen(false); load(); notify("Game shared!"); }} />}
      {loading ? <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 size={14} className="animate-spin" /> Loading…</div>
        : shown.length === 0 ? <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">{q ? `No games match “${q}”.` : "No community games yet — share the first one!"}</div>
        : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{shown.map((g, i) => (
          <motion.div key={g.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: Math.min(i, 12) * 0.03 }} className="card-hover flex flex-col rounded-2xl border border-border bg-card p-5">
            <div className="flex items-center justify-between"><span className="font-mono text-[10px] uppercase tracking-widest text-primary">{g.genre}</span>{g.mine && <button onClick={() => del(g.id)} className="text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button>}</div>
            <h3 className="mt-2 font-display text-lg font-semibold">{g.title}</h3>
            {g.description && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{g.description}</p>}
            <div className="mt-auto flex items-center justify-between pt-4 text-xs text-muted-foreground">
              <span>by {g.authorName} · {g.plays} plays</span>
              <button onClick={() => play(g)} className="flex items-center gap-1 rounded-lg bg-primary px-3 py-1.5 font-semibold text-primary-foreground">{g.hasCode ? <><Play size={12} /> Play</> : <><ExternalLink size={12} /> Open</>}</button>
            </div>
          </motion.div>
        ))}</div>}
    </div>
  );
}

function Player({ g, code, onBack }: { g: G; code: string; onBack: () => void }) {
  const ref = useRef<HTMLIFrameElement>(null);
  const [k, setK] = useState(0);
  return (
    <div className="space-y-4 fadeup">
      <button onClick={onBack} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft size={14} /> Games</button>
      <div className="flex flex-wrap items-center gap-3"><h2 className="flex-1 font-display text-2xl font-bold">{g.title}</h2>
        <button onClick={() => setK((x) => x + 1)} className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs"><RotateCcw size={13} /> Restart</button>
        <button onClick={() => ref.current?.requestFullscreen?.()} className="flex items-center gap-1.5 rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground"><Maximize size={13} /> Fullscreen</button>
      </div>
      <iframe key={k} ref={ref} title={g.title} srcDoc={wrap(code)} sandbox="allow-scripts allow-pointer-lock" allow="fullscreen; gamepad; autoplay" className="h-[72vh] w-full rounded-2xl border border-border bg-black" />
      <p className="text-xs text-muted-foreground">Community games run in a locked-down sandbox and can't access your account.</p>
    </div>
  );
}

function GameForm({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const [title, setTitle] = useState(""), [genre, setGenre] = useState(""), [description, setDescription] = useState(""), [code, setCode] = useState(""), [link, setLink] = useState("");
  const [err, setErr] = useState(""), [saving, setSaving] = useState(false), [preview, setPreview] = useState(false);
  const { upload, isUploading } = useUpload();
  const [bigFile, setBigFile] = useState<File | null>(null);
  const readFile = async (f?: File) => {
    if (!f) return; setErr("");
    if (f.size > 20 * 1024 * 1024) return setErr("File is over 20 MB — host it and share a link instead.");
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, ""));
    const text = await f.text();
    if (f.size > 900_000) { setBigFile(f); setCode(text); } else { setBigFile(null); setCode(text); }
  };
  const submit = async () => {
    let l = link.trim(); if (l && !/^https?:\/\//i.test(l)) l = "https://" + l;
    if (!title.trim()) return setErr("Give your game a title.");
    if (!code.trim() && !l) return setErr("Paste code, upload a file, or add a link.");
    setSaving(true); try {
      let c = code;
      if (code.length > 900_000) { const { url } = await upload(bigFile || new File([code], "game.html", { type: "text/html" })); c = "@file:" + url; }
      await createGame({ title, genre, description, code: c, link: l }); onDone(); } catch (e: any) { setErr(e?.message || "Could not share."); } finally { setSaving(false); }
  };
  const inp = "w-full rounded-xl border border-border bg-background p-3 text-sm outline-none";
  return (
    <div className="rounded-2xl border border-primary/30 bg-card p-5">
      <div className="flex items-center justify-between"><h3 className="flex items-center gap-2 font-display font-semibold"><Code2 size={17} className="text-primary" /> Add a game</h3><button onClick={onClose}><X size={16} /></button></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2"><input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title *" className={inp} /><input value={genre} onChange={(e) => setGenre(e.target.value)} placeholder="Genre (Arcade, Puzzle…)" className={inp} /></div>
      <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Short description" className={inp + " mt-3"} />
      <textarea value={code} onChange={(e) => { setCode(e.target.value); setBigFile(null); }} rows={8} spellCheck={false} placeholder={"Paste a full HTML game, or plain JavaScript (gets a <canvas id=\"c\"> to draw on)"} className={inp + " mt-3 font-mono text-xs"} />
      <div className="mt-2 flex flex-wrap gap-2">
        <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs hover:bg-secondary"><Upload size={13} /> Upload .html / .js<input type="file" accept=".html,.htm,.js,.txt" className="hidden" onChange={(e) => readFile(e.target.files?.[0])} /></label>
        {code && <button onClick={() => setPreview((p) => !p)} className="flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-xs hover:bg-secondary"><Play size={13} /> {preview ? "Hide preview" : "Test it"}</button>}
      </div>
      {preview && code && <iframe title="preview" srcDoc={wrap(code)} sandbox="allow-scripts allow-pointer-lock" className="mt-3 h-80 w-full rounded-xl border border-border bg-black" />}
      <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="…or a link to a hosted game (optional)" className={inp + " mt-3"} />
      {err && <p className="mt-3 text-sm text-destructive">{err}</p>}
      <button onClick={submit} disabled={saving || isUploading} className="mt-4 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">{saving ? "Sharing…" : "Share game"}</button>
    </div>
  );
}

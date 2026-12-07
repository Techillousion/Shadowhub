import { useState } from "react";
import { motion } from "framer-motion";
import { useUpload } from "zitejs/upload";
import { addSong } from "zitejs/api";
import { Loader2, Upload, X, Youtube, Music } from "lucide-react";
import type { MusicApi } from "../../hooks/useMusic";

export function AddSongDialog({ m, onClose, defaultPlaylist }: { m: MusicApi; onClose: () => void; defaultPlaylist?: string }) {
  const { upload, isUploading } = useUpload();
  const [title, setTitle] = useState(""), [url, setUrl] = useState(""), [playlist, setPlaylist] = useState(defaultPlaylist || "My Songs");
  const [err, setErr] = useState(""), [saving, setSaving] = useState(false);
  const isYt = /(youtube\.com|youtu\.be)\//i.test(url);

  const pickFile = async (f?: File) => {
    if (!f) return; setErr("");
    if (f.size > 20 * 1024 * 1024) return setErr("That file is over 20 MB.");
    try { const r = await upload(f); setUrl(r.url); if (!title) setTitle(f.name.replace(/\.[^.]+$/, "")); }
    catch (e) { console.error(e); setErr("Upload failed."); }
  };

  const save = async () => {
    if (!/^https:\/\//i.test(url.trim())) return setErr("Upload an MP3 or paste an https:// link.");
    setSaving(true);
    try { await addSong({ title: title || (isYt ? "YouTube song" : "Untitled"), url: url.trim(), playlist }); await m.refreshSongs(); onClose(); }
    catch (e: any) { setErr(e?.message || "Could not add song."); } finally { setSaving(false); }
  };

  const inp = "w-full rounded-xl border border-border bg-background p-3 text-sm outline-none";
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4 backdrop-blur-sm" onClick={onClose}>
      <motion.div initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-md rounded-2xl border border-border bg-card p-6">
        <div className="flex items-center justify-between"><h3 className="flex items-center gap-2 font-display text-lg font-semibold"><Music size={18} className="text-primary" /> Add a song</h3><button onClick={onClose}><X size={16} /></button></div>
        <label className="mt-4 flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed border-border p-5 text-center text-sm text-muted-foreground hover:bg-secondary/40">
          {isUploading ? <Loader2 className="animate-spin" size={18} /> : <Upload size={18} />}
          {isUploading ? "Uploading…" : "Upload an MP3 / audio file (up to 20 MB)"}
          <input type="file" accept="audio/*" className="hidden" onChange={(e) => pickFile(e.target.files?.[0])} />
        </label>
        <div className="my-3 text-center text-xs text-muted-foreground">or paste a link</div>
        <div className="relative"><input value={url} onChange={(e) => setUrl(e.target.value)} placeholder="https://youtube.com/watch?v=…  or  https://…/song.mp3" className={inp + " pr-9"} />{isYt && <Youtube size={16} className="absolute right-3 top-3.5 text-destructive" />}</div>
        {isYt && <p className="mt-2 text-xs text-muted-foreground">YouTube songs play straight from YouTube in a small mini-player (they can’t be converted to files).</p>}
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Song title" className={inp + " mt-3"} />
        <input value={playlist} onChange={(e) => setPlaylist(e.target.value)} placeholder="Playlist" list="sh-playlists" className={inp + " mt-3"} />
        <datalist id="sh-playlists">{Array.from(new Set(m.songs.map((s) => s.playlist))).map((p) => <option key={p} value={p} />)}</datalist>
        {err && <p className="mt-3 text-sm text-destructive">{err}</p>}
        <button onClick={save} disabled={saving || isUploading} className="mt-4 w-full rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground disabled:opacity-50">{saving ? "Adding…" : "Add song"}</button>
      </motion.div>
    </div>
  );
}

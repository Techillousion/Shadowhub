import { useCallback, useEffect, useState } from "react";
import { useUpload } from "zitejs/upload";
import { listCodeShares, createCodeShare, deleteCodeShare, ListCodeSharesOutputType } from "zitejs/api";
import { Code2, ExternalLink, FileCode, Github, Link2, Loader2, Plus, Search, Trash2, Upload, X } from "lucide-react";

type Share = ListCodeSharesOutputType["shares"][0];
const MAX = 20 * 1024 * 1024;
const size = (b: number) => b > 1048576 ? `${(b / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(b / 1024))} KB`;

export function CodeVault({ notify }: { notify: (s: string) => void }) {
  const [shares, setShares] = useState<Share[]>([]);
  const [loading, setLoading] = useState(true);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);

  const load = useCallback(async () => {
    try { setShares((await listCodeShares({})).shares); } catch (e) { console.error(e); notify("Could not load shares."); }
    finally { setLoading(false); }
  }, [notify]);
  useEffect(() => { load(); }, [load]);

  const del = async (id: string) => {
    setShares((s) => s.filter((x) => x.id !== id));
    try { await deleteCodeShare({ id }); notify("Deleted."); } catch (e) { console.error(e); notify("Could not delete."); load(); }
  };

  const shown = shares.filter((s) => (s.title + s.description + s.language + s.authorName).toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="space-y-5 fadeup">
      <div className="flex flex-wrap gap-3">
        <div className="flex min-w-60 flex-1 items-center gap-2 rounded-xl border border-border bg-card px-3">
          <Search size={15} className="text-muted-foreground" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search files, links, people…" className="w-full bg-transparent py-2.5 text-sm outline-none" />
        </div>
        <button onClick={() => setOpen(true)} className="flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"><Plus size={15} /> Add to Stash</button>
      </div>
      {open && <ShareForm onClose={() => setOpen(false)} onDone={() => { setOpen(false); load(); notify("Shared!"); }} />}
      {loading ? <div className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 size={14} className="animate-spin" /> Loading…</div>
        : shown.length === 0 ? <div className="rounded-2xl border border-dashed border-border p-10 text-center text-sm text-muted-foreground">{q ? `Nothing matches “${q}”.` : "The Stash is empty — share the first file or link!"}</div>
        : <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{shown.map((s) => <ShareCard key={s.id} s={s} onDelete={() => del(s.id)} />)}</div>}
    </div>
  );
}

function ShareCard({ s, onDelete }: { s: Share; onDelete: () => void }) {
  const gh = /github\.com/i.test(s.link);
  return (
    <div className="card-hover flex flex-col rounded-2xl border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[10px] uppercase tracking-widest text-primary">{s.language || "File"}</span>
        {s.mine && <button onClick={onDelete} title="Delete" className="text-muted-foreground hover:text-destructive"><Trash2 size={14} /></button>}
      </div>
      <h3 className="mt-2 font-display font-semibold">{s.title}</h3>
      {s.description && <p className="mt-1.5 line-clamp-3 text-sm text-muted-foreground">{s.description}</p>}
      <div className="mt-4 space-y-2">
        {s.link && <a href={s.link} target="_blank" rel="noreferrer noopener" className="flex items-center gap-2 truncate rounded-lg bg-secondary/60 px-3 py-2 text-xs hover:bg-secondary">{gh ? <Github size={14} /> : <Link2 size={14} />}<span className="truncate">{s.link.replace(/^https?:\/\//, "")}</span><ExternalLink size={12} className="ml-auto shrink-0" /></a>}
        {s.files.map((f) => <a key={f.url} href={f.url} target="_blank" rel="noreferrer noopener" download className="flex items-center gap-2 rounded-lg bg-secondary/60 px-3 py-2 text-xs hover:bg-secondary"><FileCode size={14} /><span className="truncate">{f.filename}</span><span className="ml-auto shrink-0 text-muted-foreground">{size(f.size)}</span></a>)}
      </div>
      <div className="mt-auto pt-4 text-xs text-muted-foreground">by {s.authorName}{s.sharedAt && ` · ${new Date(s.sharedAt).toLocaleDateString()}`}</div>
    </div>
  );
}

function ShareForm({ onClose, onDone }: { onClose: () => void; onDone: () => void }) {
  const { upload, isUploading } = useUpload();
  const [title, setTitle] = useState(""), [description, setDescription] = useState(""), [language, setLanguage] = useState(""), [link, setLink] = useState("");
  const [files, setFiles] = useState<{ url: string; filename: string; size: number }[]>([]);
  const [err, setErr] = useState(""), [saving, setSaving] = useState(false);

  const addFiles = async (list: FileList | null) => {
    setErr("");
    for (const f of Array.from(list || [])) {
      if (f.size > MAX) { setErr(`${f.name} is over 20 MB — share a GitHub or website link for bigger projects.`); continue; }
      try { const { url } = await upload(f); setFiles((x) => [...x, { url, filename: f.name, size: f.size }]); }
      catch (e) { console.error(e); setErr(`Could not upload ${f.name}.`); }
    }
  };

  const submit = async () => {
    let l = link.trim();
    if (l && !/^https?:\/\//i.test(l)) l = "https://" + l;
    if (!title.trim()) return setErr("Give it a title.");
    if (!l && files.length === 0) return setErr("Add at least one file or a link.");
    setSaving(true);
    try { await createCodeShare({ title, description, language, link: l, files: files.map(({ url, filename }) => ({ url, filename })) }); onDone(); }
    catch (e: any) { setErr(e?.message || "Could not share."); } finally { setSaving(false); }
  };

  const inp = "w-full rounded-xl border border-border bg-background p-3 text-sm outline-none";
  return (
    <div className="rounded-2xl border border-primary/30 bg-card p-5">
      <div className="flex items-center justify-between"><h3 className="flex items-center gap-2 font-display font-semibold"><Code2 size={17} className="text-primary" /> Add to Stash</h3><button onClick={onClose}><X size={16} /></button></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title *" className={inp} />
        <input value={language} onChange={(e) => setLanguage(e.target.value)} placeholder="Type (e.g. Python, Art, Notes)" className={inp} />
      </div>
      <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={2} placeholder="What is it?" className={inp + " mt-3"} />
      <input value={link} onChange={(e) => setLink(e.target.value)} placeholder="GitHub or website link (optional)" className={inp + " mt-3"} />
      <label className="mt-3 flex cursor-pointer flex-col items-center gap-1 rounded-xl border border-dashed border-border p-5 text-center text-sm text-muted-foreground hover:bg-secondary/40">
        {isUploading ? <Loader2 className="animate-spin" size={18} /> : <Upload size={18} />}
        <span>{isUploading ? "Uploading…" : "Click to upload any files — code, images, docs, zips (up to 20 MB each)"}</span>
        <input type="file" multiple className="hidden" disabled={isUploading} onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
      </label>
      {files.map((f, i) => <div key={f.url} className="mt-2 flex items-center gap-2 rounded-lg bg-secondary/60 px-3 py-2 text-xs"><FileCode size={14} />{f.filename}<span className="text-muted-foreground">{size(f.size)}</span><button className="ml-auto" onClick={() => setFiles((x) => x.filter((_, j) => j !== i))}><X size={13} /></button></div>)}
      {err && <p className="mt-3 text-sm text-destructive">{err}</p>}
      <button onClick={submit} disabled={saving || isUploading} className="mt-4 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground disabled:opacity-50">{saving ? "Sharing…" : "Share"}</button>
    </div>
  );
}

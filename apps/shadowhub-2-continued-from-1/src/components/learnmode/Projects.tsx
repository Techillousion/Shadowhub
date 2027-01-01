import { useEffect, useState } from "react";
import { listProjects, saveProject, ListProjectsOutputType } from "zitejs/api";
import { useUpload } from "zitejs/upload";
import { Plus, Trash2, ExternalLink } from "lucide-react";

export function Projects() {
  const [items, setItems] = useState<ListProjectsOutputType["projects"] | null>(null);
  const [adding, setAdding] = useState(false);
  const load = () => listProjects({}).then((r) => setItems(r.projects)).catch(() => setItems([]));
  useEffect(() => { load(); }, []);
  return (
    <div className="lm-fade">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h1 className="font-serif text-4xl text-stone-900">Projects</h1><p className="mt-2 text-stone-600">Put your science projects here to show off.</p></div>
        <button onClick={() => setAdding(true)} className="flex items-center gap-2 bg-stone-900 px-4 py-2 text-sm text-white"><Plus size={16} /> Add</button>
      </div>
      {adding && <AddForm onDone={() => { setAdding(false); load(); }} />}
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {items === null ? [0, 1].map((i) => <div key={i} className="h-40 animate-pulse bg-stone-200" />) :
          items.length === 0 ? <p className="text-stone-500">No projects yet. Be the first.</p> :
          items.map((p) => (
            <div key={p.id} className="border border-stone-200 bg-white">
              {p.imageUrl && <img src={p.imageUrl} alt="" className="h-40 w-full object-cover" />}
              <div className="p-4">
                <p className="font-medium text-stone-900">{p.title}</p>
                <p className="text-xs text-stone-500">by {p.authorName}</p>
                {p.description && <p className="mt-2 text-sm text-stone-700">{p.description}</p>}
                <div className="mt-3 flex gap-4 text-sm">
                  {p.link && <a href={p.link} target="_blank" rel="noreferrer" className="flex items-center gap-1 text-stone-700 underline"><ExternalLink size={13} /> Open</a>}
                  {p.mine && <button onClick={async () => { await saveProject({ deleteId: p.id }); load(); }} className="flex items-center gap-1 text-red-700"><Trash2 size={13} /> Delete</button>}
                </div>
              </div>
            </div>
          ))}
      </div>
    </div>
  );
}

function AddForm({ onDone }: { onDone: () => void }) {
  const { upload, isUploading } = useUpload();
  const [f, setF] = useState({ title: "", link: "", imageUrl: "", description: "" });
  const [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const submit = async () => {
    if (f.link && !/^https?:\/\//.test(f.link)) return setErr("Links must start with http:// or https://");
    setBusy(true); setErr("");
    try { await saveProject(f); onDone(); } catch (e: any) { setErr(e?.userFacingMessage || "Could not save."); } finally { setBusy(false); }
  };
  const inp = "w-full border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-stone-900";
  return (
    <div className="mt-6 space-y-3 border border-stone-200 bg-white/80 p-4">
      <input className={inp} placeholder="Project title" value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} />
      <input className={inp} placeholder="Link (https://...)" value={f.link} onChange={(e) => setF({ ...f, link: e.target.value })} />
      <label className="block text-sm text-stone-600">Image <input type="file" accept="image/*" className="ml-2 text-sm" onChange={async (e) => { const file = e.target.files?.[0]; if (!file) return; try { const { url } = await upload(file); setF((x) => ({ ...x, imageUrl: url })); } catch { setErr("Image upload failed."); } }} />{isUploading && " uploading..."}{f.imageUrl && !isUploading && " added"}</label>
      <textarea className={inp} rows={3} placeholder="What did you find out?" value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} />
      {err && <p className="text-sm text-red-700">{err}</p>}
      <div className="flex gap-2"><button disabled={busy || isUploading} onClick={submit} className="bg-stone-900 px-4 py-2 text-sm text-white disabled:opacity-40">{busy ? "Saving..." : "Save project"}</button><button onClick={onDone} className="px-4 py-2 text-sm text-stone-600">Cancel</button></div>
    </div>
  );
}

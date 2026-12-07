import { useEffect, useState } from "react";
import { ExternalLink, FileUp, Download, X } from "lucide-react";

type Opened = { name: string; size: number; type: string; url: string; text?: string };
const TEXT_EXT = /\.(txt|md|js|jsx|ts|tsx|json|html?|css|py|java|c|cpp|h|cs|rb|go|rs|php|sql|xml|ya?ml|csv|sh|lua|ini|log)$/i;

export function FileOpener() {
  const [f, setF] = useState<Opened | null>(null);
  const [drag, setDrag] = useState(false);
  useEffect(() => () => { if (f) URL.revokeObjectURL(f.url); }, [f]);
  const open = async (file?: File) => {
    if (!file) return;
    const isText = file.type.startsWith("text/") || TEXT_EXT.test(file.name);
    setF({ name: file.name, size: file.size, type: file.type, url: URL.createObjectURL(file), text: isText && file.size < 5_000_000 ? await file.text() : undefined });
  };
  const view = () => {
    if (!f) return null;
    if (f.type.startsWith("image/")) return <img src={f.url} alt={f.name} className="mx-auto max-h-[60vh] rounded-xl" />;
    if (f.type.startsWith("video/")) return <video src={f.url} controls className="mx-auto max-h-[60vh] w-full rounded-xl" />;
    if (f.type.startsWith("audio/")) return <audio src={f.url} controls className="w-full" />;
    if (f.type === "application/pdf") return <iframe title={f.name} src={f.url} className="h-[65vh] w-full rounded-xl bg-white" />;
    if (/\.html?$/i.test(f.name) && f.text) return <div className="space-y-2"><iframe title={f.name} srcDoc={f.text} sandbox="allow-scripts" className="h-[55vh] w-full rounded-xl bg-white" /><pre className="max-h-60 overflow-auto rounded-xl bg-background p-3 font-mono text-xs">{f.text}</pre></div>;
    if (f.text !== undefined) return <pre className="max-h-[60vh] overflow-auto rounded-xl bg-background p-4 font-mono text-xs leading-relaxed">{f.text}</pre>;
    return <p className="py-8 text-center text-sm text-muted-foreground">This file type can't be previewed, but you can download it.</p>;
  };
  return (
    <div className="space-y-4">
      <h3 className="font-display text-lg font-semibold">File opener</h3>
      <p className="text-sm text-muted-foreground">Open images, videos, audio, PDFs, code and text files right here. Files stay on your device — nothing is uploaded.</p>
      {!f ? (
        <label onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); open(e.dataTransfer.files[0]); }}
          className={"flex cursor-pointer flex-col items-center gap-2 rounded-2xl border-2 border-dashed p-12 text-center text-sm transition " + (drag ? "border-primary bg-primary/10" : "border-border text-muted-foreground hover:bg-secondary/40")}>
          <FileUp size={28} /> Drop a file here or click to choose
          <input type="file" className="hidden" onChange={(e) => open(e.target.files?.[0])} />
        </label>
      ) : (
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 rounded-xl bg-secondary/50 p-3 text-sm">
            <b className="min-w-0 flex-1 truncate">{f.name}</b><span className="text-xs text-muted-foreground">{(f.size / 1024).toFixed(1)} KB</span>
            <a href={f.url} download={f.name} className="rounded-lg border border-border p-1.5"><Download size={14} /></a>
            <button onClick={() => setF(null)} className="rounded-lg border border-border p-1.5"><X size={14} /></button>
          </div>
          {view()}
        </div>
      )}
    </div>
  );
}

const TRYIT = "https://tryiteditor.zite.so";
export function TryItEditor() {
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="flex-1 font-display text-lg font-semibold">TryIt Editor</h3>
        <a href={TRYIT} target="_blank" rel="noreferrer noopener" className="flex items-center gap-1.5 rounded-xl border border-border px-3 py-2 text-xs hover:bg-secondary"><ExternalLink size={13} /> Open in new tab</a>
      </div>
      <iframe title="TryIt Editor" src={TRYIT} className="h-[72vh] w-full rounded-xl border border-border bg-white" allow="clipboard-read; clipboard-write; fullscreen" />
      <p className="text-xs text-muted-foreground">If the editor doesn't load here, use “Open in new tab”.</p>
    </div>
  );
}

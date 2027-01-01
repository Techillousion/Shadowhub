import { useState } from "react";
import { saveLauncher } from "zitejs/api";
import { ArrowDown, ArrowUp, Plus, Trash2, X } from "lucide-react";
import { DEFAULT_CARDS, type Card, type Theme } from "./cards";
import { CardFace } from "./CardFace";

export function LauncherEditor({ initial, onClose }: { initial: Card[]; onClose: () => void }) {
  const [cards, setCards] = useState<Card[]>(initial);
  const [sel, setSel] = useState(0), [busy, setBusy] = useState(false), [msg, setMsg] = useState("");
  const c = cards[sel];
  const set = (patch: Partial<Card>) => setCards(cards.map((x, i) => (i === sel ? { ...x, ...patch } : x)));
  const move = (d: number) => { const j = sel + d; if (j < 0 || j >= cards.length) return; const n = [...cards]; [n[sel], n[j]] = [n[j], n[sel]]; setCards(n); setSel(j); };
  const save = async (reset = false) => {
    setBusy(true); setMsg("");
    try { await saveLauncher({ cards: reset ? null : cards }); if (reset) setCards(DEFAULT_CARDS); setMsg(reset ? "Reset to default for everyone." : "Saved for everyone."); }
    catch (e: any) { setMsg(e?.userFacingMessage || "Could not save."); } finally { setBusy(false); }
  };
  const inp = "w-full border border-white/20 bg-black px-2 py-1.5 text-sm outline-none focus:border-white";

  return (
    <div className="fixed inset-0 z-[96] overflow-y-auto bg-neutral-950 text-white">
      <div className="mx-auto max-w-5xl px-5 py-8">
        <div className="flex items-center justify-between"><h1 className="text-xl font-black tracking-tight">EDIT LAUNCHER</h1><button onClick={onClose} className="border border-white/20 p-2 hover:bg-white/10"><X size={16} /></button></div>
        <div className="mt-6 grid gap-6 lg:grid-cols-[220px_1fr_280px]">
          <div className="space-y-1">
            {cards.map((x, i) => <button key={x.id} onClick={() => setSel(i)} className={"flex w-full items-center gap-2 border px-3 py-2 text-left text-sm " + (i === sel ? "border-white bg-white/10" : "border-white/10")}><i className="h-3 w-3" style={{ background: x.color }} />{x.name}</button>)}
            <button disabled={cards.length >= 8} onClick={() => { setCards([...cards, { id: "card" + Date.now(), name: "New card", color: "#e5e5e5", theme: "particles", speed: 1, intensity: 1, versions: [] }]); setSel(cards.length); }} className="flex w-full items-center gap-2 border border-dashed border-white/20 px-3 py-2 text-sm text-white/60"><Plus size={14} /> Add card</button>
          </div>
          {c && <div className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <label className="text-xs text-white/60">Name<input className={inp} value={c.name} onChange={(e) => set({ name: e.target.value })} /></label>
              <label className="text-xs text-white/60">Color<input type="color" className="h-9 w-full border border-white/20 bg-black" value={c.color} onChange={(e) => set({ color: e.target.value })} /></label>
              <label className="text-xs text-white/60">Background effect<select className={inp} value={c.theme} onChange={(e) => set({ theme: e.target.value as Theme })}>{["flames", "lightning", "glitch", "particles"].map((t) => <option key={t}>{t}</option>)}</select></label>
              <div />
              <label className="text-xs text-white/60">Speed {c.speed.toFixed(1)}x<input type="range" min={0.2} max={3} step={0.1} value={c.speed} onChange={(e) => set({ speed: +e.target.value })} className="w-full" /></label>
              <label className="text-xs text-white/60">Intensity {c.intensity.toFixed(1)}<input type="range" min={0.1} max={2} step={0.1} value={c.intensity} onChange={(e) => set({ intensity: +e.target.value })} className="w-full" /></label>
            </div>
            {c.id !== "shadowhub" && <div>
              <p className="text-xs text-white/60">Versions (each opens in this tab)</p>
              {c.versions.map((v, i) => <div key={i} className="mt-2 flex gap-2"><input className={inp} placeholder="Label" value={v.label} onChange={(e) => set({ versions: c.versions.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)) })} /><input className={inp} placeholder="https://..." value={v.url} onChange={(e) => set({ versions: c.versions.map((x, j) => (j === i ? { ...x, url: e.target.value } : x)) })} /><button onClick={() => set({ versions: c.versions.filter((_, j) => j !== i) })} className="border border-white/20 px-2"><X size={14} /></button></div>)}
              <button onClick={() => set({ versions: [...c.versions, { label: "", url: "https://" }] })} className="mt-2 text-xs text-white/60 underline">Add version</button>
            </div>}
            <div className="flex gap-2 pt-2">
              <button onClick={() => move(-1)} className="border border-white/20 p-2"><ArrowUp size={14} /></button>
              <button onClick={() => move(1)} className="border border-white/20 p-2"><ArrowDown size={14} /></button>
              {c.id !== "shadowhub" && <button onClick={() => { setCards(cards.filter((_, i) => i !== sel)); setSel(0); }} className="ml-auto flex items-center gap-1 border border-red-500/50 px-3 text-xs text-red-300"><Trash2 size={13} /> Remove</button>}
            </div>
          </div>}
          <div><p className="mb-2 text-xs text-white/60">Live preview</p>{c && <CardFace card={c} preview />}</div>
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
          <button disabled={busy} onClick={() => save()} className="bg-white px-5 py-2 text-sm font-bold text-black disabled:opacity-50">{busy ? "Saving..." : "Save for everyone"}</button>
          <button disabled={busy} onClick={() => save(true)} className="border border-white/20 px-5 py-2 text-sm">Reset to default</button>
          {msg && <span className="text-sm text-white/70">{msg}</span>}
        </div>
      </div>
    </div>
  );
}

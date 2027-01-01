import { useEffect, useState } from "react";
import { getLauncher } from "zitejs/api";
import { ArrowLeft, Maximize2, LayoutPanelLeft, Settings2 } from "lucide-react";
import { DEFAULT_CARDS, TIPS, type Card } from "./cards";
import { CardFace } from "./CardFace";
import { LauncherEditor } from "./LauncherEditor";

type Step = { s: "pick" } | { s: "version"; card: Card } | { s: "mode"; card: Card; url: string } | { s: "run"; url: string; full: boolean } | { s: "loading" };

export function Launcher({ onEnter }: { onEnter: () => void }) {
  const [cards, setCards] = useState<Card[] | null>(null);
  const [canEdit, setCanEdit] = useState(false), [editing, setEditing] = useState(false);
  const [step, setStep] = useState<Step>({ s: "pick" });
  const [leaving, setLeaving] = useState(false);
  const load = () => getLauncher({}).then((r) => { setCanEdit(r.canEdit); try { setCards(r.config ? JSON.parse(r.config) : DEFAULT_CARDS); } catch { setCards(DEFAULT_CARDS); } }).catch(() => setCards(DEFAULT_CARDS));
  useEffect(() => { load(); }, []);

  const pick = (c: Card) => {
    setLeaving(true);
    setTimeout(() => {
      setLeaving(false);
      if (c.id === "shadowhub" || !c.versions.length) { if (c.id === "shadowhub") setStep({ s: "loading" }); else setStep({ s: "pick" }); return; }
      setStep(c.versions.length === 1 ? { s: "mode", card: c, url: c.versions[0].url } : { s: "version", card: c });
    }, 650);
  };

  if (editing && cards) return <LauncherEditor initial={cards} onClose={() => { setEditing(false); load(); }} />;
  if (step.s === "loading") return <Loading onDone={onEnter} />;
  if (step.s === "run") return <Runner url={step.url} full={step.full} onBack={() => setStep({ s: "pick" })} />;

  return (
    <div className="lc-root fixed inset-0 z-[95] overflow-y-auto bg-black text-white">
      <div className="lc-bg" />
      <div className="relative mx-auto flex min-h-full max-w-6xl flex-col px-5 py-10">
        <div className="flex items-center justify-between">
          <div><p className="font-mono text-[10px] uppercase tracking-[.4em] text-white/40">Select a network</p><h1 className="text-2xl font-black tracking-tight">LAUNCHER</h1></div>
          <div className="flex gap-2">
            {step.s !== "pick" && <button onClick={() => setStep({ s: "pick" })} className="flex items-center gap-2 border border-white/20 px-3 py-2 text-xs uppercase tracking-wider hover:bg-white/10"><ArrowLeft size={14} /> Back</button>}
            {canEdit && step.s === "pick" && <button onClick={() => setEditing(true)} className="flex items-center gap-2 border border-white/20 px-3 py-2 text-xs uppercase tracking-wider hover:bg-white/10"><Settings2 size={14} /> Edit</button>}
          </div>
        </div>
        <div className="flex flex-1 items-center py-10">
          {!cards ? <div className="grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-4">{[0, 1, 2, 3].map((i) => <div key={i} className="h-80 animate-pulse bg-white/5" />)}</div>
          : step.s === "pick" ? (
            <div className="grid w-full gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {cards.map((c, i) => <div key={c.id} className={leaving ? "lc-flyup" : "lc-in"} style={{ animationDelay: `${i * 80}ms` }}><CardFace card={c} onClick={() => !leaving && pick(c)} /></div>)}
            </div>
          ) : step.s === "version" ? (
            <Choice title={`${step.card.name} — pick a version`} items={step.card.versions.map((v) => ({ label: v.label, sub: v.url.replace(/^https?:\/\//, ""), go: () => setStep({ s: "mode", card: step.card, url: v.url }) }))} />
          ) : (
            <Choice title="Run as full page or integrate into Shadowhub?" items={[
              { label: "Full page", sub: "Fills this tab. Back button stays in the corner.", Icon: Maximize2, go: () => setStep({ s: "run", url: step.url, full: true }) },
              { label: "Integrate into Shadowhub", sub: "Runs inside a Shadowhub frame with a top bar.", Icon: LayoutPanelLeft, go: () => setStep({ s: "run", url: step.url, full: false }) },
            ]} />
          )}
        </div>
      </div>
    </div>
  );
}

function Choice({ title, items }: { title: string; items: { label: string; sub: string; Icon?: any; go: () => void }[] }) {
  return (
    <div className="lc-in mx-auto w-full max-w-xl">
      <h2 className="mb-4 text-lg font-bold">{title}</h2>
      <div className="grid gap-px bg-white/10">
        {items.map((it) => <button key={it.label} onClick={it.go} className="flex items-center gap-4 bg-black px-5 py-4 text-left hover:bg-white/5">{it.Icon && <it.Icon size={18} />}<span><b className="block">{it.label}</b><span className="text-xs text-white/50">{it.sub}</span></span></button>)}
      </div>
    </div>
  );
}

function Runner({ url, full, onBack }: { url: string; full: boolean; onBack: () => void }) {
  return (
    <div className="fixed inset-0 z-[95] flex flex-col bg-black">
      {full ? <button onClick={onBack} className="absolute left-3 top-3 z-10 flex items-center gap-2 border border-white/20 bg-black/80 px-3 py-2 text-xs uppercase tracking-wider text-white hover:bg-white/10"><ArrowLeft size={14} /> Launcher</button>
        : <div className="flex items-center gap-3 border-b border-purple-500/40 bg-black px-3 py-2 text-white"><button onClick={onBack} className="flex items-center gap-2 border border-white/20 px-3 py-1.5 text-xs uppercase tracking-wider hover:bg-white/10"><ArrowLeft size={14} /> Launcher</button><b className="text-sm tracking-[.25em] text-purple-300">SHADOWHUB</b><span className="truncate font-mono text-xs text-white/40">{url}</span></div>}
      <iframe src={url} title="site" className="w-full flex-1" style={{ border: "none" }} referrerPolicy="origin" allow="autoplay; fullscreen; gamepad; microphone; camera; display-capture; clipboard-read; clipboard-write; pointer-lock" />
    </div>
  );
}

function Loading({ onDone }: { onDone: () => void }) {
  const [p, setP] = useState(0);
  const [tip] = useState(() => TIPS[Math.floor(Math.random() * TIPS.length)]);
  useEffect(() => {
    const t = setInterval(() => setP((x) => { if (x >= 100) { clearInterval(t); setTimeout(onDone, 250); return 100; } return x + 2 + Math.random() * 3; }), 80);
    return () => clearInterval(t);
  }, [onDone]);
  return (
    <div className="lc-root fixed inset-0 z-[95] flex items-center justify-center bg-black text-white">
      <div className="lc-bg" />
      <div className="relative w-80">
        <p className="font-mono text-[10px] uppercase tracking-[.4em] text-purple-300">Entering the shadows</p>
        <h1 className="mt-1 text-4xl font-black tracking-tight">SHADOWHUB</h1>
        <div className="mt-6 h-1 bg-white/10"><div className="h-full bg-purple-500 transition-[width] duration-100" style={{ width: Math.min(100, p) + "%" }} /></div>
        <div className="mt-2 flex justify-between font-mono text-[10px] text-white/40"><span>{p < 35 ? "Loading profile" : p < 70 ? "Syncing coins and buddies" : "Opening the hub"}</span><span>{Math.min(100, Math.floor(p))}%</span></div>
        <p className="mt-8 text-sm text-white/60">{tip}</p>
      </div>
    </div>
  );
}

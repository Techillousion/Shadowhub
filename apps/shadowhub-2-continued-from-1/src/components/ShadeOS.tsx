import { useState } from "react";
import { Gamepad2, Globe, StickyNote, Calculator, X, TerminalSquare } from "lucide-react";

type G = { id: string; name: string; category: string; src?: string };
type Win = { id: number; app: string; title: string; src?: string };

const APPS = [
  { app: "games", title: "Games", icon: Gamepad2 },
  { app: "web", title: "Web", icon: Globe },
  { app: "notes", title: "Notes", icon: StickyNote },
  { app: "calc", title: "Calc", icon: Calculator },
  { app: "term", title: "Terminal", icon: TerminalSquare },
];

export function ShadeOS({ games, openGame }: { games: G[]; openGame: (g: any) => void }) {
  const [wins, setWins] = useState<Win[]>([]);
  const [top, setTop] = useState(0);
  const open = (app: string, title: string, src?: string) => { const id = Date.now(); setWins((w) => [...w, { id, app, title, src }]); setTop(id); };
  const close = (id: number) => setWins((w) => w.filter((x) => x.id !== id));

  return (
    <div className="relative h-[75vh] overflow-hidden border border-border bg-background">
      <div className="grid-veil !absolute" />
      <div className="absolute left-4 top-4 grid grid-cols-1 gap-3">
        {APPS.map(({ app, title, icon: I }) => (
          <button key={app} onDoubleClick={() => open(app, title)} onClick={() => open(app, title)} className="flex w-20 flex-col items-center gap-1 p-2 font-mono text-[10px] uppercase tracking-wider text-muted-foreground hover:bg-primary/10 hover:text-primary">
            <I size={26} strokeWidth={1.5} />{title}
          </button>
        ))}
      </div>
      {wins.map((w, i) => (
        <div key={w.id} onMouseDown={() => setTop(w.id)} className="absolute flex flex-col border border-border bg-card shadow-2xl"
          style={{ left: `calc(110px + ${(i % 5) * 28}px)`, top: 20 + (i % 5) * 24, width: "min(720px, calc(100% - 130px))", height: "60%", zIndex: w.id === top ? 20 : 10 }}>
          <div className={"flex items-center justify-between border-b border-border px-3 py-1.5 font-mono text-[11px] uppercase tracking-wider " + (w.id === top ? "text-primary" : "text-muted-foreground")}>
            {w.title}<button onClick={() => close(w.id)} className="hover:text-accent"><X size={13} /></button>
          </div>
          <div className="min-h-0 flex-1 overflow-auto"><Body w={w} games={games} open={open} openGame={openGame} /></div>
        </div>
      ))}
      <div className="absolute inset-x-0 bottom-0 flex items-center gap-2 border-t border-border bg-card/95 px-3 py-1.5 font-mono text-[11px]">
        <span className="text-primary">◆ SHADE.OS</span>
        {wins.map((w) => <button key={w.id} onClick={() => setTop(w.id)} className={"truncate border px-2 py-0.5 " + (w.id === top ? "border-primary text-primary" : "border-border text-muted-foreground")}>{w.title}</button>)}
        <span className="ml-auto text-muted-foreground">{new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</span>
      </div>
    </div>
  );
}

function Body({ w, games, open, openGame }: { w: Win; games: G[]; open: (a: string, t: string, s?: string) => void; openGame: (g: any) => void }) {
  const [url, setUrl] = useState("https://wikipedia.org");
  const [frame, setFrame] = useState("https://wikipedia.org");
  const [notes, setNotes] = useState(() => localStorage.getItem("shadeos-notes") || "");
  const [expr, setExpr] = useState("");
  const [lines, setLines] = useState<string[]>(["ShadeOS terminal. Type 'help'."]);
  if (w.app === "play") return <iframe title={w.title} src={w.src} className="h-full w-full bg-black" sandbox="allow-scripts allow-same-origin allow-pointer-lock" />;
  if (w.app === "games") return (
    <div className="grid grid-cols-2 gap-1 p-2 sm:grid-cols-3">
      {games.map((g) => <button key={g.id} onClick={() => open("play", g.name, g.src)} onContextMenu={(e) => { e.preventDefault(); openGame(g); }} className="border border-border p-2 text-left text-xs hover:border-primary"><div className="font-mono text-[9px] uppercase text-muted-foreground">{g.category}</div>{g.name}</button>)}
    </div>
  );
  if (w.app === "web") return (
    <div className="flex h-full flex-col">
      <form onSubmit={(e) => { e.preventDefault(); const u = /^https?:\/\//.test(url) ? url : "https://" + url; setFrame(u); }} className="flex border-b border-border"><input value={url} onChange={(e) => setUrl(e.target.value)} className="flex-1 bg-transparent px-2 py-1 font-mono text-xs outline-none" /></form>
      <iframe title="web" src={frame} className="flex-1 bg-white" sandbox="allow-scripts allow-forms allow-same-origin" />
    </div>
  );
  if (w.app === "notes") return <textarea value={notes} onChange={(e) => { setNotes(e.target.value); localStorage.setItem("shadeos-notes", e.target.value); }} className="h-full w-full resize-none bg-transparent p-3 font-mono text-sm outline-none" placeholder="Notes save on this device…" />;
  if (w.app === "calc") {
    let out = "";
    try { out = /^[\d+\-*/().\s%]+$/.test(expr) && expr ? String(Function(`return (${expr})`)()) : ""; } catch { out = "ERR"; }
    return <div className="p-3 font-mono"><input autoFocus value={expr} onChange={(e) => setExpr(e.target.value)} placeholder="2*(3+4)" className="w-full border border-border bg-transparent p-2 outline-none" /><div className="mt-3 text-2xl text-primary">= {out}</div></div>;
  }
  const run = (c: string) => {
    const [cmd, ...a] = c.trim().split(" ");
    const r = cmd === "help" ? "help, date, echo <txt>, games, open <game>, clear" : cmd === "date" ? new Date().toString() : cmd === "echo" ? a.join(" ") : cmd === "games" ? games.map((g) => g.id).join("  ") : cmd === "open" ? (() => { const g = games.find((x) => x.id === a[0]); if (g) open("play", g.name, g.src); return g ? "launching " + g.name : "not found"; })() : cmd === "clear" ? null : "unknown: " + cmd;
    setLines((l) => (r === null ? [] : [...l, "> " + c, r]));
  };
  return (
    <div className="p-3 font-mono text-xs text-primary">
      {lines.map((l, i) => <div key={i} className="whitespace-pre-wrap">{l}</div>)}
      <form onSubmit={(e) => { e.preventDefault(); const f = e.currentTarget.elements.namedItem("c") as HTMLInputElement; run(f.value); f.value = ""; }} className="flex gap-1">&gt;<input name="c" autoFocus className="flex-1 bg-transparent outline-none" /></form>
    </div>
  );
}

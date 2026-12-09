import { useEffect, useRef, useState } from "react";
import { adminCommand } from "zitejs/api";
import { Lock, Terminal } from "lucide-react";

type Line = { t: "in" | "out" | "err"; s: string };

export function AdminTerminal() {
  const [pw, setPw] = useState(() => sessionStorage.getItem("sh_admin_pw") || "");
  const [unlocked, setUnlocked] = useState(false);
  const [lines, setLines] = useState<Line[]>([{ t: "out", s: "SHADOWHUB ADMIN TERMINAL v1 — type `help`" }]);
  const [cmd, setCmd] = useState(""), [busy, setBusy] = useState(false);
  const [hist, setHist] = useState<string[]>([]), [hi, setHi] = useState(-1);
  const end = useRef<HTMLDivElement>(null);
  useEffect(() => { end.current?.scrollIntoView(); }, [lines]);

  const run = async (c: string, password = pw) => {
    setBusy(true);
    try {
      const r = await adminCommand({ password, command: c });
      setLines((l) => [...l, ...(c ? [{ t: "in" as const, s: c }] : []), ...r.output.map((s) => ({ t: "out" as const, s }))]);
      return true;
    } catch (e: any) {
      setLines((l) => [...l, { t: "in", s: c }, { t: "err", s: e?.userFacingMessage || e?.message || "error" }]);
      return false;
    } finally { setBusy(false); }
  };

  const unlock = async () => { if (await run("", pw)) { sessionStorage.setItem("sh_admin_pw", pw); setUnlocked(true); } else setLines([{ t: "err", s: "ACCESS DENIED" }]); };

  if (!unlocked) return (
    <div className="mx-auto mt-10 max-w-sm rounded-2xl border border-primary/40 bg-black/80 p-6 font-mono shadow-[0_0_40px_hsl(var(--primary)/.25)]">
      <div className="flex items-center gap-2 text-primary"><Lock size={16} /> RESTRICTED</div>
      <p className="mt-2 text-xs text-muted-foreground">Enter the admin password.</p>
      <input type="password" autoFocus value={pw} onChange={(e) => setPw(e.target.value)} onKeyDown={(e) => e.key === "Enter" && unlock()} className="mt-4 w-full rounded-lg border border-border bg-background p-2.5 text-sm outline-none focus:border-primary" />
      {lines[0]?.t === "err" && <p className="mt-2 text-xs text-destructive">ACCESS DENIED</p>}
      <button onClick={unlock} disabled={busy} className="mt-4 w-full rounded-lg bg-primary py-2.5 text-sm font-bold text-primary-foreground">{busy ? "VERIFYING…" : "UNLOCK"}</button>
    </div>
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-primary/40 bg-black font-mono text-sm shadow-[0_0_40px_hsl(var(--primary)/.2)]" onClick={() => document.getElementById("adm-in")?.focus()}>
      <div className="flex items-center gap-2 border-b border-primary/30 px-4 py-2 text-xs text-primary"><Terminal size={14} /> root@shadowhub:~#<span className="ml-auto flex gap-1.5"><i className="h-2.5 w-2.5 rounded-full bg-destructive" /><i className="h-2.5 w-2.5 rounded-full bg-yellow-400" /><i className="h-2.5 w-2.5 rounded-full bg-emerald-400" /></span></div>
      <div className="h-[60vh] overflow-y-auto p-4">
        {lines.map((l, i) => <div key={i} className={"whitespace-pre-wrap break-all " + (l.t === "in" ? "text-primary" : l.t === "err" ? "text-destructive" : "text-emerald-300/90")}>{l.t === "in" ? "$ " + l.s : l.s}</div>)}
        <div className="flex items-center gap-2"><span className="text-primary">$</span>
          <input id="adm-in" autoFocus value={cmd} disabled={busy} onChange={(e) => setCmd(e.target.value)} onKeyDown={(e) => {
            if (e.key === "Enter" && cmd.trim()) { const c = cmd.trim(); setHist((h) => [c, ...h]); setHi(-1); setCmd(""); if (c === "clear") setLines([]); else run(c); }
            if (e.key === "ArrowUp") { const n = Math.min(hist.length - 1, hi + 1); setHi(n); setCmd(hist[n] || ""); }
            if (e.key === "ArrowDown") { const n = Math.max(-1, hi - 1); setHi(n); setCmd(n < 0 ? "" : hist[n]); }
          }} className="flex-1 bg-transparent text-emerald-300 caret-primary outline-none" />
        </div>
        <div ref={end} />
      </div>
    </div>
  );
}

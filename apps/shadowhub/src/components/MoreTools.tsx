import { useEffect, useMemo, useState } from "react";

const box = "rounded-xl border border-border bg-background p-3 text-sm outline-none";
const btn = "rounded-xl bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground";
const ghost = "rounded-xl border border-border px-4 py-2.5 text-sm";

export function FocusTimer() {
  const [mins, setMins] = useState(25);
  const [left, setLeft] = useState(25 * 60);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setLeft((l) => (l <= 1 ? (setOn(false), 0) : l - 1)), 1000);
    return () => clearInterval(t);
  }, [on]);
  const set = (m: number) => { setMins(m); setLeft(m * 60); setOn(false); };
  return (
    <div className="mx-auto max-w-sm space-y-4 text-center">
      <div className="flex justify-center gap-2">{[5, 15, 25, 50].map((m) => <button key={m} onClick={() => set(m)} className={m === mins ? btn : ghost}>{m}m</button>)}</div>
      <div className="font-mono text-6xl font-bold tabular-nums">{String(Math.floor(left / 60)).padStart(2, "0")}:{String(left % 60).padStart(2, "0")}</div>
      {left === 0 && <p className="text-sm text-accent">Time's up — take a break!</p>}
      <div className="flex justify-center gap-2"><button onClick={() => setOn(!on)} className={btn}>{on ? "Pause" : "Start"}</button><button onClick={() => set(mins)} className={ghost}>Reset</button></div>
    </div>
  );
}

export function PasswordGen() {
  const [len, setLen] = useState(16);
  const [sym, setSym] = useState(true);
  const [pw, setPw] = useState("");
  const gen = () => {
    const chars = "abcdefghijkmnopqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789" + (sym ? "!@#$%^&*-_+=?" : "");
    const a = crypto.getRandomValues(new Uint32Array(len));
    setPw(Array.from(a, (n) => chars[n % chars.length]).join(""));
  };
  useEffect(gen, [len, sym]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="mx-auto max-w-md space-y-4">
      <div className={box + " break-all font-mono text-lg"}>{pw}</div>
      <label className="block text-xs text-muted-foreground">Length: {len}<input type="range" min={8} max={48} value={len} onChange={(e) => setLen(+e.target.value)} className="w-full accent-primary" /></label>
      <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={sym} onChange={(e) => setSym(e.target.checked)} /> Include symbols</label>
      <div className="flex gap-2"><button onClick={gen} className={btn}>Regenerate</button><button onClick={() => navigator.clipboard?.writeText(pw)} className={ghost}>Copy</button></div>
    </div>
  );
}

export function WordCounter() {
  const [t, setT] = useState("");
  const words = t.trim() ? t.trim().split(/\s+/).length : 0;
  const stats = [["Words", words], ["Characters", t.length], ["Sentences", (t.match(/[.!?]+/g) || []).length], ["Read time", `${Math.ceil(words / 200)} min`]];
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{stats.map(([l, v]) => <div key={l} className="rounded-xl bg-secondary/60 p-3 text-center"><div className="font-display text-2xl font-bold">{v}</div><div className="text-xs text-muted-foreground">{l}</div></div>)}</div>
      <textarea value={t} onChange={(e) => setT(e.target.value)} placeholder="Paste or type text…" className={box + " h-48 w-full resize-none"} />
    </div>
  );
}

export function PercentCalc() {
  const [a, setA] = useState("20"), [b, setB] = useState("150");
  const x = parseFloat(a) || 0, y = parseFloat(b) || 0;
  const rows = [[`${x}% of ${y}`, (x / 100) * y], [`${x} is what % of ${y}`, y ? (x / y) * 100 : 0], [`% change ${x} → ${y}`, x ? ((y - x) / x) * 100 : 0]];
  return (
    <div className="mx-auto max-w-md space-y-4">
      <div className="grid grid-cols-2 gap-3"><input value={a} onChange={(e) => setA(e.target.value)} className={box} /><input value={b} onChange={(e) => setB(e.target.value)} className={box} /></div>
      {rows.map(([l, v]) => <div key={l as string} className="flex justify-between rounded-xl border border-border p-3 text-sm"><span className="text-muted-foreground">{l}</span><b>{(v as number).toFixed(2)}</b></div>)}
    </div>
  );
}

export function TextCase() {
  const [t, setT] = useState("Shadowhub makes text easy");
  const w = t.toLowerCase().split(/[\s_-]+/).filter(Boolean);
  const out = [["UPPER", t.toUpperCase()], ["lower", t.toLowerCase()], ["Title", w.map((s) => s[0].toUpperCase() + s.slice(1)).join(" ")], ["camelCase", w.map((s, i) => (i ? s[0].toUpperCase() + s.slice(1) : s)).join("")], ["snake_case", w.join("_")], ["kebab-case", w.join("-")]];
  return (
    <div className="space-y-3">
      <input value={t} onChange={(e) => setT(e.target.value)} className={box + " w-full"} />
      {out.map(([l, v]) => <button key={l} onClick={() => navigator.clipboard?.writeText(v)} className="flex w-full justify-between gap-3 rounded-xl border border-border p-3 text-left text-sm hover:bg-secondary"><span className="text-muted-foreground">{l}</span><span className="truncate font-mono">{v}</span></button>)}
    </div>
  );
}

export function BaseConverter() {
  const [v, setV] = useState("255"), [base, setBase] = useState(10);
  const n = parseInt(v, base);
  return (
    <div className="mx-auto max-w-md space-y-3">
      <div className="flex gap-2"><input value={v} onChange={(e) => setV(e.target.value)} className={box + " flex-1 font-mono"} />
        <select value={base} onChange={(e) => setBase(+e.target.value)} className={box}>{[2, 8, 10, 16].map((b) => <option key={b} value={b}>Base {b}</option>)}</select></div>
      {[["Binary", 2], ["Octal", 8], ["Decimal", 10], ["Hex", 16]].map(([l, b]) => <div key={l} className="flex justify-between rounded-xl border border-border p-3 text-sm"><span className="text-muted-foreground">{l}</span><span className="font-mono">{isNaN(n) ? "—" : n.toString(b as number).toUpperCase()}</span></div>)}
    </div>
  );
}

const SENTENCES = ["The quick brown fox jumps over the lazy dog.", "Neon lights flicker across the midnight arcade.", "Practice makes progress, not perfection.", "Every high score starts with a single keystroke."];
export function TypingTest() {
  const [target, setTarget] = useState(SENTENCES[0]);
  const [typed, setTyped] = useState("");
  const [start, setStart] = useState<number | null>(null);
  const [end, setEnd] = useState<number | null>(null);
  const correct = useMemo(() => [...typed].filter((c, i) => c === target[i]).length, [typed, target]);
  const onType = (s: string) => {
    if (end) return;
    if (!start) setStart(Date.now());
    setTyped(s);
    if (s.length >= target.length) setEnd(Date.now());
  };
  const reset = () => { setTarget(SENTENCES[Math.floor(Math.random() * SENTENCES.length)]); setTyped(""); setStart(null); setEnd(null); };
  const secs = start && end ? (end - start) / 1000 : 0;
  return (
    <div className="mx-auto max-w-xl space-y-4">
      <p className="font-mono text-lg leading-relaxed">{[...target].map((c, i) => <span key={i} className={i >= typed.length ? "text-muted-foreground" : typed[i] === c ? "text-accent" : "bg-destructive/40"}>{c}</span>)}</p>
      <input autoFocus value={typed} onChange={(e) => onType(e.target.value)} placeholder="Start typing…" className={box + " w-full font-mono"} />
      {end && <p className="text-sm">⚡ <b>{Math.round((target.length / 5) / (secs / 60))} WPM</b> · {Math.round((correct / target.length) * 100)}% accuracy</p>}
      <button onClick={reset} className={ghost}>New sentence</button>
    </div>
  );
}

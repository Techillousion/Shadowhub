import { useEffect, useRef, useState } from "react";
import { Calculator, Timer, StickyNote, Ruler, Dices, Palette, Play, Pause, RotateCcw, Copy, Hourglass, KeyRound, FileText, Percent, CaseSensitive, Binary, Keyboard } from "lucide-react";
import { FileOpener, TryItEditor } from "./ToolsExtra";
import { FileCode2, FolderOpen } from "lucide-react";
import { FocusTimer, PasswordGen, WordCounter, PercentCalc, TextCase, BaseConverter, TypingTest } from "./MoreTools";

const TABS = [
  { id: "tryit", name: "TryIt Editor", Icon: FileCode2 },
  { id: "files", name: "File Opener", Icon: FolderOpen },
  { id: "calc", name: "Calculator", Icon: Calculator },
  { id: "timer", name: "Stopwatch", Icon: Timer },
  { id: "notes", name: "Notepad", Icon: StickyNote },
  { id: "convert", name: "Converter", Icon: Ruler },
  { id: "dice", name: "Randomizer", Icon: Dices },
  { id: "color", name: "Color", Icon: Palette },
  { id: "focus", name: "Focus Timer", Icon: Hourglass },
  { id: "pass", name: "Password Gen", Icon: KeyRound },
  { id: "words", name: "Word Counter", Icon: FileText },
  { id: "percent", name: "Percent", Icon: Percent },
  { id: "case", name: "Text Case", Icon: CaseSensitive },
  { id: "base", name: "Number Base", Icon: Binary },
  { id: "typing", name: "Typing Test", Icon: Keyboard },
];

export function Tools() {
  const [tab, setTab] = useState("tryit");
  return (
    <div className="space-y-5">
      <p className="text-sm text-muted-foreground">A built-in toolkit — quick utilities that live right inside the hub.</p>
      <div className="flex flex-wrap gap-2">
        {TABS.map(({ id, name, Icon }) => (
          <button key={id} onClick={() => setTab(id)} className={"flex items-center gap-2 rounded-xl border px-4 py-2 text-sm transition " + (tab === id ? "border-primary bg-primary/15 text-foreground" : "border-border bg-card text-muted-foreground hover:bg-secondary")}>
            <Icon size={15} />{name}
          </button>
        ))}
      </div>
      <div className="rounded-2xl border border-border bg-card p-6">
        {tab === "tryit" && <TryItEditor />}
        {tab === "files" && <FileOpener />}
        {tab === "calc" && <Calc />}
        {tab === "timer" && <Stopwatch />}
        {tab === "notes" && <Notepad />}
        {tab === "convert" && <Converter />}
        {tab === "dice" && <Randomizer />}
        {tab === "color" && <ColorTool />}
        {tab === "focus" && <FocusTimer />}
        {tab === "pass" && <PasswordGen />}
        {tab === "words" && <WordCounter />}
        {tab === "percent" && <PercentCalc />}
        {tab === "case" && <TextCase />}
        {tab === "base" && <BaseConverter />}
        {tab === "typing" && <TypingTest />}
      </div>
    </div>
  );
}

function Calc() {
  const [expr, setExpr] = useState("");
  const [out, setOut] = useState("0");
  const keys = ["7", "8", "9", "/", "4", "5", "6", "*", "1", "2", "3", "-", "0", ".", "=", "+"];
  const press = (k: string) => {
    if (k === "=") {
      try {
        if (!/^[-+*/.()\d\s]+$/.test(expr)) throw new Error();
        // eslint-disable-next-line no-new-func
        const r = Function(`"use strict";return (${expr})`)();
        setOut(String(r)); setExpr(String(r));
      } catch { setOut("Error"); }
    } else setExpr((e) => e + k);
  };
  return (
    <div className="mx-auto max-w-xs">
      <div className="rounded-xl bg-background p-4 text-right">
        <div className="h-5 text-xs text-muted-foreground">{expr || " "}</div>
        <div className="font-display text-3xl font-bold">{out}</div>
      </div>
      <div className="mt-3 grid grid-cols-4 gap-2">
        <button onClick={() => { setExpr(""); setOut("0"); }} className="col-span-4 rounded-xl bg-destructive/80 py-3 text-sm font-semibold text-destructive-foreground">Clear</button>
        {keys.map((k) => <button key={k} onClick={() => press(k)} className={"rounded-xl py-3 text-sm font-semibold transition " + (k === "=" ? "bg-primary text-primary-foreground" : "bg-secondary hover:bg-accent/20")}>{k}</button>)}
      </div>
    </div>
  );
}

function Stopwatch() {
  const [ms, setMs] = useState(0);
  const [running, setRunning] = useState(false);
  const [laps, setLaps] = useState<number[]>([]);
  const ref = useRef<number | null>(null);
  useEffect(() => {
    if (running) { const t0 = performance.now() - ms; ref.current = window.setInterval(() => setMs(performance.now() - t0), 31); }
    return () => { if (ref.current) clearInterval(ref.current); };
  }, [running]); // eslint-disable-line react-hooks/exhaustive-deps
  const fmt = (m: number) => `${String(Math.floor(m / 60000)).padStart(2, "0")}:${String(Math.floor((m % 60000) / 1000)).padStart(2, "0")}.${String(Math.floor((m % 1000) / 10)).padStart(2, "0")}`;
  return (
    <div className="mx-auto max-w-sm text-center">
      <div className="font-mono text-5xl font-bold tabular-nums">{fmt(ms)}</div>
      <div className="mt-5 flex justify-center gap-2">
        <button onClick={() => setRunning((r) => !r)} className="flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground">{running ? <Pause size={15} /> : <Play size={15} />}{running ? "Pause" : "Start"}</button>
        <button onClick={() => setLaps((l) => [ms, ...l])} disabled={!running} className="rounded-xl border border-border px-4 py-2.5 text-sm disabled:opacity-40">Lap</button>
        <button onClick={() => { setRunning(false); setMs(0); setLaps([]); }} className="flex items-center gap-2 rounded-xl border border-border px-4 py-2.5 text-sm"><RotateCcw size={14} />Reset</button>
      </div>
      {laps.length > 0 && <div className="mt-5 space-y-1 text-left">{laps.map((l, i) => <div key={i} className="flex justify-between border-b border-border py-1.5 font-mono text-sm"><span className="text-muted-foreground">Lap {laps.length - i}</span><span>{fmt(l)}</span></div>)}</div>}
    </div>
  );
}

function Notepad() {
  const [text, setText] = useState(() => localStorage.getItem("shadowhub_notes") || "");
  const [saved, setSaved] = useState(true);
  useEffect(() => { setSaved(false); const t = setTimeout(() => { localStorage.setItem("shadowhub_notes", text); setSaved(true); }, 500); return () => clearTimeout(t); }, [text]);
  return (
    <div>
      <div className="flex items-center justify-between"><h3 className="font-display font-semibold">Scratchpad</h3><span className="text-xs text-muted-foreground">{saved ? "Saved to this device" : "Saving…"}</span></div>
      <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="Jot anything down — it saves automatically." className="mt-3 h-64 w-full resize-none rounded-xl border border-border bg-background p-4 text-sm outline-none" />
    </div>
  );
}

const UNITS: Record<string, Record<string, number>> = {
  Length: { Meters: 1, Kilometers: 1000, Miles: 1609.34, Feet: 0.3048, Inches: 0.0254 },
  Weight: { Grams: 1, Kilograms: 1000, Pounds: 453.592, Ounces: 28.3495 },
  Temperature: { Celsius: 1, Fahrenheit: 2, Kelvin: 3 },
};
function Converter() {
  const [cat, setCat] = useState("Length");
  const units = Object.keys(UNITS[cat]);
  const [from, setFrom] = useState(units[0]);
  const [to, setTo] = useState(units[1]);
  const [val, setVal] = useState("1");
  const convert = () => {
    const n = parseFloat(val) || 0;
    if (cat === "Temperature") {
      let celc = from === "Celsius" ? n : from === "Fahrenheit" ? (n - 32) * 5 / 9 : n - 273.15;
      const out = to === "Celsius" ? celc : to === "Fahrenheit" ? celc * 9 / 5 + 32 : celc + 273.15;
      return out.toFixed(2);
    }
    return ((n * UNITS[cat][from]) / UNITS[cat][to]).toFixed(4);
  };
  return (
    <div className="mx-auto max-w-md space-y-4">
      <select value={cat} onChange={(e) => { setCat(e.target.value); const u = Object.keys(UNITS[e.target.value]); setFrom(u[0]); setTo(u[1]); }} className="w-full rounded-xl border border-border bg-background p-3 text-sm outline-none">{Object.keys(UNITS).map((c) => <option key={c}>{c}</option>)}</select>
      <div className="grid grid-cols-2 gap-3">
        <input value={val} onChange={(e) => setVal(e.target.value)} className="rounded-xl border border-border bg-background p-3 text-sm outline-none" />
        <select value={from} onChange={(e) => setFrom(e.target.value)} className="rounded-xl border border-border bg-background p-3 text-sm outline-none">{units.map((u) => <option key={u}>{u}</option>)}</select>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <div className="rounded-xl border border-primary/40 bg-primary/10 p-3 font-display text-lg font-bold">{convert()}</div>
        <select value={to} onChange={(e) => setTo(e.target.value)} className="rounded-xl border border-border bg-background p-3 text-sm outline-none">{units.map((u) => <option key={u}>{u}</option>)}</select>
      </div>
    </div>
  );
}

function Randomizer() {
  const [sides, setSides] = useState(6);
  const [count, setCount] = useState(1);
  const [rolls, setRolls] = useState<number[]>([]);
  const roll = () => setRolls(Array.from({ length: count }, () => 1 + Math.floor(Math.random() * sides)));
  return (
    <div className="mx-auto max-w-md space-y-4 text-center">
      <div className="flex justify-center gap-3">
        <label className="text-left text-xs text-muted-foreground">Sides<input type="number" min={2} max={100} value={sides} onChange={(e) => setSides(Math.max(2, +e.target.value))} className="mt-1 w-24 rounded-xl border border-border bg-background p-2 text-sm outline-none" /></label>
        <label className="text-left text-xs text-muted-foreground">Dice<input type="number" min={1} max={12} value={count} onChange={(e) => setCount(Math.min(12, Math.max(1, +e.target.value)))} className="mt-1 w-24 rounded-xl border border-border bg-background p-2 text-sm outline-none" /></label>
      </div>
      <button onClick={roll} className="rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground">Roll</button>
      {rolls.length > 0 && <>
        <div className="flex flex-wrap justify-center gap-2">{rolls.map((r, i) => <span key={i} className="grid h-14 w-14 place-items-center rounded-xl border border-primary/40 bg-primary/10 font-display text-2xl font-bold">{r}</span>)}</div>
        <div className="text-sm text-muted-foreground">Total: <b className="text-foreground">{rolls.reduce((a, b) => a + b, 0)}</b></div>
      </>}
    </div>
  );
}

function ColorTool() {
  const [color, setColor] = useState("#8b5cff");
  const hex = color.replace("#", "");
  const r = parseInt(hex.slice(0, 2), 16), g = parseInt(hex.slice(2, 4), 16), b = parseInt(hex.slice(4, 6), 16);
  const copy = (t: string) => navigator.clipboard?.writeText(t);
  return (
    <div className="mx-auto max-w-md space-y-4 text-center">
      <input type="color" value={color} onChange={(e) => setColor(e.target.value)} className="mx-auto h-40 w-full cursor-pointer rounded-2xl border border-border bg-transparent" />
      {[["HEX", color.toUpperCase()], ["RGB", `rgb(${r}, ${g}, ${b})`]].map(([l, v]) => (
        <button key={l} onClick={() => copy(v)} className="flex w-full items-center justify-between rounded-xl border border-border bg-background p-3 text-sm transition hover:bg-secondary">
          <span className="text-muted-foreground">{l}</span><span className="flex items-center gap-2 font-mono">{v} <Copy size={13} className="text-muted-foreground" /></span>
        </button>
      ))}
    </div>
  );
}

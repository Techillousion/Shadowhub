import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, RotateCcw, X } from "lucide-react";
import type { Subject } from "./data";

const shuffle = <T,>(a: T[]) => [...a].sort(() => Math.random() - 0.5);

export function Flashcards({ cards }: { cards: [string, string][] }) {
  const [deck, setDeck] = useState(() => cards.map((_, i) => i));
  const [i, setI] = useState(0), [flip, setFlip] = useState(false), [known, setKnown] = useState(0);
  if (i >= deck.length) return (
    <div className="py-8 text-center"><div className="font-display text-3xl font-bold">{known}/{deck.length} known</div>
      <button onClick={() => { setDeck(shuffle(cards.map((_, k) => k))); setI(0); setKnown(0); setFlip(false); }} className="mt-4 inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"><RotateCcw size={13} /> Shuffle & restart</button></div>
  );
  const c = cards[deck[i]];
  const nextCard = (k: boolean) => { if (k) setKnown((n) => n + 1); setFlip(false); setI((x) => x + 1); };
  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-2 text-xs text-muted-foreground">{i + 1} / {deck.length}</div>
      <div style={{ perspective: 1000 }}>
        <motion.button onClick={() => setFlip(!flip)} animate={{ rotateY: flip ? 180 : 0 }} transition={{ duration: 0.4 }} style={{ transformStyle: "preserve-3d" }} className="relative h-56 w-full">
          <div style={{ backfaceVisibility: "hidden" }} className="absolute inset-0 grid place-items-center rounded-2xl border border-primary/30 bg-background p-6"><div><div className="font-mono text-[10px] uppercase tracking-widest text-primary">Tap to flip</div><div className="mt-2 font-display text-2xl font-bold">{c[0]}</div></div></div>
          <div style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }} className="absolute inset-0 grid place-items-center rounded-2xl border border-primary bg-primary/10 p-6 text-base">{c[1]}</div>
        </motion.button>
      </div>
      <div className="mt-4 flex gap-2">
        <button onClick={() => nextCard(false)} className="flex flex-1 items-center justify-center gap-1 rounded-xl border border-border py-2.5 text-sm"><X size={14} /> Still learning</button>
        <button onClick={() => nextCard(true)} className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-primary py-2.5 text-sm font-semibold text-primary-foreground"><Check size={14} /> Got it</button>
      </div>
    </div>
  );
}

export function Quiz({ s }: { s: Subject }) {
  const make = () => shuffle(s.quiz).map((q) => { const order = shuffle(q.a.map((_, k) => k)); return { q: q.q, a: order.map((k) => q.a[k]), c: order.indexOf(q.c) }; });
  const [qs, setQs] = useState(make);
  const [i, setI] = useState(0), [pick, setPick] = useState<number | null>(null), [score, setScore] = useState(0);
  const done = i >= qs.length;
  useEffect(() => {
    if (!done) return;
    const pct = Math.round((score / qs.length) * 100);
    if (pct > Number(localStorage.getItem("sh_learn_" + s.id) || 0)) localStorage.setItem("sh_learn_" + s.id, String(pct));
  }, [done]); // eslint-disable-line react-hooks/exhaustive-deps
  if (done) return (
    <div className="py-8 text-center"><div className="font-display text-5xl font-bold">{Math.round((score / qs.length) * 100)}%</div><p className="mt-1 text-sm text-muted-foreground">{score}/{qs.length} correct {score === qs.length ? "— perfect! 🎉" : ""}</p>
      <button onClick={() => { setQs(make()); setI(0); setPick(null); setScore(0); }} className="mt-4 inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"><RotateCcw size={13} /> Try again</button></div>
  );
  const q = qs[i];
  const choose = (k: number) => { if (pick !== null) return; setPick(k); if (k === q.c) setScore((n) => n + 1); setTimeout(() => { setPick(null); setI((x) => x + 1); }, 900); };
  return (
    <div className="mx-auto max-w-xl">
      <div className="h-1.5 overflow-hidden rounded-full bg-background"><motion.div className="h-full bg-primary" animate={{ width: `${(i / qs.length) * 100}%` }} /></div>
      <AnimatePresence mode="wait">
        <motion.div key={i} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }}>
          <p className="mt-5 font-display text-lg font-semibold">{q.q}</p>
          <div className="mt-4 grid gap-2">{q.a.map((a, k) => (
            <button key={k} onClick={() => choose(k)} className={"rounded-xl border p-3 text-left text-sm transition " + (pick === null ? "border-border hover:border-primary hover:bg-primary/10" : k === q.c ? "border-primary bg-primary/20" : k === pick ? "border-destructive bg-destructive/15" : "border-border opacity-50")}>{a}</button>
          ))}</div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export function MatchGame({ cards }: { cards: [string, string][] }) {
  const [round, setRound] = useState(0);
  const pairs = useMemo(() => shuffle(cards).slice(0, 5), [cards, round]);
  const terms = useMemo(() => shuffle(pairs.map((p) => p[0])), [pairs]);
  const defs = useMemo(() => shuffle(pairs.map((p) => p[1])), [pairs]);
  const [sel, setSel] = useState<string | null>(null), [done, setDone] = useState<string[]>([]), [wrong, setWrong] = useState<string | null>(null);
  const pickDef = (d: string) => {
    if (!sel) return;
    if (pairs.find((p) => p[0] === sel)?.[1] === d) { setDone((x) => [...x, sel]); setSel(null); }
    else { setWrong(d); setTimeout(() => setWrong(null), 500); }
  };
  if (done.length === pairs.length) return <div className="py-8 text-center"><div className="font-display text-3xl font-bold">All matched! 🎉</div><button onClick={() => { setRound((r) => r + 1); setDone([]); }} className="mt-4 inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"><RotateCcw size={13} /> New round</button></div>;
  return (
    <div className="grid gap-3 md:grid-cols-2">
      <div className="space-y-2">{terms.map((t) => <button key={t} disabled={done.includes(t)} onClick={() => setSel(t)} className={"w-full rounded-xl border p-3 text-left text-sm font-semibold transition disabled:opacity-30 " + (sel === t ? "border-primary bg-primary/20" : "border-border hover:bg-secondary")}>{t}</button>)}</div>
      <div className="space-y-2">{defs.map((d) => { const matched = done.some((t) => pairs.find((p) => p[0] === t)?.[1] === d); return <motion.button key={d} animate={wrong === d ? { x: [0, -6, 6, 0] } : {}} disabled={matched} onClick={() => pickDef(d)} className={"w-full rounded-xl border p-3 text-left text-sm transition disabled:opacity-30 " + (wrong === d ? "border-destructive" : "border-border hover:bg-secondary")}>{d}</motion.button>; })}</div>
      <p className="text-xs text-muted-foreground md:col-span-2">Pick a term on the left, then its meaning on the right.</p>
    </div>
  );
}

export function MathDrill() {
  const gen = () => { const ops = ["+", "−", "×", "÷"]; const op = ops[Math.floor(Math.random() * 4)]; let a = 2 + Math.floor(Math.random() * 12), b = 2 + Math.floor(Math.random() * 12); if (op === "÷") a = a * b; const ans = op === "+" ? a + b : op === "−" ? a - b : op === "×" ? a * b : a / b; return { t: `${a} ${op} ${b}`, ans }; };
  const [p, setP] = useState(gen), [val, setVal] = useState(""), [score, setScore] = useState(0), [time, setTime] = useState(60), [running, setRunning] = useState(false);
  const best = Number(localStorage.getItem("sh_drill_best") || 0);
  useEffect(() => { if (!running) return; if (time <= 0) { setRunning(false); if (score > best) localStorage.setItem("sh_drill_best", String(score)); return; } const t = setTimeout(() => setTime((x) => x - 1), 1000); return () => clearTimeout(t); }, [running, time]); // eslint-disable-line react-hooks/exhaustive-deps
  const check = (v: string) => { setVal(v); if (Number(v) === p.ans && v !== "") { setScore((n) => n + 1); setP(gen()); setVal(""); } };
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-6 text-center">
      <h2 className="font-display text-2xl font-bold">Math speed drill</h2>
      <p className="text-xs text-muted-foreground">Solve as many as you can in 60 seconds · Best: {Math.max(best, running ? 0 : score)}</p>
      {!running ? <button onClick={() => { setScore(0); setTime(60); setP(gen()); setVal(""); setRunning(true); }} className="mt-6 rounded-xl bg-primary px-6 py-3 font-semibold text-primary-foreground">{time <= 0 ? `Score ${score} — play again` : "Start"}</button> : (
        <>
          <div className="mt-4 flex justify-between text-sm"><span>⏱ {time}s</span><span>✓ {score}</span></div>
          <motion.div key={p.t} initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="my-6 font-display text-5xl font-bold">{p.t}</motion.div>
          <input autoFocus inputMode="numeric" value={val} onChange={(e) => check(e.target.value.replace(/[^0-9-]/g, ""))} className="w-full rounded-xl border border-border bg-background p-3 text-center text-2xl outline-none focus:border-primary" />
        </>
      )}
    </div>
  );
}

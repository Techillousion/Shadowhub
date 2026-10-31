import { useState } from "react";
import { BookOpen, FlaskConical, Calculator, Globe2, Check, X, RotateCcw } from "lucide-react";

type Q = { q: string; a: string[]; c: number };
const SUBJECTS: { id: string; name: string; icon: any; cards: [string, string][]; quiz: Q[] }[] = [
  { id: "bio", name: "Biology", icon: FlaskConical,
    cards: [["Photosynthesis", "Plants turn light, CO₂ and water into glucose and oxygen."], ["Mitosis", "Cell division making two identical daughter cells."], ["Mutation", "A change in DNA sequence — can be harmful, neutral or helpful."], ["Natural selection", "Traits that help survival get passed on more often."], ["Chlorophyll", "Green pigment that absorbs light energy."]],
    quiz: [{ q: "What gas do plants release in photosynthesis?", a: ["CO₂", "Oxygen", "Nitrogen", "Helium"], c: 1 }, { q: "Where is DNA mostly stored?", a: ["Nucleus", "Cell wall", "Ribosome", "Vacuole"], c: 0 }, { q: "Mitosis produces…", a: ["4 different cells", "2 identical cells", "1 cell", "Gametes"], c: 1 }] },
  { id: "math", name: "Math", icon: Calculator,
    cards: [["Pythagorean theorem", "a² + b² = c² for right triangles."], ["Slope", "Rise over run: (y₂−y₁)/(x₂−x₁)."], ["Area of a circle", "πr²"], ["Prime number", "Only divisible by 1 and itself."], ["Order of operations", "Parentheses, Exponents, ×÷, +−"]],
    quiz: [{ q: "√144 = ?", a: ["11", "12", "14", "16"], c: 1 }, { q: "3 + 4 × 2 = ?", a: ["14", "11", "10", "9"], c: 1 }, { q: "Which is prime?", a: ["21", "27", "29", "33"], c: 2 }] },
  { id: "geo", name: "Geography", icon: Globe2,
    cards: [["Equator", "Imaginary line at 0° latitude."], ["Continent count", "7: Africa, Antarctica, Asia, Australia, Europe, N. & S. America."], ["Longest river", "The Nile (≈6,650 km)."], ["Tectonic plates", "Giant slabs of crust that move and cause quakes."], ["Climate vs weather", "Climate = long-term average; weather = day-to-day."]],
    quiz: [{ q: "Largest ocean?", a: ["Atlantic", "Indian", "Pacific", "Arctic"], c: 2 }, { q: "Capital of Japan?", a: ["Kyoto", "Osaka", "Tokyo", "Seoul"], c: 2 }, { q: "Sahara is in…", a: ["Asia", "Africa", "Australia", "S. America"], c: 1 }] },
  { id: "hist", name: "History", icon: BookOpen,
    cards: [["1776", "US Declaration of Independence signed."], ["Renaissance", "14th–17th c. European rebirth of art and science."], ["Industrial Revolution", "Shift to machine manufacturing, ~1760–1840."], ["Magna Carta", "1215 charter limiting the English king's power."], ["Moon landing", "Apollo 11, July 20, 1969."]],
    quiz: [{ q: "Who was the first US president?", a: ["Lincoln", "Washington", "Jefferson", "Adams"], c: 1 }, { q: "WWII ended in…", a: ["1918", "1939", "1945", "1950"], c: 2 }, { q: "The pyramids of Giza are in…", a: ["Mexico", "Peru", "Egypt", "Iraq"], c: 2 }] },
];

export function Learn({ onOpenSim, onAskTutor }: { onOpenSim: (id: string) => void; onAskTutor: () => void }) {
  const [sid, setSid] = useState("bio");
  const s = SUBJECTS.find((x) => x.id === sid)!;
  const [card, setCard] = useState(0), [flip, setFlip] = useState(false);
  const [qi, setQi] = useState(0), [pick, setPick] = useState<number | null>(null), [score, setScore] = useState(0);
  const pickSubject = (id: string) => { setSid(id); setCard(0); setFlip(false); setQi(0); setPick(null); setScore(0); };
  const done = qi >= s.quiz.length;
  return (
    <div className="space-y-5 fadeup">
      <section className="rounded-3xl border border-primary/20 bg-gradient-to-br from-accent/20 via-card to-primary/10 p-6">
        <h2 className="font-display text-2xl font-bold">Learning center</h2>
        <p className="mt-1 text-sm text-muted-foreground">Flashcards, quick quizzes, science simulations and an AI tutor.</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={() => onOpenSim("plant-lab")} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">🌱 Plant Growth Lab</button>
          <button onClick={() => onOpenSim("evolution-lab")} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">🧬 Evolution & Mutation Lab</button>
          <button onClick={onAskTutor} className="rounded-xl border border-border bg-card px-4 py-2 text-sm">Ask the AI tutor</button>
        </div>
      </section>
      <div className="flex flex-wrap gap-2">
        {SUBJECTS.map(({ id, name, icon: I }) => <button key={id} onClick={() => pickSubject(id)} className={"flex items-center gap-2 rounded-xl border px-4 py-2 text-sm transition " + (sid === id ? "border-primary bg-primary/15" : "border-border bg-card hover:bg-secondary")}><I size={15} />{name}</button>)}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="font-display font-semibold">Flashcards <span className="text-xs text-muted-foreground">{card + 1}/{s.cards.length}</span></h3>
          <button onClick={() => setFlip(!flip)} className="mt-4 grid min-h-[180px] w-full place-items-center rounded-2xl border border-primary/30 bg-background p-6 text-center transition hover:border-primary">
            <div><div className="font-mono text-[10px] uppercase tracking-widest text-primary">{flip ? "Answer" : "Term — tap to flip"}</div><div className={"mt-2 " + (flip ? "text-base" : "font-display text-2xl font-bold")}>{s.cards[card][flip ? 1 : 0]}</div></div>
          </button>
          <div className="mt-3 flex justify-between">
            <button onClick={() => { setCard((card - 1 + s.cards.length) % s.cards.length); setFlip(false); }} className="rounded-lg border border-border px-3 py-1.5 text-xs">← Prev</button>
            <button onClick={() => { setCard((card + 1) % s.cards.length); setFlip(false); }} className="rounded-lg border border-border px-3 py-1.5 text-xs">Next →</button>
          </div>
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="font-display font-semibold">Quick quiz</h3>
          {done ? (
            <div className="mt-6 text-center"><div className="font-display text-4xl font-bold">{score}/{s.quiz.length}</div><p className="mt-1 text-sm text-muted-foreground">{score === s.quiz.length ? "Perfect!" : "Keep practicing!"}</p>
              <button onClick={() => { setQi(0); setPick(null); setScore(0); }} className="mt-4 inline-flex items-center gap-1 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"><RotateCcw size={13} /> Retry</button></div>
          ) : (
            <div className="mt-4">
              <p className="text-sm font-medium">{s.quiz[qi].q}</p>
              <div className="mt-3 grid gap-2">
                {s.quiz[qi].a.map((a, i) => {
                  const st = pick == null ? "border-border hover:bg-secondary" : i === s.quiz[qi].c ? "border-emerald-400 bg-emerald-400/10" : i === pick ? "border-destructive bg-destructive/10" : "border-border opacity-60";
                  return <button key={a} disabled={pick != null} onClick={() => { setPick(i); if (i === s.quiz[qi].c) setScore(score + 1); }} className={"flex items-center justify-between rounded-xl border px-3 py-2.5 text-left text-sm " + st}>{a}{pick != null && i === s.quiz[qi].c && <Check size={14} />}{pick === i && i !== s.quiz[qi].c && <X size={14} />}</button>;
                })}
              </div>
              {pick != null && <button onClick={() => { setQi(qi + 1); setPick(null); }} className="mt-3 rounded-lg bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground">Next</button>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

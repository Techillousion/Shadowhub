import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft, Bot, BookOpen, Layers, ListChecks, Shuffle, Zap } from "lucide-react";
import { SUBJECTS, Subject } from "./learn/data";
import { Flashcards, Quiz, MatchGame, MathDrill } from "./learn/Modes";

const best = (id: string) => Number(localStorage.getItem("sh_learn_" + id) || 0);

export function Learn({ onOpenSim, onAskTutor }: { onOpenSim: (id: string) => void; onAskTutor: () => void }) {
  const [sid, setSid] = useState<string | null>(null);
  const [drill, setDrill] = useState(false);
  const [q, setQ] = useState("");
  const groups = useMemo(() => Array.from(new Set(SUBJECTS.map((s) => s.group))), []);
  const subject = SUBJECTS.find((s) => s.id === sid);
  const totalCards = SUBJECTS.reduce((n, s) => n + s.cards.length, 0), totalQs = SUBJECTS.reduce((n, s) => n + s.quiz.length, 0);
  const mastered = SUBJECTS.filter((s) => best(s.id) >= 80).length;

  if (drill) return <div className="space-y-4 fadeup"><Back onClick={() => setDrill(false)} /><MathDrill /></div>;
  if (subject) return <SubjectView s={subject} onBack={() => setSid(null)} onAskTutor={onAskTutor} />;

  return (
    <div className="space-y-6 fadeup">
      <section className="relative overflow-hidden rounded-3xl border border-primary/20 bg-gradient-to-br from-accent/20 via-card to-primary/10 p-6">
        <h2 className="font-display text-3xl font-bold glow-text">Learning center</h2>
        <p className="mt-1 text-sm text-muted-foreground">{SUBJECTS.length} subjects · {totalCards} flashcards · {totalQs} quiz questions · {mastered} mastered</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <button onClick={() => onOpenSim("plant-lab")} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">🌱 Plant Growth Lab</button>
          <button onClick={() => onOpenSim("evolution-lab")} className="rounded-xl bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">🧬 Evolution Lab</button>
          <button onClick={() => setDrill(true)} className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2 text-sm"><Zap size={14} /> Math speed drill</button>
          <button onClick={onAskTutor} className="flex items-center gap-1.5 rounded-xl border border-border bg-card px-4 py-2 text-sm"><Bot size={14} /> Ask Shade AI</button>
        </div>
      </section>
      <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search subjects…" className="w-full rounded-xl border border-border bg-card p-3 text-sm outline-none" />
      {groups.map((g) => {
        const list = SUBJECTS.filter((s) => s.group === g && s.name.toLowerCase().includes(q.toLowerCase()));
        if (!list.length) return null;
        return (
          <div key={g}>
            <h3 className="mb-3 font-display text-lg font-semibold">{g}</h3>
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {list.map((s, i) => (
                <motion.button key={s.id} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} whileHover={{ y: -4 }} onClick={() => setSid(s.id)} className="rounded-2xl border border-border bg-card p-4 text-left hover:border-primary/50">
                  <div className="text-3xl">{s.emoji}</div>
                  <b className="mt-2 block font-display">{s.name}</b>
                  <div className="text-xs text-muted-foreground">{s.cards.length} cards · {s.quiz.length} questions</div>
                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-background"><div className="h-full rounded-full bg-primary" style={{ width: `${best(s.id)}%` }} /></div>
                  <div className="mt-1 text-[10px] text-muted-foreground">Best quiz: {best(s.id)}%</div>
                </motion.button>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

const Back = ({ onClick }: { onClick: () => void }) => <button onClick={onClick} className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"><ArrowLeft size={14} /> All subjects</button>;

function SubjectView({ s, onBack, onAskTutor }: { s: Subject; onBack: () => void; onAskTutor: () => void }) {
  const [mode, setMode] = useState<"study" | "cards" | "quiz" | "match">("study");
  const MODES = [["study", "Study guide", BookOpen], ["cards", "Flashcards", Layers], ["quiz", "Quiz", ListChecks], ["match", "Match", Shuffle]] as const;
  return (
    <div className="space-y-4 fadeup">
      <Back onClick={onBack} />
      <div className="flex items-center gap-3"><span className="text-4xl">{s.emoji}</span><div><h2 className="font-display text-2xl font-bold">{s.name}</h2><p className="text-xs text-muted-foreground">{s.group}</p></div>
        <button onClick={onAskTutor} className="ml-auto flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-2 text-xs"><Bot size={14} /> Ask Shade AI</button></div>
      <div className="flex gap-1 rounded-xl border border-border bg-card p-1">
        {MODES.map(([id, label, I]) => (
          <button key={id} onClick={() => setMode(id)} className="relative flex flex-1 items-center justify-center gap-1.5 rounded-lg py-2 text-sm">
            {mode === id && <motion.span layoutId="lmode" className="absolute inset-0 rounded-lg bg-primary/20" />}<I size={15} className="relative" /><span className="relative hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>
      <div className="rounded-2xl border border-border bg-card p-5">
        {mode === "study" && <div className="grid gap-2 md:grid-cols-2">{s.cards.map(([t, d]) => <div key={t} className="rounded-xl bg-secondary/50 p-3"><b className="text-sm text-primary">{t}</b><p className="text-sm text-foreground/85">{d}</p></div>)}</div>}
        {mode === "cards" && <Flashcards key={s.id} cards={s.cards} />}
        {mode === "quiz" && <Quiz key={s.id} s={s} />}
        {mode === "match" && <MatchGame key={s.id} cards={s.cards} />}
      </div>
    </div>
  );
}

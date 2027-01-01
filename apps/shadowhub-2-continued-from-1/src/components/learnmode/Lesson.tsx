import { useState } from "react";
import { courseLesson, CourseLessonOutputType } from "zitejs/api";
import { ArrowLeft, Check, X } from "lucide-react";

export function Lesson({ grade, course, onBack }: { grade: number; course: string; onBack: () => void }) {
  const [unit, setUnit] = useState(0);
  const [data, setData] = useState<CourseLessonOutputType | null>(null);
  const [loading, setLoading] = useState(false), [err, setErr] = useState("");
  const [tab, setTab] = useState<"read" | "notes" | "test">("read");
  const done = JSON.parse(localStorage.getItem(`lm-done-${grade}-${course}`) || "[]") as number[];

  const open = async (u: number) => {
    setUnit(u); setData(null); setErr(""); setTab("read"); setLoading(true);
    try { setData(await courseLesson({ grade, course, unit: u })); } catch (e: any) { setErr(e?.userFacingMessage || "Could not load this lesson. Try again."); }
    finally { setLoading(false); }
  };

  return (
    <div className="lm-fade">
      <button onClick={unit ? () => setUnit(0) : onBack} className="mb-6 flex items-center gap-2 text-sm text-stone-500 hover:text-stone-900"><ArrowLeft size={16} /> {unit ? course : "All courses"}</button>
      {!unit ? (
        <>
          <p className="text-xs uppercase tracking-[.2em] text-stone-500">Grade {grade}</p>
          <h1 className="mt-1 font-serif text-4xl text-stone-900">{course}</h1>
          <p className="mt-2 text-stone-600">Ten units. Read each one, review the notes, then take the short test.</p>
          <ol className="mt-8 divide-y divide-stone-200 border-y border-stone-200">
            {Array.from({ length: 10 }, (_, i) => i + 1).map((u) => (
              <li key={u}><button onClick={() => open(u)} className="flex w-full items-center gap-4 py-4 text-left hover:bg-white/60">
                <span className="w-16 font-mono text-sm text-stone-400">Unit {u}</span>
                <span className="flex-1 text-stone-800">Lesson {u}</span>
                {done.includes(u) && <Check size={16} className="text-emerald-600" />}
              </button></li>
            ))}
          </ol>
        </>
      ) : loading ? <Writing /> : err ? <p className="text-red-700">{err} <button className="underline" onClick={() => open(unit)}>Retry</button></p> : data && (
        <>
          <p className="text-xs uppercase tracking-[.2em] text-stone-500">{course} · Unit {unit}</p>
          <h1 className="mt-1 font-serif text-4xl text-stone-900">{data.title}</h1>
          <div className="mt-6 flex gap-6 border-b border-stone-200 text-sm">
            {(["read", "notes", "test"] as const).map((t) => <button key={t} onClick={() => setTab(t)} className={"-mb-px border-b-2 pb-2 capitalize " + (tab === t ? "border-stone-900 text-stone-900" : "border-transparent text-stone-500")}>{t === "read" ? "Lesson" : t}</button>)}
          </div>
          {tab === "read" && <article className="mt-6 space-y-6 leading-relaxed text-stone-700"><p className="text-lg">{data.intro}</p>{data.sections.map((s, i) => <section key={i}><h2 className="font-serif text-2xl text-stone-900">{s.heading}</h2>{s.body.split("\n").filter(Boolean).map((p, j) => <p key={j} className="mt-2">{p}</p>)}</section>)}</article>}
          {tab === "notes" && <ul className="mt-6 space-y-3">{data.notes.map((n, i) => <li key={i} className="border-l-2 border-amber-400 bg-amber-50/70 px-4 py-2 text-stone-800">{n}</li>)}</ul>}
          {tab === "test" && <Test test={data.test} onPass={() => localStorage.setItem(`lm-done-${grade}-${course}`, JSON.stringify([...new Set([...done, unit])]))} />}
        </>
      )}
    </div>
  );
}

function Writing() {
  return <div className="space-y-3 py-6"><p className="text-sm text-stone-500">Preparing your lesson...</p>{[90, 75, 95, 60].map((w, i) => <div key={i} className="h-3 animate-pulse bg-stone-200" style={{ width: w + "%" }} />)}</div>;
}

function Test({ test, onPass }: { test: CourseLessonOutputType["test"]; onPass: () => void }) {
  const [picks, setPicks] = useState<Record<number, number>>({});
  const [checked, setChecked] = useState(false);
  const score = test.filter((q, i) => picks[i] === q.answer).length;
  return (
    <div className="mt-6 space-y-6">
      {test.map((q, i) => (
        <div key={i}><p className="font-medium text-stone-900">{i + 1}. {q.q}</p>
          <div className="mt-2 grid gap-2">{q.choices.map((c, j) => {
            const right = checked && j === q.answer, wrong = checked && picks[i] === j && j !== q.answer;
            return <button key={j} disabled={checked} onClick={() => setPicks({ ...picks, [i]: j })} className={"flex items-center justify-between border px-3 py-2 text-left text-sm " + (right ? "border-emerald-500 bg-emerald-50" : wrong ? "border-red-400 bg-red-50" : picks[i] === j ? "border-stone-900 bg-white" : "border-stone-200 bg-white/60")}>{c}{right && <Check size={14} />}{wrong && <X size={14} />}</button>;
          })}</div>
        </div>
      ))}
      {checked ? <p className="font-serif text-xl">Score: {score} / {test.length} {score >= 4 ? "— unit complete." : "— review the lesson and try again."} <button className="ml-2 text-sm underline" onClick={() => { setPicks({}); setChecked(false); }}>Retake</button></p>
        : <button disabled={Object.keys(picks).length < test.length} onClick={() => { setChecked(true); if (score >= 4) onPass(); }} className="bg-stone-900 px-5 py-2 text-sm text-white disabled:opacity-40">Check answers</button>}
    </div>
  );
}

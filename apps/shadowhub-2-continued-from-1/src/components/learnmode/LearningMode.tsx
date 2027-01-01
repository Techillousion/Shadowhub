import { useState } from "react";
import { COURSES } from "./courses";
import { Lesson } from "./Lesson";
import { Projects } from "./Projects";

export function LearningMode({ onExit }: { onExit: () => void }) {
  const [grade, setGrade] = useState(() => Number(localStorage.getItem("lm-grade")) || 6);
  const [view, setView] = useState<"courses" | "projects">("courses");
  const [course, setCourse] = useState<string | null>(null);
  const pickGrade = (g: number) => { setGrade(g); localStorage.setItem("lm-grade", String(g)); setCourse(null); };

  return (
    <div className="lm-root fixed inset-0 z-[90] overflow-y-auto text-stone-800">
      <header className="sticky top-0 z-10 border-b border-stone-200 bg-[#fbf8f2]/90 backdrop-blur">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-x-6 gap-y-2 px-5 py-3 text-sm">
          <b className="font-serif text-lg text-stone-900">Study</b>
          <button onClick={() => { setView("courses"); setCourse(null); }} className={view === "courses" ? "text-stone-900 underline underline-offset-4" : "text-stone-500"}>Courses</button>
          <button onClick={() => setView("projects")} className={view === "projects" ? "text-stone-900 underline underline-offset-4" : "text-stone-500"}>Projects</button>
          <select value={grade} onChange={(e) => pickGrade(Number(e.target.value))} className="border border-stone-300 bg-white px-2 py-1">
            {Array.from({ length: 12 }, (_, i) => i + 1).map((g) => <option key={g} value={g}>Grade {g}</option>)}
          </select>
          <button onClick={onExit} className="ml-auto text-stone-500 hover:text-stone-900">Press Tab to leave</button>
        </div>
      </header>
      <main className="mx-auto max-w-3xl px-5 py-10">
        {view === "projects" ? <Projects /> : course ? <Lesson key={course + grade} grade={grade} course={course} onBack={() => setCourse(null)} /> : (
          <div className="lm-fade">
            <p className="text-xs uppercase tracking-[.2em] text-stone-500">Grade {grade}</p>
            <h1 className="mt-1 font-serif text-4xl text-stone-900">Your courses</h1>
            <ul className="mt-8 grid gap-px bg-stone-200 sm:grid-cols-2">
              {COURSES[grade].map((c, i) => (
                <li key={c}><button onClick={() => setCourse(c)} className="flex h-full w-full items-baseline gap-3 bg-[#fbf8f2] px-4 py-4 text-left hover:bg-white">
                  <span className="font-mono text-xs text-stone-400">{String(i + 1).padStart(2, "0")}</span><span className="text-stone-800">{c}</span>
                </button></li>
              ))}
            </ul>
          </div>
        )}
      </main>
    </div>
  );
}

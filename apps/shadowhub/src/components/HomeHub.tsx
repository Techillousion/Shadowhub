import { AvatarView } from "./AvatarView";
import { motion } from "framer-motion";
import { MessageSquare, MessagesSquare, Archive, Wrench, Sparkles, Gamepad2, Flame, Target, Trophy } from "lucide-react";

const LAUNCH = [
  { id: "ai", label: "Shade AI", desc: "Ask anything, get help with code & homework", Icon: MessageSquare },
  { id: "chatroom", label: "Chat", desc: "Global chat and private rooms with codes", Icon: MessagesSquare },
  { id: "stash", label: "Stash", desc: "Share files, code and links", Icon: Archive },
  { id: "tools", label: "Tools", desc: "Calculators, timers and utilities", Icon: Wrench },
  { id: "learn", label: "Learn", desc: "Flashcards, quizzes and sims", Icon: Sparkles },
  { id: "games", label: "Games", desc: "Play and share community-made games", Icon: Gamepad2 },
];

const container = { hidden: {}, show: { transition: { staggerChildren: 0.06 } } };
const item = { hidden: { opacity: 0, y: 16 }, show: { opacity: 1, y: 0, transition: { type: "spring" as const, stiffness: 260, damping: 24 } } };

export function HomeHub({ name, avatar, level, levelProg, stats, go }: {
  name: string; avatar: string; level: number; levelProg: number;
  stats: { runs: number; score: number; played: number; tokens: number }; go: (p: string) => void;
}) {
  const hour = new Date().getHours();
  const greet = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening";
  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.section variants={item} className="relative overflow-hidden rounded-3xl border border-primary/20 bg-card p-6 md:p-8">
        <motion.div aria-hidden className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-primary/30 blur-3xl" animate={{ scale: [1, 1.15, 1], opacity: [0.5, 0.8, 0.5] }} transition={{ duration: 8, repeat: Infinity }} />
        <motion.div aria-hidden className="pointer-events-none absolute -bottom-24 left-10 h-60 w-60 rounded-full bg-accent/20 blur-3xl" animate={{ x: [0, 40, 0] }} transition={{ duration: 10, repeat: Infinity }} />
        <div className="relative flex flex-wrap items-center gap-5">
          <motion.button onClick={() => go("profile")} title="Profile & account" whileHover={{ rotate: 8, scale: 1.05 }} whileTap={{ scale: 0.95 }} className="grid h-20 w-20 place-items-center rounded-2xl border border-primary/30 bg-background overflow-hidden text-4xl pulse-glow"><AvatarView value={avatar} /></motion.button>
          <div className="min-w-0 flex-1">
            <div className="font-mono text-xs uppercase tracking-[.3em] text-primary/80">{greet}</div>
            <h2 className="mt-1 font-display text-3xl font-bold glow-text md:text-4xl">{name}</h2>
            <div className="mt-3 flex max-w-sm items-center gap-3 text-xs text-muted-foreground">
              <span>Lv {level}</span>
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-background"><motion.div className="h-full rounded-full bg-primary" initial={{ width: 0 }} animate={{ width: `${levelProg * 100}%` }} transition={{ duration: 1, delay: 0.3 }} /></div>
              <span>Lv {level + 1}</span>
            </div>
          </div>
          <div className="grid grid-cols-4 gap-2 text-center">
            {([["Runs", stats.runs, Flame], ["Score", stats.score, Target], ["Games", stats.played, Trophy], ["Tokens", stats.tokens, Sparkles]] as const).map(([l, v, I]) => (
              <div key={l} className="rounded-xl bg-background/60 px-3 py-2"><I size={13} className="mx-auto text-primary" /><div className="font-display text-lg font-bold">{v.toLocaleString()}</div><div className="text-[10px] text-muted-foreground">{l}</div></div>
            ))}
          </div>
        </div>
      </motion.section>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {LAUNCH.map(({ id, label, desc, Icon }) => (
          <motion.button key={id} variants={item} whileHover={{ y: -4 }} whileTap={{ scale: 0.97 }} onClick={() => go(id)}
            className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 text-left transition-colors hover:border-primary/50">
            <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-primary/15 text-primary transition group-hover:bg-primary group-hover:text-primary-foreground"><Icon size={22} /></div>
            <div className="min-w-0"><b className="font-display">{label}</b><div className="text-xs text-muted-foreground">{desc}</div></div>
          </motion.button>
        ))}
      </div>
    </motion.div>
  );
}

import { motion } from "framer-motion";
import type { LucideIcon } from "lucide-react";

type Props = { progress: any[]; runs: any[]; tokens: number; level: number; icons: Record<"Clock" | "Gamepad2" | "Flame" | "Trophy", LucideIcon> };

const fmtTime = (s: number) => (s >= 3600 ? `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m` : `${Math.floor(s / 60)}m`);

export function ProfileStats({ progress, runs, tokens, level, icons }: Props) {
  const { Clock, Gamepad2, Flame, Trophy } = icons;
  const plays = progress.reduce((n, p) => n + (p.plays || 0), 0);
  const secs = progress.reduce((n, p) => n + (p.secondsPlayed || 0), 0);
  const games = progress.filter((p) => (p.plays || 0) > 0).sort((a, b) => (b.secondsPlayed || 0) - (a.secondsPlayed || 0));
  const fav = games[0];
  const nameOf = (id: string) => runs.find((r) => r.gameId === id)?.gameName || id;
  const badges = [
    { t: "First run", ok: plays >= 1, e: "🎮" }, { t: "10 runs", ok: plays >= 10, e: "🔟" }, { t: "50 runs", ok: plays >= 50, e: "🏅" },
    { t: "1 hour played", ok: secs >= 3600, e: "⏱️" }, { t: "10 hours played", ok: secs >= 36000, e: "🔥" },
    { t: "Explorer (5 games)", ok: games.length >= 5, e: "🧭" }, { t: "Level 5", ok: level >= 5, e: "⭐" }, { t: "Level 10", ok: level >= 10, e: "👑" },
  ];
  const tiles = [[Gamepad2, "Runs", plays], [Clock, "Time played", fmtTime(secs)], [Flame, "Games tried", games.length], [Trophy, "Tokens", tokens.toLocaleString()]] as const;

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {tiles.map(([I, l, v], i) => (
          <motion.div key={l} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }} className="rounded-2xl border border-border bg-card p-4">
            <I size={16} className="text-primary" /><div className="mt-2 font-display text-2xl font-bold">{v}</div><div className="text-xs text-muted-foreground">{l}</div>
          </motion.div>
        ))}
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="font-display font-semibold">Top games</h3>
          {fav && <p className="mt-1 text-xs text-muted-foreground">Favorite: <span className="text-foreground">{nameOf(fav.gameId)}</span></p>}
          {games.length === 0 ? <p className="mt-3 text-sm text-muted-foreground">Play a game to see your stats.</p> : games.slice(0, 8).map((g) => (
            <div key={g.id} className="border-b border-border py-2.5 text-sm last:border-0">
              <div className="flex justify-between"><span>{nameOf(g.gameId)}</span><span className="text-muted-foreground">{g.plays} runs · {fmtTime(g.secondsPlayed || 0)}</span></div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-background"><div className="h-full bg-primary" style={{ width: `${((g.secondsPlayed || 0) / Math.max(1, fav.secondsPlayed || 1)) * 100}%` }} /></div>
            </div>
          ))}
        </div>
        <div className="rounded-2xl border border-border bg-card p-5">
          <h3 className="font-display font-semibold">Badges</h3>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {badges.map((b) => (
              <div key={b.t} className={"rounded-xl border p-3 text-center " + (b.ok ? "border-primary/50 bg-primary/10" : "border-border opacity-40 grayscale")}>
                <div className="text-2xl">{b.e}</div><div className="mt-1 text-[11px] leading-tight">{b.t}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

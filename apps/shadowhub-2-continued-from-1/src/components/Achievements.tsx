import { useMemo } from "react";
import {
  Trophy, Flame, Target, Gamepad2, Sparkles, Crown, Rocket, Star,
  Award, Medal, Zap, Lock,
} from "lucide-react";

type Stats = {
  totalRuns: number;
  totalScore: number;
  played: number;
  tokens: number;
  level: number;
  bestSingle: number;
  wins: number;
};

type Badge = {
  id: string;
  name: string;
  desc: string;
  Icon: any;
  tier: "Bronze" | "Silver" | "Gold" | "Legendary";
  value: (s: Stats) => number;
  target: number;
  unit?: string;
};

const TIER_STYLE: Record<Badge["tier"], { ring: string; glow: string; chip: string }> = {
  Bronze: { ring: "border-amber-700/50", glow: "#c08457", chip: "text-amber-500/90" },
  Silver: { ring: "border-slate-400/50", glow: "#c3cbd6", chip: "text-slate-300" },
  Gold: { ring: "border-amber-300/60", glow: "#ffcb52", chip: "text-amber-300" },
  Legendary: { ring: "border-fuchsia-400/60", glow: "#ff4fd8", chip: "text-fuchsia-300" },
};

const BADGES: Badge[] = [
  { id: "first", name: "First Contact", desc: "Finish your very first run.", Icon: Rocket, tier: "Bronze", value: (s) => s.totalRuns, target: 1, unit: "run" },
  { id: "ten", name: "Getting Warm", desc: "Log 10 runs.", Icon: Flame, tier: "Bronze", value: (s) => s.totalRuns, target: 10, unit: "runs" },
  { id: "explorer", name: "Explorer", desc: "Play 5 different games.", Icon: Gamepad2, tier: "Silver", value: (s) => s.played, target: 5, unit: "games" },
  { id: "collector", name: "Collector", desc: "Play 10 different games.", Icon: Star, tier: "Gold", value: (s) => s.played, target: 10, unit: "games" },
  { id: "marathon", name: "Marathon", desc: "Log 50 runs.", Icon: Medal, tier: "Silver", value: (s) => s.totalRuns, target: 50, unit: "runs" },
  { id: "centurion", name: "Centurion", desc: "Log 100 runs.", Icon: Award, tier: "Gold", value: (s) => s.totalRuns, target: 100, unit: "runs" },
  { id: "scorer", name: "Point Hunter", desc: "Bank 5,000 total points.", Icon: Target, tier: "Bronze", value: (s) => s.totalScore, target: 5000, unit: "pts" },
  { id: "highroller", name: "High Roller", desc: "Bank 25,000 total points.", Icon: Target, tier: "Gold", value: (s) => s.totalScore, target: 25000, unit: "pts" },
  { id: "sharp", name: "Sharpshooter", desc: "Score 1,000+ in a single run.", Icon: Zap, tier: "Silver", value: (s) => s.bestSingle, target: 1000, unit: "pts" },
  { id: "winner", name: "On a Roll", desc: "Win 10 runs.", Icon: Trophy, tier: "Silver", value: (s) => s.wins, target: 10, unit: "wins" },
  { id: "banker", name: "Token Baron", desc: "Hold 1,000 tokens at once.", Icon: Sparkles, tier: "Gold", value: (s) => s.tokens, target: 1000, unit: "tokens" },
  { id: "ascend", name: "Ascendant", desc: "Reach Level 10.", Icon: Crown, tier: "Legendary", value: (s) => s.level, target: 10, unit: "lvl" },
];

export function Achievements({ stats }: { stats: Stats }) {
  const rows = useMemo(
    () =>
      BADGES.map((b) => {
        const v = Math.max(0, b.value(stats));
        return { ...b, current: v, unlocked: v >= b.target, pct: Math.min(100, (v / b.target) * 100) };
      }),
    [stats]
  );
  const unlockedCount = rows.filter((r) => r.unlocked).length;

  return (
    <div className="space-y-6">
      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-gradient-to-br from-primary/15 via-card to-accent/10 p-6">
        <div>
          <div className="font-mono text-[10px] uppercase tracking-[.3em] text-primary/80">Achievements</div>
          <h2 className="mt-1 font-display text-2xl font-bold">
            {unlockedCount} <span className="text-muted-foreground">/ {rows.length} unlocked</span>
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Badges unlock automatically as you play — keep your runs rolling.</p>
        </div>
        <div className="relative grid h-20 w-20 place-items-center">
          <svg viewBox="0 0 36 36" className="h-20 w-20 -rotate-90">
            <circle cx="18" cy="18" r="16" fill="none" className="stroke-border" strokeWidth="3" />
            <circle
              cx="18" cy="18" r="16" fill="none"
              className="stroke-primary transition-all"
              strokeWidth="3" strokeLinecap="round"
              strokeDasharray={`${(unlockedCount / rows.length) * 100.5} 100.5`}
            />
          </svg>
          <span className="absolute font-display text-lg font-bold">{Math.round((unlockedCount / rows.length) * 100)}%</span>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {rows.map((r) => {
          const style = TIER_STYLE[r.tier];
          return (
            <div
              key={r.id}
              className={
                "relative overflow-hidden rounded-2xl border bg-card p-5 transition " +
                (r.unlocked ? style.ring : "border-border opacity-80")
              }
            >
              {r.unlocked && (
                <div
                  className="pointer-events-none absolute -right-8 -top-10 h-28 w-28 rounded-full opacity-30 blur-2xl"
                  style={{ background: style.glow }}
                />
              )}
              <div className="flex items-start justify-between">
                <div
                  className={"grid h-12 w-12 place-items-center rounded-xl border " + (r.unlocked ? style.ring : "border-border")}
                  style={r.unlocked ? { boxShadow: `0 0 24px -8px ${style.glow}` } : undefined}
                >
                  {r.unlocked ? <r.Icon size={22} style={{ color: style.glow }} /> : <Lock size={18} className="text-muted-foreground" />}
                </div>
                <span className={"font-mono text-[10px] uppercase tracking-[.18em] " + style.chip}>{r.tier}</span>
              </div>
              <h3 className="mt-4 font-display font-semibold">{r.name}</h3>
              <p className="mt-1 min-h-[36px] text-sm text-muted-foreground">{r.desc}</p>
              <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-background">
                <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${r.pct}%` }} />
              </div>
              <div className="mt-2 text-right text-[11px] text-muted-foreground">
                {r.unlocked ? (
                  <span className="text-primary">Unlocked ✦</span>
                ) : (
                  <>
                    {Math.min(r.current, r.target).toLocaleString()} / {r.target.toLocaleString()} {r.unit}
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

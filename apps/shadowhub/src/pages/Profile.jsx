import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Sparkles } from 'lucide-react';
import useProfile from '@/hooks/useProfile';
import useGameProgress from '@/hooks/useGameProgress';
import { levelFromXp, totalXp } from '@/lib/leveling';
import CharacterCard from '@/components/profile/CharacterCard';
import StatBoard from '@/components/profile/StatBoard';
import DailyQuests from '@/components/profile/DailyQuests';

export default function Profile() {
  const { user, stats, tokens, busy, raiseStat, saveIdentity } = useProfile();
  const { map } = useGameProgress();
  const xp = totalXp(Object.values(map));
  const level = levelFromXp(xp);

  return (
    <div className="relative min-h-screen">
      <div className="grid-veil pointer-events-none fixed inset-0 -z-10 opacity-30" />

      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#05040c]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-[980px] items-center gap-3 px-4">
          <Link
            to="/"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 text-white/60 transition hover:bg-white/10 hover:text-white"
            aria-label="Back to launcher"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <div className="mono text-[9px] uppercase tracking-[0.3em] text-white/30">Identity</div>
            <div className="font-display text-[15px] font-semibold text-white">Character</div>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[980px] px-4 pb-24 pt-6 sm:px-5">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-arcade-violet" />
            <span className="mono text-[10px] uppercase tracking-[0.28em] text-white/35">Your shade</span>
          </div>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-[34px]">
            Build your character
          </h1>
          <p className="mt-2 max-w-[540px] text-[14px] leading-relaxed text-white/45">
            Your name, your glyph, and where your tokens go. Exclusive games and the growing gardens read these stats.
          </p>
        </motion.div>

        <div className="mt-6 grid gap-4 lg:grid-cols-[1.05fr_0.95fr]">
          <CharacterCard user={user} level={level} xp={xp} tokens={tokens} busy={busy} onSave={saveIdentity} />
          <StatBoard stats={stats} tokens={tokens} busy={busy} onRaise={raiseStat} />
        </div>

        <div className="mt-4">
          <DailyQuests />
        </div>
      </main>
    </div>
  );
}
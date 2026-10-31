import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, Gamepad2, Trophy, Sparkles, Compass, Flame, TrendingUp } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import { GAMES, CATEGORIES } from '@/games/registry';
import { levelFromXp, formatNumber, totalXp } from '@/lib/leveling';
import { equippedAccent } from '@/lib/economy';
import useGameProgress from '@/hooks/useGameProgress';
import BootScreen from '@/components/launcher/BootScreen';
import AmbientBackdrop from '@/components/launcher/AmbientBackdrop';
import Reveal from '@/components/launcher/Reveal';
import TopBar from '@/components/launcher/TopBar';
import GameCard from '@/components/launcher/GameCard';
import HeroPanel from '@/components/launcher/HeroPanel';
import CareerPanel from '@/components/launcher/CareerPanel';
import SideDock from '@/components/launcher/SideDock';
import Utilities from '@/components/launcher/Utilities';
import DailyQuests from '@/components/profile/DailyQuests';
import AgentChat from '@/components/agents/AgentChat';
import { openStudio } from '@/lib/studio';

export default function Launcher() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const [booting, setBooting] = useState(() => {
    try {
      return sessionStorage.getItem('nova.boot') !== '1';
    } catch {
      return true;
    }
  });
  const { map: progress, loading } = useGameProgress();
  const unlocked = user?.unlocked_games || [];
  const tokens = user?.tokens || 0;
  const accent = equippedAccent(user);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [sort, setSort] = useState('recent');
  const [dockWidth, setDockWidth] = useState(() => {
    if (typeof window !== 'undefined' && window.innerWidth < 640) return 64;
    try {
      return localStorage.getItem('nova.dock') !== '0' ? 232 : 76;
    } catch {
      return 232;
    }
  });

  const name = useMemo(() => {
    const raw = user?.full_name || user?.email?.split('@')[0] || 'Pilot';
    return raw.split(' ')[0];
  }, [user]);

  const entries = useMemo(
    () => GAMES.map((game) => ({ game, p: progress[game.id] || {} })),
    [progress],
  );

  const featured = useMemo(() => {
    const played = entries.filter((e) => e.p.last_played);
    if (!played.length) return entries[0];
    return played.sort((a, b) => new Date(b.p.last_played) - new Date(a.p.last_played))[0];
  }, [entries]);

  const totalPoints = entries.reduce((sum, e) => sum + (e.p.total_score || 0), 0);
  const totalPlays = entries.reduce((sum, e) => sum + (e.p.plays || 0), 0);
  const gamesPlayed = entries.filter((e) => (e.p.plays || 0) > 0).length;
  const xp = totalXp(Object.values(progress));
  const level = levelFromXp(xp);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = entries.filter((e) => {
      const matchesCat = category === 'All' || e.game.category === category;
      const matchesQuery =
        !q || e.game.name.toLowerCase().includes(q) || e.game.tagline.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
    if (sort === 'recent') {
      list = [...list].sort(
        (a, b) => new Date(b.p.last_played || 0) - new Date(a.p.last_played || 0),
      );
    } else if (sort === 'score') {
      list = [...list].sort((a, b) => (b.p.high_score || 0) - (a.p.high_score || 0));
    } else {
      list = [...list].sort((a, b) => a.game.name.localeCompare(b.game.name));
    }
    return list;
  }, [entries, query, category, sort]);

  const achievements = [
    {
      id: 'first',
      name: 'First contact',
      desc: 'Finish your first run in any game',
      icon: Gamepad2,
      accent: '#8b5cff',
      value: totalPlays,
      target: 1,
      done: totalPlays >= 1,
    },
    {
      id: 'cadet',
      name: 'Ranked up',
      desc: 'Earn your first 500 XP',
      icon: TrendingUp,
      accent: '#b9ff5b',
      value: xp,
      target: 500,
      done: xp >= 500,
    },
    {
      id: 'hunter',
      name: 'Record hunter',
      desc: 'Bank 5,000 total points',
      icon: Trophy,
      accent: '#ffb648',
      value: totalPoints,
      target: 5000,
      done: totalPoints >= 5000,
    },
    {
      id: 'explorer',
      name: 'Cartographer',
      desc: 'Try four different games',
      icon: Compass,
      accent: '#38e8ff',
      value: gamesPlayed,
      target: 4,
      done: gamesPlayed >= 4,
    },
    {
      id: 'devoted',
      name: 'Devoted pilot',
      desc: 'Log 20 total runs',
      icon: Flame,
      accent: '#ff4fd8',
      value: totalPlays,
      target: 20,
      done: totalPlays >= 20,
    },
  ];

  const startBoot = () => {
    setBooting(false);
    try {
      sessionStorage.setItem('nova.boot', '1');
    } catch {
      /* storage unavailable */
    }
  };

  const goRandom = () => {
    const pick = GAMES[Math.floor(Math.random() * GAMES.length)];
    navigate(`/play/${pick.id}`);
  };

  const handleNavigate = (id) => {
    if (id === 'home') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const playGame = (game) => {
    if (game.locked && !unlocked.includes(game.id)) navigate('/store');
    else navigate(`/play/${game.id}`);
  };

  return (
    <div className="relative min-h-screen">
      <AmbientBackdrop />
      <AnimatePresence>{booting && <BootScreen onDone={startBoot} />}</AnimatePresence>

      <SideDock
        onNavigate={handleNavigate}
        onRandom={goRandom}
        onOpenStudio={openStudio}
        onOpenStore={() => navigate('/store')}
        onLogout={() => logout()}
        onWidthChange={setDockWidth}
      />

      <div style={{ marginLeft: dockWidth }} className="relative transition-[margin] duration-300 ease-out">
      <TopBar name={user?.full_name} email={user?.email} xp={xp} tokens={tokens} accent={accent} onLogout={() => logout()} />

      <main className="relative mx-auto w-full max-w-[1240px] px-4 pb-20 pt-6 sm:px-5 sm:pt-8">
        <div id="home" className="scroll-mt-24">
        <HeroPanel
          name={name}
          level={level}
          xp={xp}
          featured={featured.game}
          progress={featured.p}
          gameCount={GAMES.length}
          onPlay={() => playGame(featured.game)}
          onRandom={goRandom}
        />
        </div>

        <Reveal>
        <section id="library" className="mt-12 scroll-mt-24">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-3">
              <span className="mono text-[11px] font-medium text-white/25">01</span>
              <div>
                <div className="mono flex items-center gap-2 text-[10px] uppercase tracking-[0.28em] text-white/30">
                  <Sparkles className="h-3 w-3 text-arcade-violet" /> Library
                </div>
                <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-white sm:text-[28px]">
                  All games
                </h2>
              </div>
            </div>

            <div className="flex w-full items-center gap-2 sm:w-auto">
              <div className="relative flex-1 sm:w-56">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search games"
                  className="h-10 w-full rounded-full border border-white/10 bg-white/[0.04] pl-9 pr-3 text-[13px] text-white placeholder:text-white/30 outline-none transition focus:border-arcade-violet/60 focus:bg-white/[0.06]"
                />
              </div>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sort games"
                className="mono h-10 shrink-0 rounded-full border border-white/10 bg-[#0b0b19] px-3 text-[11px] uppercase tracking-[0.12em] text-white/60 outline-none transition hover:border-white/25 focus:border-arcade-violet/60"
              >
                <option value="recent">Recent</option>
                <option value="score">Top score</option>
                <option value="az">A–Z</option>
              </select>
            </div>
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {CATEGORIES.map((c) => {
              const active = category === c;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => setCategory(c)}
                  className={`relative rounded-full px-4 py-1.5 text-[12.5px] transition ${
                    active ? 'text-[#07070f]' : 'text-white/55 hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="cat-pill"
                      className="absolute inset-0 rounded-full bg-white"
                      transition={{ type: 'spring', stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative font-medium">{c}</span>
                </button>
              );
            })}
            <span className="mono ml-auto text-[10px] uppercase tracking-[0.2em] text-white/25">
              {loading ? 'Syncing saves…' : `${visible.length} shown · ${formatNumber(xp)} XP`}
            </span>
          </div>

          <motion.div layout className="mt-5 grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-3">
            <AnimatePresence>
              {visible.map(({ game, p }, i) => (
                <GameCard
                  key={game.id}
                  game={game}
                  progress={p}
                  index={i}
                  locked={game.locked && !unlocked.includes(game.id)}
                  onPlay={() => playGame(game)}
                />
              ))}
            </AnimatePresence>
          </motion.div>

          {visible.length === 0 && (
            <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-white/10 py-16 text-center">
              <Search className="h-6 w-6 text-white/25" />
              <p className="mt-3 text-sm text-white/50">No games match “{query}”.</p>
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('All');
                }}
                className="mt-4 rounded-full border border-white/15 px-4 py-1.5 text-xs text-white/70 transition hover:bg-white/5"
              >
                Clear filters
              </button>
            </div>
          )}
        </section>
        </Reveal>

        <Reveal delay={0.04}>
        <section id="utilities" className="mt-12 scroll-mt-24">
          <div className="mb-4 flex items-end gap-3">
            <span className="mono text-[11px] font-medium text-white/25">02</span>
            <div className="mono text-[10px] uppercase tracking-[0.28em] text-white/30">Utilities</div>
          </div>
          <Utilities />
        </section>
        </Reveal>

        <Reveal delay={0.04}>
        <section id="quests" className="mt-12 scroll-mt-24">
          <div className="mb-4 flex items-end gap-3">
            <span className="mono text-[11px] font-medium text-white/25">03</span>
            <div className="mono text-[10px] uppercase tracking-[0.28em] text-white/30">Dailies</div>
          </div>
          <DailyQuests />
        </section>
        </Reveal>

        <Reveal delay={0.04}>
        <section id="council" className="mt-12 scroll-mt-24">
          <div className="mb-4 flex items-end gap-3">
            <span className="mono text-[11px] font-medium text-white/25">04</span>
            <div className="mono text-[10px] uppercase tracking-[0.28em] text-white/30">The council</div>
          </div>
          <AgentChat />
        </section>
        </Reveal>

        <Reveal delay={0.04}>
        <section id="career" className="mt-12 scroll-mt-24">
          <div className="mb-4 flex items-end gap-3">
            <span className="mono text-[11px] font-medium text-white/25">05</span>
            <div className="mono text-[10px] uppercase tracking-[0.28em] text-white/30">Progress</div>
          </div>
          <CareerPanel
            stats={{ totalPoints, plays: totalPlays, gamesPlayed, level, gameCount: GAMES.length }}
            achievements={achievements}
            xp={xp}
          />
        </section>
        </Reveal>

        <footer className="mt-14 flex flex-col items-center gap-2 border-t border-white/[0.06] pt-8 text-center">
          <div className="font-display text-[11px] uppercase tracking-[0.4em] text-white/25">Shadowhub</div>
          <p className="mono text-[10px] uppercase tracking-[0.2em] text-white/20">
            Progress saves automatically to your account
          </p>
        </footer>
      </main>
      </div>
    </div>
  );
}
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Coins, Sparkles, Store as StoreIcon, User, Check, Lock, Dices } from 'lucide-react';
import { useAuth } from '@/lib/AuthContext';
import useGameProgress from '@/hooks/useGameProgress';
import useEconomy from '@/hooks/useEconomy';
import { levelFromXp, totalXp, formatNumber, rankForLevel } from '@/lib/leveling';
import { COSMETICS, SPIN_COST, LOCKED_POOL, getCosmetic, equippedAccent } from '@/lib/economy';
import { getGame } from '@/games/registry';
import DailyQuests from '@/components/profile/DailyQuests';

const TABS = [
  { id: 'quests', label: 'Quests', icon: Sparkles },
  { id: 'shop', label: 'Shop', icon: StoreIcon },
  { id: 'spin', label: 'Spin', icon: Dices },
  { id: 'profile', label: 'Profile', icon: User },
];

export default function Store() {
  const { user } = useAuth();
  const { map } = useGameProgress();
  const [tab, setTab] = useState('quests');

  const records = Object.values(map);
  const totalPoints = records.reduce((s, r) => s + (r.total_score || 0), 0);
  const totalPlays = records.reduce((s, r) => s + (r.plays || 0), 0);
  const gamesPlayed = records.filter((r) => (r.plays || 0) > 0).length;
  const xp = totalXp(records);
  const level = levelFromXp(xp);
  const unlocks = (user?.unlocked_games || []).length;
  const stats = { plays: totalPlays, gamesPlayed, points: totalPoints, level, unlocks };
  const eco = useEconomy(stats);

  return (
    <div className="relative min-h-screen">
      <div className="grid-veil pointer-events-none fixed inset-0 -z-10 opacity-40" />
      <header className="sticky top-0 z-30 border-b border-white/[0.07] bg-[#050510]/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-[920px] items-center justify-between gap-4 px-5">
          <Link to="/" className="flex items-center gap-2 text-white/70 transition hover:text-white">
            <ArrowLeft className="h-4 w-4" /> Launcher
          </Link>
          <div className="flex items-center gap-2 rounded-full border border-arcade-amber/40 bg-arcade-amber/10 px-3.5 py-1.5">
            <Coins className="h-4 w-4 text-arcade-amber" />
            <span className="mono text-[13px] font-semibold text-white">{eco.tokens}</span>
            <span className="mono text-[10px] uppercase tracking-[0.16em] text-arcade-amber/80">tokens</span>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[920px] px-4 pb-24 pt-6 sm:px-5">
        <div className="mono text-[10px] uppercase tracking-[0.28em] text-white/30">Meta</div>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">Store & profile</h1>
        <p className="mt-2 max-w-[520px] text-[14px] text-white/50">
          Earn tokens from quests, spend them on cosmetics and shards, and spin to unlock exclusive games. Your loadout
          changes how the exclusive games play.
        </p>

        <div className="mt-6 flex flex-wrap gap-2">
          {TABS.map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 rounded-full px-4 py-2 text-[13px] transition ${
                  active ? 'bg-white text-[#07070f]' : 'border border-white/10 text-white/60 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" /> {t.label}
              </button>
            );
          })}
        </div>

        <div className="mt-6">
          {tab === 'quests' && <DailyQuests />}
          {tab === 'shop' && <ShopPanel eco={eco} />}
          {tab === 'spin' && <SpinPanel eco={eco} />}
          {tab === 'profile' && <ProfilePanel eco={eco} stats={stats} user={user} xp={xp} level={level} />}
        </div>
      </main>
    </div>
  );
}

function ShopPanel({ eco }) {
  const groups = ['accent', 'frame', 'title', 'shard'];
  return (
    <div className="space-y-7">
      {groups.map((type) => (
        <section key={type}>
          <h2 className="mono mb-3 text-[10px] uppercase tracking-[0.24em] text-white/30">{type}s</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {COSMETICS.filter((c) => c.type === type).map((c) => {
              const owned = eco.owned.includes(c.id);
              const equipped = eco.equipped[type] === c.id;
              const affordable = eco.tokens >= c.cost;
              return (
                <div key={c.id} className="flex items-center justify-between rounded-2xl border border-white/[0.09] bg-white/[0.03] p-4">
                  <div className="flex items-center gap-3">
                    <CosmeticSwatch c={c} />
                    <div>
                      <div className="font-display text-[14px] font-semibold text-white">{c.name}</div>
                      <div className="mono mt-0.5 flex items-center gap-1 text-[11px] text-arcade-amber/80">
                        <Coins className="h-3 w-3" /> {c.cost}
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    {owned ? (
                      equipped ? (
                        <span className="mono flex items-center gap-1 text-[11px] text-arcade-lime">
                          <Check className="h-3.5 w-3.5" /> equipped
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => eco.equip(type, c.id)}
                          className="rounded-full border border-white/15 px-3 py-1.5 text-[11px] text-white transition hover:bg-white/5"
                        >
                          Equip
                        </button>
                      )
                    ) : (
                      <button
                        type="button"
                        disabled={!affordable}
                        onClick={() => eco.buyCosmetic(c)}
                        className="rounded-full bg-gradient-to-r from-arcade-violet to-arcade-cyan px-3.5 py-1.5 text-[11px] font-semibold text-[#07070f] transition enabled:hover:scale-[1.03] disabled:opacity-40"
                      >
                        Buy
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}

function CosmeticSwatch({ c }) {
  if (c.type === 'accent')
    return <span className="h-9 w-9 rounded-lg" style={{ background: c.value, boxShadow: `0 0 18px -4px ${c.value}` }} />;
  if (c.type === 'frame')
    return (
      <span
        className="flex h-9 w-9 items-center justify-center rounded-full"
        style={{ border: '3px solid', borderColor: c.value === 'aurora' ? '#b9ff5b' : c.value === 'neon' ? '#38e8ff' : '#888' }}
      >
        <span className="h-2 w-2 rounded-full bg-white/70" />
      </span>
    );
  if (c.type === 'title')
    return <span className="mono rounded-md border border-white/15 bg-white/[0.05] px-2 py-1 text-[11px] text-white">{c.value}</span>;
  return (
    <span className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 bg-white/[0.05]">
      <Dices className="h-4 w-4 text-white/70" />
    </span>
  );
}

function SpinPanel({ eco }) {
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState(null);

  const remaining = LOCKED_POOL.filter((id) => !eco.unlocked.includes(id));

  const spin = async () => {
    if (spinning || eco.tokens < SPIN_COST) return;
    setSpinning(true);
    setResult(null);
    const res = await eco.spin();
    window.setTimeout(() => {
      setResult(res);
      setSpinning(false);
    }, 1100);
  };

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.03] p-8">
        <div className="absolute -top-24 h-48 w-48 rounded-full bg-arcade-amber/20 blur-[80px]" />
        <div className="relative flex flex-col items-center">
          <motion.div
            animate={spinning ? { rotate: 360 } : {}}
            transition={{ duration: 1.1, ease: 'easeOut' }}
            className="relative flex h-40 w-40 items-center justify-center rounded-full border-2 border-dashed border-arcade-amber/40"
          >
            <span className="flex h-24 w-24 items-center justify-center rounded-full bg-gradient-to-br from-arcade-amber to-arcade-pink text-[#07070f] shadow-[0_0_40px_-8px_rgba(255,182,72,0.9)]">
              <Dices className="h-10 w-10" />
            </span>
          </motion.div>
          <div className="mono mt-5 text-[11px] uppercase tracking-[0.22em] text-white/40">
            Cost {SPIN_COST} tokens
          </div>
          <button
            type="button"
            onClick={spin}
            disabled={spinning || eco.tokens < SPIN_COST}
            className="mt-3 rounded-full bg-gradient-to-r from-arcade-amber to-arcade-pink px-7 py-3 font-display text-sm font-semibold text-[#07070f] transition enabled:hover:scale-[1.03] disabled:opacity-40"
          >
            {spinning ? 'Spinning…' : 'Spin to unlock'}
          </button>
          <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-4 text-center"
              >
                {result.ok && result.won && (
                  <div className="text-arcade-lime">
                    Unlocked <span className="font-display font-semibold">{getGame(result.won)?.name}</span>!
                  </div>
                )}
                {result.ok && result.consolation && (
                  <div className="text-arcade-amber">All games unlocked — +{result.consolation} tokens back.</div>
                )}
                {!result.ok && <div className="text-arcade-pink">Not enough tokens.</div>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <section className="rounded-2xl border border-white/[0.09] bg-white/[0.03] p-5">
        <h2 className="mono mb-3 text-[10px] uppercase tracking-[0.24em] text-white/30">Exclusive pool</h2>
        <ul className="space-y-2.5">
          {LOCKED_POOL.map((id) => {
            const g = getGame(id);
            const isUnlocked = eco.unlocked.includes(id);
            return (
              <li key={id} className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                <div className="flex items-center gap-3">
                  <g.icon className="h-5 w-5" style={{ color: g.accent }} />
                  <div>
                    <div className="font-display text-[14px] font-semibold text-white">{g.name}</div>
                    <div className="text-[11px] text-white/40">{g.tagline}</div>
                  </div>
                </div>
                {isUnlocked ? (
                  <span className="mono flex items-center gap-1 text-[11px] text-arcade-lime">
                    <Check className="h-3.5 w-3.5" /> unlocked
                  </span>
                ) : (
                  <span className="mono flex items-center gap-1 text-[11px] text-white/40">
                    <Lock className="h-3.5 w-3.5" /> locked
                  </span>
                )}
              </li>
            );
          })}
        </ul>
        <p className="mono mt-4 text-[10px] uppercase tracking-[0.18em] text-white/30">
          {remaining.length} of {LOCKED_POOL.length} still locked
        </p>
      </section>
    </div>
  );
}

function ProfilePanel({ eco, stats, user, xp, level }) {
  const accent = equippedAccent(user);
  const title = getCosmetic(eco.equipped.title)?.value || 'Pilot';
  const name = (user?.full_name || user?.email || 'Pilot').split(' ')[0];
  return (
    <div className="grid gap-5 lg:grid-cols-[0.8fr_1.2fr]">
      <section className="relative flex flex-col items-center overflow-hidden rounded-2xl border border-white/[0.09] bg-white/[0.03] p-6 text-center">
        <div className="absolute -top-20 h-44 w-44 rounded-full blur-[70px]" style={{ background: accent, opacity: 0.25 }} />
        <div
          className="relative flex h-20 w-20 items-center justify-center rounded-full font-display text-2xl font-bold text-[#07070f]"
          style={{ background: `linear-gradient(135deg, ${accent}, #ffffff66)` }}
        >
          {name.charAt(0).toUpperCase()}
        </div>
        <div className="mt-4 font-display text-lg font-semibold text-white">{name}</div>
        <div className="mono mt-1 text-[11px] uppercase tracking-[0.2em]" style={{ color: accent }}>
          {title} · {rankForLevel(level)}
        </div>
        <div className="mono mt-3 flex flex-wrap items-center justify-center gap-2 text-[11px] text-white/50">
          <span>{formatNumber(xp)} XP</span>
          <span>·</span>
          <span>{stats.plays} runs</span>
          <span>·</span>
          <span>{eco.unlocked.length} unlocked</span>
        </div>
      </section>

      <section className="rounded-2xl border border-white/[0.09] bg-white/[0.03] p-5">
        <h2 className="mono mb-3 text-[10px] uppercase tracking-[0.24em] text-white/30">Equipped loadout</h2>
        <div className="space-y-3">
          {['accent', 'frame', 'title'].map((type) => {
            const id = eco.equipped[type];
            const c = getCosmetic(id);
            return (
              <div key={type} className="flex items-center justify-between rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
                <div className="flex items-center gap-3">
                  <CosmeticSwatch c={c} />
                  <div>
                    <div className="mono text-[10px] uppercase tracking-[0.16em] text-white/40">{type}</div>
                    <div className="font-display text-[14px] font-semibold text-white">{c?.name}</div>
                  </div>
                </div>
                <div className="flex flex-wrap justify-end gap-1.5">
                  {COSMETICS.filter((x) => x.type === type && eco.owned.includes(x.id)).map((x) => (
                    <button
                      key={x.id}
                      type="button"
                      onClick={() => eco.equip(type, x.id)}
                      className={`h-7 w-7 rounded-md border transition ${
                        id === x.id ? 'border-white' : 'border-white/15 hover:border-white/40'
                      }`}
                      style={type === 'accent' ? { background: x.value } : undefined}
                      title={x.name}
                    />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
        <p className="mono mt-4 text-[10px] uppercase tracking-[0.18em] text-white/30">
          Equipped accent & owned shards change how the exclusive games play.
        </p>
      </section>
    </div>
  );
}
import React from 'react';
import { motion } from 'framer-motion';
import { LevelBar } from './CareerPanelParts';
import { formatNumber, levelProgress, nextRank, rankForLevel } from '@/lib/leveling';

export default function CareerPanel({ stats, achievements, xp }) {
  const prog = levelProgress(xp);
  const rank = rankForLevel(stats.level);
  const upcoming = nextRank(stats.level);

  const tiles = [
    { label: 'Total points', value: formatNumber(stats.totalPoints), hint: 'across all games' },
    { label: 'Runs played', value: formatNumber(stats.plays), hint: 'sessions logged' },
    { label: 'Games tried', value: `${stats.gamesPlayed} / ${stats.gameCount || 0}`, hint: 'library explored' },
    { label: 'Level', value: stats.level, hint: `${formatNumber(xp)} XP · ${rank}` },
  ];

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <section className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-white/70">
            Career record
          </h2>
          <span className="mono text-[10px] uppercase tracking-[0.2em] text-white/30">Synced</span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          {tiles.map((t, i) => (
            <motion.div
              key={t.label}
              initial={{ opacity: 0, y: 12 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: i * 0.05 }}
              className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5"
            >
              <div className="mono text-[10px] uppercase tracking-[0.16em] text-white/35">{t.label}</div>
              <div className="mt-1.5 font-display text-2xl font-semibold tracking-tight text-white">{t.value}</div>
              <div className="mt-0.5 text-[11px] text-white/30">{t.hint}</div>
            </motion.div>
          ))}
        </div>

        <div className="mt-4 rounded-xl border border-white/[0.07] bg-gradient-to-r from-arcade-violet/12 to-transparent p-4">
          <div className="flex items-center justify-between text-[11px] text-white/50">
            <span className="mono uppercase tracking-[0.18em]">
              Level {stats.level} · {rank}
            </span>
            <span className="mono">
              {prog.into} / {prog.needed} XP
            </span>
          </div>
          <LevelBar pct={prog.pct} />
          <div className="mono mt-2.5 flex flex-wrap items-center justify-between gap-2 text-[10px] text-white/30">
            <span>{prog.remaining} XP to level {stats.level + 1}</span>
            <span>{upcoming ? `Next rank: ${upcoming.name} at Lv ${upcoming.min}` : 'Top rank reached'}</span>
          </div>
        </div>
      </section>

      <section className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-5 sm:p-6">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-sm font-semibold uppercase tracking-[0.2em] text-white/70">
            Achievements
          </h2>
          <span className="mono text-[10px] uppercase tracking-[0.2em] text-white/30">
            {achievements.filter((a) => a.done).length} / {achievements.length}
          </span>
        </div>

        <ul className="mt-5 space-y-2.5">
          {achievements.map((a, i) => {
            const Icon = a.icon;
            return (
              <motion.li
                key={a.id}
                initial={{ opacity: 0, x: -10 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.35, delay: i * 0.05 }}
                className={`relative overflow-hidden rounded-xl border p-3.5 transition ${
                  a.done
                    ? 'border-white/15 bg-gradient-to-r from-white/[0.07] to-transparent'
                    : 'border-white/[0.06] bg-white/[0.015]'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span
                    className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg"
                    style={{
                      background: a.done ? `${a.accent}26` : 'rgba(255,255,255,0.04)',
                      color: a.done ? a.accent : 'rgba(255,255,255,0.3)',
                    }}
                  >
                    <Icon className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`text-[13px] font-medium ${a.done ? 'text-white' : 'text-white/55'}`}>
                        {a.name}
                      </span>
                      <span className="mono shrink-0 text-[10px] text-white/35">
                        {Math.min(a.value, a.target)}/{a.target}
                      </span>
                    </div>
                    <p className="mt-0.5 text-[11.5px] leading-snug text-white/35">{a.desc}</p>
                    <div className="mt-2 h-[3px] overflow-hidden rounded-full bg-white/[0.07]">
                      <motion.div
                        className="h-full rounded-full"
                        style={{ background: a.accent }}
                        initial={{ width: 0 }}
                        whileInView={{ width: `${Math.min(100, (a.value / a.target) * 100)}%` }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.8, delay: 0.1 }}
                      />
                    </div>
                  </div>
                </div>
              </motion.li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
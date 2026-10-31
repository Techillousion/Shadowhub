import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Lock, LogOut, Zap, Coins } from 'lucide-react';
import { openStudio } from '@/lib/studio';
import CountUp from '@/components/CountUp';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { levelFromXp, levelProgress, rankForLevel } from '@/lib/leveling';

function LogoMark() {
  return (
    <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-arcade-violet to-arcade-cyan shadow-[0_0_26px_-8px_rgba(139,92,255,0.95)]">
      <span className="font-display text-[15px] font-bold text-[#07070f]">S</span>
      <span className="absolute inset-0 rounded-xl ring-1 ring-inset ring-white/30" />
    </span>
  );
}

export default function TopBar({ name, email, xp = 0, tokens = 0, accent = '#8b5cff', onLogout }) {
  const level = levelFromXp(xp);
  const prog = levelProgress(xp);
  const initial = (name || email || 'P').trim().charAt(0).toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-white/[0.07] bg-[#050510]/78 backdrop-blur-xl">
      <div className="mx-auto flex h-16 w-full max-w-[1240px] items-center justify-between gap-4 px-5">
        <Link to="/" className="group flex items-center gap-3">
          <LogoMark />
          <span className="leading-none">
            <span className="block font-display text-[13px] font-semibold tracking-[0.26em] text-white">SHADOW</span>
            <span className="mt-1 block text-[9px] tracking-[0.44em] text-white/35">HUB</span>
          </span>
        </Link>

        <span className="hidden md:block" />

        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] py-1.5 pl-3 pr-3.5 sm:flex">
            <Zap className="h-3.5 w-3.5 text-arcade-lime" />
            <span className="mono text-[11px] text-white/70">
              <CountUp value={xp} /> XP
            </span>
            <span className="h-1 w-10 overflow-hidden rounded-full bg-white/10">
              <motion.span
                className="block h-full rounded-full bg-gradient-to-r from-arcade-violet to-arcade-cyan"
                initial={{ width: 0 }}
                animate={{ width: `${Math.max(2, prog.pct)}%` }}
                transition={{ type: 'spring', stiffness: 90, damping: 18, delay: 0.3 }}
              />
            </span>
          </div>

          <Link
            to="/store"
            className="flex items-center gap-1.5 rounded-full border border-arcade-amber/40 bg-arcade-amber/10 px-3 py-1.5 transition hover:bg-arcade-amber/20"
            title="Store & tokens"
          >
            <Coins className="h-3.5 w-3.5 text-arcade-amber" />
            <span className="mono text-[11px] font-semibold text-white">{tokens}</span>
          </Link>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="group flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] p-1 pr-2 transition hover:border-arcade-violet/50 hover:bg-white/[0.08]"
                aria-label="Account menu"
              >
                <span
                  className="flex h-8 w-8 items-center justify-center rounded-full font-display text-xs font-bold text-[#07070f]"
                  style={{ background: `linear-gradient(135deg, ${accent}, #ffffff66)`, boxShadow: `0 0 0 1.5px ${accent}` }}
                >
                  {initial}
                </span>
                <span className="mono hidden text-[11px] text-white/60 sm:block">LVL {level}</span>
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-64 border-white/10 bg-[#0b0b19] text-white">
              <DropdownMenuLabel className="font-normal">
                <div className="truncate text-sm font-medium text-white">{name || 'Pilot'}</div>
                <div className="truncate text-xs text-white/40">{email}</div>
                <div className="mt-3 flex items-center justify-between text-[11px] text-white/50">
                  <span className="mono">
                    LEVEL {level} · {rankForLevel(level).toUpperCase()}
                  </span>
                  <span className="mono">
                    {prog.into} / {prog.needed} XP
                  </span>
                </div>
                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-arcade-violet to-arcade-cyan"
                    style={{ width: `${prog.pct}%` }}
                  />
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator className="bg-white/10" />
              <DropdownMenuItem
                onSelect={openStudio}
                className="cursor-pointer text-white/70 focus:bg-white/5 focus:text-white"
              >
                <Lock className="mr-2 h-4 w-4" /> Cover screen
                <span className="mono ml-auto text-[10px] text-white/30">P</span>
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={onLogout}
                className="cursor-pointer text-white/70 focus:bg-white/5 focus:text-white"
              >
                <LogOut className="mr-2 h-4 w-4" /> Sign out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </header>
  );
}
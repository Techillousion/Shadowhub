import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Home,
  Library,
  Trophy,
  BookOpen,
  Shuffle,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Wrench,
  Coins,
  Globe,
  PackageOpen,
  UserRound,
  Sparkles,
} from 'lucide-react';

const SECTIONS = [
  { id: 'home', label: 'Home', icon: Home },
  { id: 'library', label: 'Library', icon: Library },
  { id: 'quests', label: 'Dailies', icon: Sparkles },
  { id: 'utilities', label: 'Utilities', icon: Wrench },
  { id: 'career', label: 'Career', icon: Trophy },
];

const PAGES = [
  { to: '/catalog', label: 'Catalog', icon: PackageOpen, accent: '#b9ff5b' },
  { to: '/browser', label: 'Browser', icon: Globe, accent: '#38e8ff' },
  { to: '/profile', label: 'Character', icon: UserRound, accent: '#ff4fd8' },
];

export default function SideDock({ onNavigate, onRandom, onOpenStudio, onOpenStore, onLogout, onWidthChange }) {
  const [expanded, setExpanded] = useState(() => {
    try {
      return localStorage.getItem('nova.dock') !== '0';
    } catch {
      return true;
    }
  });
  const [mobile, setMobile] = useState(false);
  const [active, setActive] = useState('home');

  useEffect(() => {
    const onResize = () => setMobile(window.innerWidth < 640);
    onResize();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const width = mobile ? 64 : expanded ? 232 : 76;
  const showLabels = !mobile && expanded;

  useEffect(() => {
    onWidthChange?.(width);
  }, [width, onWidthChange]);

  useEffect(() => {
    try {
      localStorage.setItem('nova.dock', expanded ? '1' : '0');
    } catch {
      /* storage unavailable */
    }
  }, [expanded]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: '-45% 0px -45% 0px', threshold: [0, 0.25, 0.5, 1] },
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const Row = ({ icon: Icon, label, onClick, to, isActive, accent }) => {
    const inner = (
      <>
        {isActive && (
          <motion.span
            layoutId="dock-active"
            className="absolute left-0 top-1/2 h-6 w-[3px] -translate-y-1/2 rounded-full bg-gradient-to-b from-arcade-violet to-arcade-cyan"
          />
        )}
        <Icon
          className={`h-[18px] w-[18px] shrink-0 ${isActive ? 'text-arcade-violet' : ''}`}
          style={!isActive && accent ? { color: accent } : undefined}
        />
        <AnimatePresence>
          {showLabels && (
            <motion.span
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -6 }}
              className="text-[13px] font-medium"
            >
              {label}
            </motion.span>
          )}
        </AnimatePresence>
      </>
    );

    const cls = `group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
      isActive ? 'bg-white/[0.07] text-white' : 'text-white/55 hover:bg-white/[0.04] hover:text-white'
    }`;

    if (to) {
      return (
        <Link to={to} title={label} className={cls}>
          {inner}
        </Link>
      );
    }
    return (
      <button type="button" onClick={onClick} title={label} className={cls}>
        {inner}
      </button>
    );
  };

  const Label = ({ children }) => (
    <AnimatePresence>
      {showLabels ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="mono px-3 pb-1 text-[9px] uppercase tracking-[0.22em] text-white/25"
        >
          {children}
        </motion.div>
      ) : (
        <motion.div className="mx-auto mb-1 h-px w-6 bg-white/10" />
      )}
    </AnimatePresence>
  );

  return (
    <motion.aside
      initial={false}
      animate={{ width }}
      transition={{ type: 'spring', stiffness: 260, damping: 30 }}
      className="fixed bottom-0 left-0 top-16 z-40 flex flex-col border-r border-white/[0.07] bg-[#07060f]/85 backdrop-blur-xl"
    >
      <div className="flex-1 overflow-y-auto p-3">
        <Label>Navigate</Label>
        <div className="flex flex-col gap-1">
          {SECTIONS.map((s) => (
            <Row
              key={s.id}
              icon={s.icon}
              label={s.label}
              isActive={active === s.id}
              onClick={() => onNavigate?.(s.id)}
            />
          ))}
        </div>

        <div className="my-3 h-px bg-white/[0.06]" />

        <Label>Worlds</Label>
        <div className="flex flex-col gap-1">
          {PAGES.map((p) => (
            <Row key={p.to} icon={p.icon} label={p.label} to={p.to} accent={p.accent} />
          ))}
        </div>

        <div className="my-3 h-px bg-white/[0.06]" />

        <Label>Tools</Label>
        <div className="flex flex-col gap-1">
          <Row icon={Coins} label="Store & tokens" accent="#ffb648" onClick={() => onOpenStore?.()} />
          <Row icon={BookOpen} label="Learning Studio" accent="#b9ff5b" onClick={() => onOpenStudio?.()} />
          <Row icon={Shuffle} label="Surprise me" accent="#38e8ff" onClick={() => onRandom?.()} />
        </div>

        <div className="my-3 h-px bg-white/[0.06]" />

        <Label>Account</Label>
        <div className="flex flex-col gap-1">
          <Row icon={LogOut} label="Sign out" onClick={() => onLogout?.()} />
        </div>
      </div>

      <div className="border-t border-white/[0.06] p-3">
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          title={expanded ? 'Retract' : 'Expand'}
          className="hidden w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-white/45 transition hover:bg-white/[0.04] hover:text-white sm:flex"
        >
          {showLabels ? (
            <ChevronLeft className="h-[18px] w-[18px] shrink-0" />
          ) : (
            <ChevronRight className="h-[18px] w-[18px] shrink-0" />
          )}
          <AnimatePresence>
            {showLabels && (
              <motion.span
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -6 }}
                className="text-[13px] font-medium"
              >
                Retract
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>
    </motion.aside>
  );
}
import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

const ROUND = 60;
const FIELD = { w: 480, h: 380 };

export default function AdaptiveReflex({ paused, onScore, onGameOver }) {
  const [targets, setTargets] = useState([]);
  const [hud, setHud] = useState({ score: 0, acc: 100, time: ROUND });
  const [running, setRunning] = useState(false);
  const [done, setDone] = useState(false);
  const pausedRef = useRef(paused);
  pausedRef.current = paused;
  const cb = useRef({ onScore, onGameOver });
  cb.current = { onScore, onGameOver };
  const reported = useRef(false);
  const targetsRef = useRef([]);
  const stateRef = useRef({ hits: 0, misses: 0, score: 0, diff: 0.3, time: ROUND, spawnIn: 600, running: false });

  const start = () => {
    stateRef.current = { hits: 0, misses: 0, score: 0, diff: 0.3, time: ROUND, spawnIn: 600, running: true };
    reported.current = false;
    targetsRef.current = [];
    setTargets([]);
    setHud({ score: 0, acc: 100, time: ROUND });
    setRunning(true);
    setDone(false);
  };

  useEffect(() => {
    if (!running || done) return undefined;
    const id = setInterval(() => {
      if (pausedRef.current) return;
      const s = stateRef.current;
      if (!s.running) return;
      s.time -= 0.1;
      const now = performance.now();
      let expired = 0;
      const next = [];
      for (const t of targetsRef.current) {
        if (now - t.born >= t.ttl) expired += 1;
        else next.push(t);
      }
      if (expired) {
        s.misses += expired;
        s.diff = Math.max(0, s.diff - 0.05 * expired);
      }
      s.spawnIn -= 100;
      if (s.spawnIn <= 0) {
        const ttl = 1500 - s.diff * 800;
        next.push({
          id: now + Math.random(),
          x: 20 + Math.random() * (FIELD.w - 60),
          y: 20 + Math.random() * (FIELD.h - 60),
          born: now,
          ttl,
        });
        s.spawnIn = 900 - s.diff * 500;
      }
      targetsRef.current = next;
      setTargets(next);
      const total = s.hits + s.misses;
      const acc = total > 0 ? Math.round((s.hits / total) * 100) : 100;
      setHud({ score: s.score, acc, time: Math.max(0, s.time) });
      cb.current.onScore?.(s.score);
      if (s.time <= 0) {
        s.running = false;
        setDone(true);
      }
    }, 100);
    return () => clearInterval(id);
  }, [running, done]);

  useEffect(() => {
    if (!done || reported.current) return;
    reported.current = true;
    const s = stateRef.current;
    cb.current.onGameOver?.({
      score: s.score,
      level: s.score >= 30 ? 3 : s.score >= 15 ? 2 : 1,
      won: s.score >= 25,
      seconds: ROUND,
    });
  }, [done]);

  const hit = (t) => {
    if (pausedRef.current) return;
    const s = stateRef.current;
    if (!s.running) return;
    s.hits += 1;
    s.score += 1;
    s.diff = Math.min(1, s.diff + 0.04);
    targetsRef.current = targetsRef.current.filter((x) => x.id !== t.id);
    setTargets(targetsRef.current);
    const total = s.hits + s.misses;
    setHud({ score: s.score, acc: total > 0 ? Math.round((s.hits / total) * 100) : 100, time: Math.max(0, s.time) });
    cb.current.onScore?.(s.score);
  };

  return (
    <div className="mx-auto w-full max-w-[520px]">
      <div className="mb-3 flex items-center justify-between gap-2">
        <div className="mono flex items-center gap-3 text-[11px] text-white/45">
          <span>
            SCORE <span className="text-arcade-cyan">{hud.score}</span>
          </span>
          <span>
            ACC <span className="text-arcade-lime">{hud.acc}%</span>
          </span>
          <span>{Math.ceil(hud.time)}s</span>
        </div>
        <button
          type="button"
          onClick={start}
          className="mono rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5 text-[11px] text-white/60 transition hover:text-white"
        >
          RESTART
        </button>
      </div>

      <div
        className="relative overflow-hidden rounded-xl border border-white/[0.07] bg-[#07070f]"
        style={{ height: FIELD.h }}
      >
        <div className="grid-veil absolute inset-0 opacity-40" />
        <AnimatePresence>
          {targets.map((t) => (
            <motion.button
              key={t.id}
              type="button"
              onClick={() => hit(t)}
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="absolute flex h-9 w-9 items-center justify-center rounded-full border-2 border-arcade-cyan/70 bg-arcade-cyan/15"
              style={{ left: t.x, top: t.y, boxShadow: '0 0 16px -2px rgba(56,232,255,0.8)' }}
            >
              <span className="h-2 w-2 rounded-full bg-arcade-cyan" />
            </motion.button>
          ))}
        </AnimatePresence>

        {!running && !done && (
          <button
            type="button"
            onClick={start}
            className="absolute inset-0 flex items-center justify-center font-display text-lg font-semibold text-white/70 transition hover:text-white"
          >
            Tap to begin · 60s adaptive round
          </button>
        )}

        {done && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#07070f]/80">
            <div className="font-display text-xl text-white">Round complete</div>
            <div className="mono text-sm text-white/60">
              Score {hud.score} · Accuracy {hud.acc}%
            </div>
            <button
              type="button"
              onClick={start}
              className="mt-2 rounded-full bg-gradient-to-r from-arcade-violet to-arcade-cyan px-5 py-2 text-[13px] font-semibold text-[#07070f]"
            >
              Play again
            </button>
          </div>
        )}
      </div>
      <p className="mono mt-3 text-center text-[10px] uppercase tracking-[0.2em] text-white/30">
        Hit rate raises the pressure · misses cool it down
      </p>
    </div>
  );
}
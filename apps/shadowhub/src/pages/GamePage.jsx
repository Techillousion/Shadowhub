import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Loader, Lock } from 'lucide-react';
import { getGame } from '@/games/registry';
import { CORES } from '@/games/cores';
import { useAuth } from '@/lib/AuthContext';
import { getCosmetic } from '@/lib/economy';
import { readStats } from '@/lib/profile';
import BootScreen from '@/components/launcher/BootScreen';
import GameHud from '@/components/game/GameHud';
import PauseOverlay from '@/components/game/PauseOverlay';
import ResultsModal from '@/components/game/ResultsModal';
import ExternalGame from '@/components/game/ExternalGame';
import useGameProgress from '@/hooks/useGameProgress';

export default function GamePage() {
  const { gameId } = useParams();
  const navigate = useNavigate();
  const game = getGame(gameId);
  const { user } = useAuth();
  const { map, loading, recordRun, recordVisit, saveState } = useGameProgress();

  const unlocked = user?.unlocked_games || [];
  const isLocked = game?.locked && !unlocked.includes(gameId);
  const profile = useMemo(() => {
    const equipped = user?.equipped || {};
    const owned = user?.owned_cosmetics || [];
    return {
      accent: getCosmetic(equipped.accent)?.value || '#8b5cff',
      shards: ['shard-multi', 'shard-shield'].filter((s) => owned.includes(s)),
      stats: readStats(user),
      avatar: user?.avatar || '🌑',
    };
  }, [user]);

  const [booting, setBooting] = useState(true);
  const [paused, setPaused] = useState(false);
  const [runKey, setRunKey] = useState(0);
  const [liveScore, setLiveScore] = useState(0);
  const [result, setResult] = useState(null);
  const persistTimer = useRef(null);

  const record = map[gameId];
  const best = record?.high_score || 0;
  const Core = game && !game.external ? CORES[game.id] : null;

  useEffect(() => () => clearTimeout(persistTimer.current), []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && !result) setPaused((p) => !p);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [result]);

  if (!game || (!game.external && !Core)) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="font-display text-xl text-white">That game core doesn’t exist.</p>
        <Link to="/" className="rounded-full border border-white/15 px-5 py-2 text-sm text-white/70 hover:bg-white/5">
          Back to the launcher
        </Link>
      </div>
    );
  }

  if (isLocked) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <Lock className="h-10 w-10 text-arcade-amber" />
        <p className="font-display text-xl text-white">{game.name} is locked.</p>
        <p className="max-w-sm text-[13px] text-white/50">Spin in the store to unlock exclusive games.</p>
        <Link
          to="/store"
          className="rounded-full bg-gradient-to-r from-arcade-amber to-arcade-pink px-5 py-2 text-sm font-semibold text-[#07070f]"
        >
          Open store
        </Link>
      </div>
    );
  }

  if (game.external) {
    return (
      <ExternalGame
        game={game}
        onBack={() => navigate('/')}
        onLaunch={() => {
          recordVisit(game.id).catch(() => {});
        }}
      />
    );
  }

  const handleGameOver = async (payload) => {
    setPaused(true);
    const res = await recordRun({
      gameId: game.id,
      score: payload.score || 0,
      level: payload.level || 0,
      seconds: payload.seconds || 0,
      won: Boolean(payload.won),
    });
    setResult({ ...payload, ...res });

    if (res.levelUp) {
      confetti({
        particleCount: 150,
        spread: 100,
        startVelocity: 52,
        origin: { y: 0.4 },
        colors: [game.accent, game.accent2, '#b9ff5b', '#ffffff'],
      });
      setTimeout(() => {
        confetti({ particleCount: 90, spread: 120, startVelocity: 38, origin: { y: 0.55 } });
      }, 220);
    } else if (res.isRecord && payload.score > 0) {
      confetti({
        particleCount: 110,
        spread: 78,
        startVelocity: 42,
        origin: { y: 0.35 },
        colors: [game.accent, game.accent2, '#ffffff'],
      });
    }
  };

  const handlePersist = (data) => {
    clearTimeout(persistTimer.current);
    persistTimer.current = setTimeout(() => {
      saveState(game.id, data).catch(() => {});
    }, 900);
  };

  const restart = () => {
    clearTimeout(persistTimer.current);
    setResult(null);
    setPaused(false);
    setLiveScore(0);
    setRunKey((k) => k + 1);
  };

  const ready = !booting && !loading;

  return (
    <div className="relative flex min-h-screen flex-col">
      <AnimatePresence>{booting && <BootScreen onDone={() => setBooting(false)} duration={1300} compact />}</AnimatePresence>

      <GameHud
        game={game}
        score={liveScore}
        best={best}
        paused={paused}
        onPause={() => setPaused((p) => !p)}
        onRestart={restart}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 px-3 pb-10 pt-5 sm:px-4">
        <motion.div
          initial={{ opacity: 0, y: 18, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
          className="relative overflow-hidden rounded-2xl border border-white/[0.08] bg-[#07070f] p-2.5 sm:p-4"
          style={{ boxShadow: `0 50px 120px -70px ${game.accent}` }}
        >
          {ready ? (
            <Core
              key={runKey}
              paused={paused}
              savedState={record?.save_data}
              onScore={setLiveScore}
              onGameOver={handleGameOver}
              onPersist={handlePersist}
              profile={profile}
            />
          ) : (
            <div
              className="flex w-full flex-col items-center justify-center gap-3 text-white/40"
              style={{ aspectRatio: '16 / 10' }}
            >
              <Loader className="h-5 w-5 animate-spin" />
              <span className="mono text-[10px] uppercase tracking-[0.3em]">Loading core</span>
            </div>
          )}

          <AnimatePresence>
            {paused && !result && (
              <PauseOverlay
                game={game}
                onResume={() => setPaused(false)}
                onRestart={restart}
                onExit={() => navigate('/')}
              />
            )}
          </AnimatePresence>
        </motion.div>

        <div className="mt-4 flex flex-col items-center gap-2 text-center">
          <p className="mono text-[10px] uppercase tracking-[0.2em] text-white/30">{game.controls}</p>
          {record?.save_data && game.id === 'merge-2048' && (
            <p className="text-[11px] text-arcade-lime/70">Saved board restored — your progress is kept.</p>
          )}
        </div>
      </main>

      <AnimatePresence>
        {result && (
          <ResultsModal game={game} result={result} onReplay={restart} onExit={() => navigate('/')} />
        )}
      </AnimatePresence>
    </div>
  );
}
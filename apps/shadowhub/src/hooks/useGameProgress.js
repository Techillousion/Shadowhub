import { useCallback, useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { levelFromXp, totalXp, xpFromRun } from '@/lib/leveling';

const toMap = (records) => {
  const map = {};
  (records || []).forEach((r) => {
    map[r.game_id] = r;
  });
  return map;
};

export default function useGameProgress() {
  const [map, setMap] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const res = await base44.entities.GameProgress.list({ sort: '-last_played', limit: 100 });
        const items = Array.isArray(res) ? res : res?.items || [];
        if (alive) setMap(toMap(items));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  const recordRun = useCallback(
    async ({ gameId, score = 0, level = 0, seconds = 0, won = false }) => {
      const existing = map[gameId];
      const rounded = Math.round(score);
      const prevBest = existing?.high_score || 0;
      const payload = {
        game_id: gameId,
        high_score: Math.max(prevBest, rounded),
        total_score: (existing?.total_score || 0) + rounded,
        plays: (existing?.plays || 0) + 1,
        wins: (existing?.wins || 0) + (won ? 1 : 0),
        seconds_played: Math.round((existing?.seconds_played || 0) + seconds),
        best_level: Math.max(existing?.best_level || 0, level || 0),
        last_played: new Date().toISOString(),
      };

      const xpBefore = totalXp(Object.values(map));

      let saved;
      if (existing?.id) {
        saved = await base44.entities.GameProgress.update(existing.id, payload);
      } else {
        saved = await base44.entities.GameProgress.create(payload);
      }

      const nextRecord = { ...(existing || {}), ...payload, id: saved?.id || existing?.id };
      const xpAfter = totalXp(Object.values({ ...map, [gameId]: nextRecord }));
      setMap((prev) => ({ ...prev, [gameId]: nextRecord }));

      const levelBefore = levelFromXp(xpBefore);
      const levelAfter = levelFromXp(xpAfter);

      // Daily quests and the council agents read this trail.
      try {
        await base44.entities.RunLog.create({
          game_id: gameId,
          score: rounded,
          level: level || 0,
          seconds: Math.round(seconds || 0),
          won: Boolean(won),
        });
      } catch {
        /* a lost log never blocks a run */
      }

      return {
        isRecord: rounded > prevBest,
        xp: xpFromRun({ score: rounded, won }),
        best: Math.max(prevBest, rounded),
        levelBefore,
        levelAfter,
        levelUp: levelAfter > levelBefore,
      };
    },
    [map],
  );

  const recordVisit = useCallback(
    async (gameId) => {
      const existing = map[gameId];
      const payload = {
        game_id: gameId,
        plays: (existing?.plays || 0) + 1,
        last_played: new Date().toISOString(),
      };
      const saved = existing?.id
        ? await base44.entities.GameProgress.update(existing.id, payload)
        : await base44.entities.GameProgress.create(payload);
      setMap((prev) => ({
        ...prev,
        [gameId]: { ...(existing || {}), ...payload, id: saved?.id || existing?.id },
      }));
    },
    [map],
  );

  const saveState = useCallback(
    async (gameId, saveData) => {
      const existing = map[gameId];
      if (existing?.id) {
        await base44.entities.GameProgress.update(existing.id, { save_data: saveData });
        setMap((prev) => ({ ...prev, [gameId]: { ...prev[gameId], save_data: saveData } }));
        return;
      }
      const created = await base44.entities.GameProgress.create({
        game_id: gameId,
        save_data: saveData,
        last_played: new Date().toISOString(),
      });
      setMap((prev) => ({
        ...prev,
        [gameId]: { game_id: gameId, save_data: saveData, high_score: 0, plays: 0, id: created?.id },
      }));
    },
    [map],
  );

  return { map, loading, recordRun, recordVisit, saveState };
}
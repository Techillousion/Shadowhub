import React, { useCallback, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useAuth } from '@/lib/AuthContext';
import { readStats, statCost, MAX_STAT } from '@/lib/profile';

export default function useProfile() {
  const { user, checkUserAuth } = useAuth();
  const [busy, setBusy] = useState(false);

  const persist = useCallback(
    async (changes) => {
      setBusy(true);
      try {
        await base44.auth.updateMe(changes);
        await checkUserAuth();
      } finally {
        setBusy(false);
      }
    },
    [checkUserAuth],
  );

  const stats = readStats(user);
  const tokens = user?.tokens || 0;

  const raiseStat = async (key) => {
    const level = Number(stats[key]) || 0;
    if (level >= MAX_STAT) return false;
    const cost = statCost(level);
    if (tokens < cost) return false;
    await persist({ tokens: tokens - cost, stats: { ...stats, [key]: level + 1 } });
    return true;
  };

  const saveIdentity = async ({ display_name, tagline, avatar }) => {
    await persist({ display_name, tagline, avatar });
  };

  return { user, stats, tokens, busy, raiseStat, saveIdentity };
}
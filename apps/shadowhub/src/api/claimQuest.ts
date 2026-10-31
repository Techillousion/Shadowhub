import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

const QUESTS: Record<string, { target: number; reward: number; metric: string }> = {
  first_run: { target: 1, reward: 30, metric: 'plays' },
  five_runs: { target: 5, reward: 60, metric: 'plays' },
  try_three: { target: 3, reward: 50, metric: 'games' },
  score_2k: { target: 2000, reward: 80, metric: 'score' },
  score_10k: { target: 10000, reward: 200, metric: 'score' },
  marathon: { target: 25, reward: 150, metric: 'plays' },
};

export default createEndpoint({
  description: 'Claims a completed daily quest reward for the signed-in player.',
  authenticated: true,
  inputSchema: z.object({ questId: z.string() }),
  outputSchema: z.object({ success: z.boolean(), message: z.string(), newTotalTokens: z.number() }),
  execute: async ({ input, context }) => {
    const quest = QUESTS[input.questId];
    if (!quest) throw new Error('Unknown quest');
    const profile = await zite.users.findOne({ filters: { email: context.user.email } });
    if (!profile) throw new Error('Profile not found');

    const progress = await zite.gameProgress.findAll({ filters: { owner: profile.id }, limit: 500 });
    const recs = progress.records || [];
    const totalRuns = recs.reduce((n, p) => n + (p.plays || 0), 0);
    const totalScore = recs.reduce((n, p) => n + (p.totalScore || 0), 0);
    const played = recs.filter((p) => (p.plays || 0) > 0).length;

    let state: { date?: string; ids?: string[] } = {};
    try { state = JSON.parse(profile.dailyClaimsJson || '{}'); } catch { /* ignore */ }
    const today = new Date().toISOString().slice(0, 10);
    const ids = state.date === today ? state.ids || [] : [];
    if (ids.includes(input.questId)) return { success: false, message: 'Already claimed today.', newTotalTokens: profile.tokens || 0 };

    const value = quest.metric === 'plays' ? totalRuns : quest.metric === 'games' ? played : totalScore;
    if (value < quest.target) return { success: false, message: 'Quest not complete yet.', newTotalTokens: profile.tokens || 0 };

    const newTotal = (profile.tokens || 0) + quest.reward;
    await zite.users.update({
      id: profile.id,
      record: { tokens: newTotal, dailyClaimsJson: JSON.stringify({ date: today, ids: [...ids, input.questId] }) } as never,
    });
    return { success: true, message: `Quest claimed: +${quest.reward} tokens.`, newTotalTokens: newTotal };
  },
});

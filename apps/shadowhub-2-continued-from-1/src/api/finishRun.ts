import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

const MIN_SECONDS = 30;
const MAX_SECONDS = 60 * 60; // a single run counts for at most 1 hour

export default createEndpoint({
  description: 'Ends a game session; score and tokens are calculated on the server from real play time.',
  authenticated: true,
  inputSchema: z.object({ runId: z.string() }),
  outputSchema: z.object({ tokensAwarded: z.number(), seconds: z.number(), score: z.number(), counted: z.boolean() }),
  execute: async ({ input, context }) => {
    const profile = await zite.users.findOne({ filters: { email: context.user.email } });
    if (!profile) throw new Error('Profile not found');
    const run = await zite.runLog.findOne({ id: input.runId });
    const owner = Array.isArray(run?.owner) ? run?.owner[0] : run?.owner;
    if (!run || owner !== profile.id || !(run.note || '').startsWith('pending:')) throw new Error('This run is not active.');

    const started = Number((run.note || '').slice(8));
    const seconds = Math.min(MAX_SECONDS, Math.max(0, Math.floor((Date.now() - started) / 1000)));
    if (seconds < MIN_SECONDS) {
      await zite.runLog.update({ id: run.id, record: { note: 'too short', seconds } as never });
      return { tokensAwarded: 0, seconds, score: 0, counted: false };
    }
    const score = seconds * 2;
    const award = 5 + Math.min(55, Math.floor(seconds / 60));

    const existing = await zite.gameProgress.findOne({ filters: { owner: profile.id, gameId: run.gameId } });
    const rec = {
      base44RecordId: existing?.base44RecordId || null,
      gameId: run.gameId || '',
      highScore: Math.max(existing?.highScore || 0, score),
      totalScore: (existing?.totalScore || 0) + score,
      plays: (existing?.plays || 0) + 1,
      wins: existing?.wins || 0,
      secondsPlayed: (existing?.secondsPlayed || 0) + seconds,
      bestLevel: existing?.bestLevel || 1,
      lastPlayed: new Date().toISOString(),
      saveDataJson: existing?.saveDataJson || '{}',
      owner: profile.id,
    };
    await Promise.all([
      existing ? zite.gameProgress.update({ id: existing.id, record: rec }) : zite.gameProgress.create({ record: rec }),
      zite.runLog.update({ id: run.id, record: { note: 'Shadowhub run', seconds, score } as never }),
      zite.users.update({ id: profile.id, record: { tokens: (profile.tokens || 0) + award } as never }),
    ]);
    return { tokensAwarded: award, seconds, score, counted: true };
  },
});

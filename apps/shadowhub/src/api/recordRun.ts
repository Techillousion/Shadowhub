import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

export default createEndpoint({
  description: 'Saves a finished game run to the signed-in player and awards tokens.',
  authenticated: true,
  inputSchema: z.object({
    gameId: z.string(),
    gameName: z.string(),
    score: z.number(),
    level: z.number().default(1),
    seconds: z.number().default(0),
    won: z.boolean().default(false),
    saveDataJson: z.string().optional(),
  }),
  outputSchema: z.object({ tokensAwarded: z.number(), newTotalTokens: z.number() }),
  execute: async ({ input, context }) => {
    const profile = await zite.users.findOne({ filters: { email: context.user.email } });
    if (!profile) throw new Error('Profile not found');

    const existing = await zite.gameProgress.findOne({ filters: { owner: profile.id, gameId: input.gameId } });
    const rec = {
      base44RecordId: existing?.base44RecordId || null,
      gameId: input.gameId,
      highScore: Math.max(existing?.highScore || 0, input.score),
      totalScore: (existing?.totalScore || 0) + input.score,
      plays: (existing?.plays || 0) + 1,
      wins: (existing?.wins || 0) + (input.won ? 1 : 0),
      secondsPlayed: (existing?.secondsPlayed || 0) + (input.seconds || 0),
      bestLevel: Math.max(existing?.bestLevel || 1, input.level || 1),
      lastPlayed: new Date().toISOString(),
      saveDataJson: input.saveDataJson || existing?.saveDataJson || '{}',
      owner: profile.id,
    };
    if (existing) await zite.gameProgress.update({ id: existing.id, record: rec });
    else await zite.gameProgress.create({ record: rec });

    await zite.runLog.create({
      record: {
        base44RecordId: null,
        gameId: input.gameId,
        gameName: input.gameName,
        score: input.score,
        level: input.level || 1,
        seconds: input.seconds || 0,
        won: input.won,
        note: 'Shadowhub run',
        owner: profile.id,
      },
    });

    const award = 10 + (input.won ? 15 : 0) + Math.floor(input.score / 100);
    const newTotal = (profile.tokens || 0) + award;
    await zite.users.update({ id: profile.id, record: { tokens: newTotal } as never });

    return { tokensAwarded: award, newTotalTokens: newTotal };
  },
});

import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

export default createEndpoint({
  description: 'Starts a server-timed game session for the signed-in player.',
  authenticated: true,
  inputSchema: z.object({ gameId: z.string().max(80), gameName: z.string().max(120) }),
  outputSchema: z.object({ runId: z.string() }),
  execute: async ({ input, context }) => {
    const profile = await zite.users.findOne({ filters: { email: context.user.email } });
    if (!profile) throw new Error('Profile not found');
    // Only one open session per player: close any old ones without reward
    const { records } = await zite.runLog.findAll({ filters: { owner: profile.id }, limit: 200 });
    const stale = records.filter((r) => (r.note || '').startsWith('pending:'));
    await Promise.all(stale.map((r) => zite.runLog.update({ id: r.id, record: { note: 'abandoned' } as never })));
    const rec = await zite.runLog.create({
      record: { base44RecordId: null, gameId: input.gameId, gameName: input.gameName, score: 0, level: 1, seconds: 0, won: false, note: `pending:${Date.now()}`, owner: profile.id },
    });
    return { runId: rec.id };
  },
});

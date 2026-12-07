import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

export default createEndpoint({
  description: 'Loads a community game’s code to play and counts the play',
  authenticated: true,
  inputSchema: z.object({ id: z.string() }),
  outputSchema: z.object({ code: z.string(), link: z.string() }),
  execute: async ({ input }) => {
    const g = await zite.communityGames.findOne({ id: input.id });
    if (!g) throw new Error('Game not found');
    await zite.communityGames.update({ id: g.id, record: { plays: (g.plays || 0) + 1 } });
    return { code: g.gameCode || '', link: g.link || '' };
  },
});

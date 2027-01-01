import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';
import { isAdmin } from '../lib/admin';
import { purgeBroken } from '../lib/purge';

export default createEndpoint({
  description: 'Lists community games',
  authenticated: true,
  inputSchema: z.object({}),
  outputSchema: z.object({
    games: z.array(z.object({
      id: z.string(), title: z.string(), description: z.string(), genre: z.string(), link: z.string(),
      hasCode: z.boolean(), authorName: z.string(), mine: z.boolean(), plays: z.number(), sharedAt: z.string(),
    })),
  }),
  execute: async ({ context }) => {
    await purgeBroken();
    const { records } = await zite.communityGames.findAll({
      fields: ['title', 'description', 'genre', 'link', 'authorName', 'authorEmail', 'plays', 'sharedAt'] as never,
      sort: [{ field: 'sharedAt', direction: 'desc' }], limit: 500,
    });
    const { rows } = await zite.sql({ query: `SELECT "id" FROM "CommunityGames" WHERE COALESCE("gameCode", '') <> ''` });
    const withCode = new Set(rows.map((r) => String(r.id)));
    return {
      games: records.map((r) => ({
        id: r.id, title: r.title || 'Untitled', description: r.description || '', genre: r.genre || 'Game', link: r.link || '',
        hasCode: withCode.has(r.id), authorName: r.authorName || 'Pilot', mine: isAdmin(context.user.email) || r.authorEmail === context.user.email.toLowerCase(),
        plays: r.plays || 0, sharedAt: r.sharedAt || '',
      })),
    };
  },
});

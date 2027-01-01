import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

export default createEndpoint({
  description: 'Lists the songs the signed-in user added to their music player',
  authenticated: true,
  inputSchema: z.object({}),
  outputSchema: z.object({
    songs: z.array(z.object({ id: z.string(), title: z.string(), url: z.string(), source: z.string(), playlist: z.string() })),
  }),
  execute: async ({ context }) => {
    const { records } = await zite.customSongs.findAll({
      filters: { ownerEmail: context.user.email.toLowerCase() },
      sort: [{ field: 'addedAt', direction: 'asc' }],
      limit: 1000,
    });
    return {
      songs: records.map((r) => ({ id: r.id, title: r.title || 'Untitled', url: r.url || '', source: r.source || 'mp3', playlist: r.playlist || 'My Songs' })),
    };
  },
});

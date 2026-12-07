import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

export default createEndpoint({
  description: 'Adds an MP3 or YouTube song to the signed-in user’s music player',
  authenticated: true,
  inputSchema: z.object({ title: z.string(), url: z.string(), playlist: z.string() }),
  outputSchema: z.object({ id: z.string() }),
  execute: async ({ input, context }) => {
    const url = input.url.trim();
    if (!/^https:\/\//i.test(url)) throw new Error('Link must start with https://');
    const isYt = /(youtube\.com|youtu\.be)\//i.test(url);
    const rec = await zite.customSongs.create({
      record: {
        title: input.title.trim().slice(0, 100) || 'Untitled', url, source: isYt ? 'youtube' : 'mp3',
        playlist: input.playlist.trim().slice(0, 40) || 'My Songs', ownerEmail: context.user.email.toLowerCase(),
      },
    });
    return { id: rec.id };
  },
});

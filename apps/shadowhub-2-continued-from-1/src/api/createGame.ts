import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

export default createEndpoint({
  description: 'Shares a game as HTML/JS code or a link',
  authenticated: true,
  inputSchema: z.object({ title: z.string(), description: z.string(), genre: z.string(), code: z.string(), link: z.string() }),
  outputSchema: z.object({ id: z.string() }),
  execute: async ({ input, context }) => {
    if (!input.title.trim()) throw new Error('Title is required');
    if (!input.code.trim() && !input.link.trim()) throw new Error('Add game code or a link');
    if (!input.code.startsWith('@file:https://') && input.code.length > 900_000) throw new Error('Game code is too big (max ~900 KB) — share a link instead');
    if (input.link && !/^https?:\/\//i.test(input.link)) throw new Error('Link must start with http(s)://');
    const email = context.user.email.toLowerCase();
    const profile = await zite.users.findOne({ filters: { email: context.user.email } });
    const rec = await zite.communityGames.create({
      record: {
        title: input.title.trim().slice(0, 80), description: input.description.slice(0, 2000), genre: input.genre.slice(0, 30) || 'Game',
        gameCode: input.code, link: input.link.trim() || null, authorEmail: email, plays: 0,
        authorName: profile?.displayName || profile?.fullName || context.user.firstName || 'Pilot',
      },
    });
    return { id: rec.id };
  },
});

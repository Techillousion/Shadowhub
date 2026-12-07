import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

export default createEndpoint({
  description: 'Deletes a community game you shared',
  authenticated: true,
  inputSchema: z.object({ id: z.string() }),
  outputSchema: z.object({ success: z.boolean() }),
  execute: async ({ input, context }) => {
    const g = await zite.communityGames.findOne({ id: input.id });
    if (!g || g.authorEmail !== context.user.email.toLowerCase()) throw new Error('You can only delete your own games');
    await zite.communityGames.delete({ id: input.id });
    return { success: true };
  },
});

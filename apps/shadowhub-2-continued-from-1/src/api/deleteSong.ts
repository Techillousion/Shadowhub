import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

export default createEndpoint({
  description: 'Removes a song the signed-in user added',
  authenticated: true,
  inputSchema: z.object({ id: z.string() }),
  outputSchema: z.object({ success: z.boolean() }),
  execute: async ({ input, context }) => {
    const rec = await zite.customSongs.findOne({ id: input.id });
    if (!rec || rec.ownerEmail !== context.user.email.toLowerCase()) throw new Error('Song not found');
    await zite.customSongs.delete({ id: input.id });
    return { success: true };
  },
});

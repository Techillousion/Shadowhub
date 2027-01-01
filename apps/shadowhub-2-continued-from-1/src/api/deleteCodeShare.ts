import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';
import { isAdmin } from '../lib/admin';

export default createEndpoint({
  description: 'Deletes a code share you posted',
  authenticated: true,
  inputSchema: z.object({ id: z.string() }),
  outputSchema: z.object({ success: z.boolean() }),
  execute: async ({ input, context }) => {
    const rec = await zite.codeShares.findOne({ id: input.id });
    if (!rec || (!isAdmin(context.user.email) && rec.authorEmail !== context.user.email)) throw new Error('You can only delete your own shares');
    await zite.codeShares.delete({ id: input.id });
    return { success: true };
  },
});

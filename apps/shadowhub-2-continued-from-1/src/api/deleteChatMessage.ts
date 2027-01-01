import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';
import { isAdmin } from '../lib/admin';

export default createEndpoint({
  description: 'Deletes a chat message (your own, or any message for admins)',
  authenticated: true,
  inputSchema: z.object({ id: z.string() }),
  outputSchema: z.object({ ok: z.boolean() }),
  execute: async ({ input, context }) => {
    const m = await zite.chatRoomMessages.findOne({ id: input.id });
    if (!m) return { ok: true };
    if (!isAdmin(context.user.email) && (m.authorEmail || '').toLowerCase() !== context.user.email.toLowerCase()) throw new Error('You can only delete your own messages');
    await zite.chatRoomMessages.delete({ id: m.id });
    return { ok: true };
  },
});

import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const makeCode = () => Array.from(crypto.getRandomValues(new Uint8Array(6)), (b) => ALPHA[b % ALPHA.length]).join('');

export default createEndpoint({
  description: 'Creates a private chat room with a join code',
  authenticated: true,
  inputSchema: z.object({ name: z.string(), icon: z.string() }),
  outputSchema: z.object({ id: z.string(), joinCode: z.string() }),
  execute: async ({ input, context }) => {
    const name = input.name.trim().slice(0, 40);
    if (!name) throw new Error('Room name is required');
    const email = context.user.email.toLowerCase();
    const joinCode = makeCode();
    const rec = await zite.chatRooms.create({
      record: { name, icon: input.icon.slice(0, 8) || '💬', joinCode, ownerEmail: email, memberEmails: JSON.stringify([email]) },
    });
    return { id: rec.id, joinCode };
  },
});

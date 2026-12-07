import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

export default createEndpoint({
  description: 'Lists the chat rooms the signed-in user has joined',
  authenticated: true,
  inputSchema: z.object({}),
  outputSchema: z.object({
    rooms: z.array(z.object({ id: z.string(), name: z.string(), icon: z.string(), joinCode: z.string(), isOwner: z.boolean(), memberCount: z.number() })),
  }),
  execute: async ({ context }) => {
    const email = context.user.email.toLowerCase();
    const { records } = await zite.chatRooms.findAll({ filters: { memberEmails: { contains: email } }, limit: 200 });
    const rooms = records
      .map((r) => ({ r, members: JSON.parse(r.memberEmails || '[]') as string[] }))
      .filter(({ members }) => members.includes(email))
      .map(({ r, members }) => ({
        id: r.id, name: r.name || 'Room', icon: r.icon || '💬', joinCode: r.joinCode || '',
        isOwner: r.ownerEmail === email, memberCount: members.length,
      }));
    return { rooms };
  },
});

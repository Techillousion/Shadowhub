import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';
import { assertAdmin } from '../lib/admin';

export default createEndpoint({
  description: 'Lists every chat room so admins can join any of them',
  authenticated: true,
  inputSchema: z.object({}),
  outputSchema: z.object({ rooms: z.array(z.object({ id: z.string(), name: z.string(), icon: z.string(), joinCode: z.string(), memberCount: z.number(), joined: z.boolean() })) }),
  execute: async ({ context }) => {
    assertAdmin(context.user.email);
    const me = context.user.email.toLowerCase();
    const { records } = await zite.chatRooms.findAll({ limit: 500 });
    return { rooms: records.map((r) => { const m: string[] = JSON.parse(r.memberEmails || '[]'); return { id: r.id, name: r.name || 'Room', icon: r.icon || '#', joinCode: r.joinCode || '', memberCount: m.length, joined: m.includes(me) }; }) };
  },
});

import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';
import { isAdmin } from '../lib/admin';

export default createEndpoint({
  description: 'Joins a private chat room using its code',
  authenticated: true,
  inputSchema: z.object({ code: z.string() }),
  outputSchema: z.object({ id: z.string(), name: z.string() }),
  execute: async ({ input, context }) => {
    const code = input.code.trim().toUpperCase();
    const room = code ? await zite.chatRooms.findOne({ filters: { joinCode: code } }) : undefined;
    if (!room) throw new Error('No room found with that code');
    const email = context.user.email.toLowerCase();
    if (!isAdmin(email) && (JSON.parse(room.bannedEmails || '[]') as string[]).includes(email)) throw new Error('You are banned from this room');
    const members: string[] = JSON.parse(room.memberEmails || '[]');
    if (!members.includes(email)) {
      members.push(email);
      await zite.chatRooms.update({ id: room.id, record: { memberEmails: JSON.stringify(members) } });
    }
    return { id: room.id, name: room.name || 'Room' };
  },
});

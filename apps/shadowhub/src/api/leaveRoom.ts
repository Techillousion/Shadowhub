import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

export default createEndpoint({
  description: 'Leaves a chat room (the owner deletes it)',
  authenticated: true,
  inputSchema: z.object({ id: z.string() }),
  outputSchema: z.object({ success: z.boolean() }),
  execute: async ({ input, context }) => {
    const room = await zite.chatRooms.findOne({ id: input.id });
    if (!room) return { success: true };
    const email = context.user.email.toLowerCase();
    if (room.ownerEmail === email) {
      await zite.chatRooms.delete({ id: room.id });
    } else {
      const members = (JSON.parse(room.memberEmails || '[]') as string[]).filter((m) => m !== email);
      await zite.chatRooms.update({ id: room.id, record: { memberEmails: JSON.stringify(members) } });
    }
    return { success: true };
  },
});

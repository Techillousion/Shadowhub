import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

export default createEndpoint({
  description: 'Posts a text or voice message to Global or a room you belong to',
  authenticated: true,
  inputSchema: z.object({ roomId: z.string(), message: z.string(), isSpoiler: z.boolean(), voiceUrl: z.string() }),
  outputSchema: z.object({ id: z.string() }),
  execute: async ({ input, context }) => {
    const text = input.message.trim().slice(0, 2000);
    const voice = /^https:\/\//.test(input.voiceUrl) ? input.voiceUrl : '';
    if (!text && !voice) throw new Error('Message is empty');
    const email = context.user.email.toLowerCase();
    if (input.roomId !== 'global') {
      const room = await zite.chatRooms.findOne({ id: input.roomId });
      if (!(JSON.parse(room?.memberEmails || '[]') as string[]).includes(email)) throw new Error('You are not in this room');
    }
    const profile = await zite.users.findOne({ filters: { email: context.user.email } });
    const rec = await zite.chatRoomMessages.create({
      record: {
        channel: input.roomId, message: text, authorEmail: email, isSpoiler: input.isSpoiler, voiceUrl: voice || null,
        authorName: profile?.displayName || profile?.fullName || context.user.firstName || 'Pilot',
        authorAvatar: profile?.avatar || '🌑',
      },
    });
    return { id: rec.id };
  },
});

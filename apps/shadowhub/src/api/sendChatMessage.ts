import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

export default createEndpoint({
  description: 'Posts a message to a chatroom channel',
  authenticated: true,
  inputSchema: z.object({ channel: z.string(), message: z.string() }),
  outputSchema: z.object({ id: z.string() }),
  execute: async ({ input, context }) => {
    const text = input.message.trim().slice(0, 2000);
    if (!text) throw new Error('Message is empty');
    const email = context.user.email;
    const profile = await zite.users.findOne({ filters: { email } });
    const rec = await zite.chatRoomMessages.create({
      record: {
        channel: input.channel.slice(0, 40), message: text, authorEmail: email,
        authorName: profile?.displayName || profile?.fullName || context.user.firstName || 'Pilot',
        authorAvatar: profile?.avatar || '🌑',
      },
    });
    return { id: rec.id };
  },
});

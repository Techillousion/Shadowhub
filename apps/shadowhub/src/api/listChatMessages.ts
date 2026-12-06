import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

export default createEndpoint({
  description: 'Lists the latest messages in a chatroom channel',
  authenticated: true,
  inputSchema: z.object({ channel: z.string() }),
  outputSchema: z.object({
    messages: z.array(z.object({
      id: z.string(), message: z.string(), authorName: z.string(), authorEmail: z.string(),
      authorAvatar: z.string(), sentAt: z.string(),
    })),
  }),
  execute: async ({ input }) => {
    const { records } = await zite.chatRoomMessages.findAll({
      filters: { channel: input.channel },
      sort: [{ field: 'sentAt', direction: 'desc' }],
      limit: 100,
    });
    return {
      messages: records.reverse().map((r) => ({
        id: r.id, message: r.message || '', authorName: r.authorName || 'Pilot',
        authorEmail: r.authorEmail || '', authorAvatar: r.authorAvatar || '🌑', sentAt: r.sentAt || '',
      })),
    };
  },
});

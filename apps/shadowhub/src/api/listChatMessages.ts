import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';
import { isAdmin } from '../lib/admin';

export default createEndpoint({
  description: 'Lists the latest messages in Global or a room you belong to',
  authenticated: true,
  inputSchema: z.object({ roomId: z.string() }),
  outputSchema: z.object({
    messages: z.array(z.object({
      id: z.string(), message: z.string(), authorName: z.string(), authorEmail: z.string(),
      authorAvatar: z.string(), sentAt: z.string(), isSpoiler: z.boolean(), voiceUrl: z.string(),
    })),
  }),
  execute: async ({ input, context }) => {
    if (input.roomId !== 'global' && !isAdmin(context.user.email)) {
      const room = await zite.chatRooms.findOne({ id: input.roomId });
      const members: string[] = JSON.parse(room?.memberEmails || '[]');
      if (!members.includes(context.user.email.toLowerCase())) throw new Error('You are not in this room');
    }
    const { records } = await zite.chatRoomMessages.findAll({
      filters: { channel: input.roomId },
      sort: [{ field: 'sentAt', direction: 'desc' }],
      limit: 100,
    });
    return {
      messages: records.reverse().map((r) => ({
        id: r.id, message: r.message || '', authorName: r.authorName || 'Pilot',
        authorEmail: (r.authorEmail || '').toLowerCase(), authorAvatar: r.authorAvatar || '🌑', sentAt: r.sentAt || '',
        isSpoiler: !!r.isSpoiler, voiceUrl: r.voiceUrl || '',
      })),
    };
  },
});

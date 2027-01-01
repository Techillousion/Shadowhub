import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

export default createEndpoint({
  description: 'Removes you from a room voice channel',
  authenticated: true,
  inputSchema: z.object({ roomId: z.string() }),
  outputSchema: z.object({ ok: z.boolean() }),
  execute: async ({ input, context }) => {
    const email = context.user.email.toLowerCase();
    const { records } = await zite.voiceParticipants.findAll({ filters: { roomId: input.roomId, email }, limit: 10 });
    await Promise.all(records.map((r) => zite.voiceParticipants.delete({ id: r.id })));
    return { ok: true };
  },
});

import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';
import { assertRoomAccess } from '../lib/voiceAccess';

export default createEndpoint({
  description: 'Relays a voice connection message to another person in the same voice channel',
  authenticated: true,
  inputSchema: z.object({ roomId: z.string(), to: z.string(), kind: z.enum(['offer', 'answer', 'ice', 'bye']), payload: z.string().max(20000) }),
  outputSchema: z.object({ ok: z.boolean() }),
  execute: async ({ input, context }) => {
    const email = context.user.email.toLowerCase();
    await assertRoomAccess(input.roomId, email);
    await zite.voiceSignals.create({ record: { kind: input.kind, roomId: input.roomId, fromEmail: email, toEmail: input.to.toLowerCase(), payload: input.payload } });
    return { ok: true };
  },
});

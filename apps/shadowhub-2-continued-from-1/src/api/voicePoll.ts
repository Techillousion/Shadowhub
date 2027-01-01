import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';
import { assertRoomAccess } from '../lib/voiceAccess';

const STALE_MS = 12_000;

export default createEndpoint({
  description: 'Keeps you in a room voice channel and returns who is there plus connection messages for you',
  authenticated: true,
  inputSchema: z.object({ roomId: z.string(), muted: z.boolean() }),
  outputSchema: z.object({
    participants: z.array(z.object({ email: z.string(), name: z.string(), avatar: z.string(), muted: z.boolean() })),
    signals: z.array(z.object({ kind: z.string(), from: z.string(), payload: z.string() })),
  }),
  execute: async ({ input, context }) => {
    const email = context.user.email.toLowerCase();
    await assertRoomAccess(input.roomId, email);
    const now = Date.now();
    const [{ records: people }, { records: sigs }, profile] = await Promise.all([
      zite.voiceParticipants.findAll({ filters: { roomId: input.roomId }, limit: 100 }),
      zite.voiceSignals.findAll({ filters: { roomId: input.roomId, toEmail: email }, limit: 200 }),
      zite.users.findOne({ filters: { email: context.user.email } }),
    ]);
    const me = people.find((p) => p.email === email);
    const rec = { email, roomId: input.roomId, name: profile?.displayName || profile?.fullName || context.user.firstName || 'Pilot', avatar: profile?.avatar || '🌑', lastSeen: now, muted: input.muted };
    const stale = people.filter((p) => p.email !== email && now - (p.lastSeen || 0) > STALE_MS);
    await Promise.all([
      me ? zite.voiceParticipants.update({ id: me.id, record: rec }) : zite.voiceParticipants.create({ record: rec }),
      ...stale.map((p) => zite.voiceParticipants.delete({ id: p.id })),
      ...sigs.map((s) => zite.voiceSignals.delete({ id: s.id })),
    ]);
    const live = people.filter((p) => p.email !== email && now - (p.lastSeen || 0) <= STALE_MS);
    return {
      participants: [rec, ...live].map((p) => ({ email: p.email || '', name: p.name || 'Pilot', avatar: p.avatar || '🌑', muted: !!p.muted })),
      signals: sigs.map((s) => ({ kind: s.kind || '', from: s.fromEmail || '', payload: s.payload || '' })),
    };
  },
});

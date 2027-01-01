import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';
import { isAdmin } from '../lib/admin';

export default createEndpoint({
  description: 'Returns new admin broadcasts, your ban status and admin status; marks you as online',
  authenticated: true,
  inputSchema: z.object({ since: z.number() }),
  outputSchema: z.object({
    now: z.number(), banned: z.boolean(), banReason: z.string(), isAdmin: z.boolean(),
    broadcasts: z.array(z.object({ id: z.string(), kind: z.string(), message: z.string(), sentAt: z.number(), durationSeconds: z.number() })),
  }),
  execute: async ({ input, context }) => {
    const now = Date.now();
    const since = Math.max(input.since, now - 60_000);
    const [profile, rows] = await Promise.all([
      zite.users.findOne({ filters: { email: context.user.email } }),
      zite.sql({ query: 'SELECT "id","kind","message","sentAt","durationSeconds" FROM "Broadcasts" WHERE "sentAt" > $1 ORDER BY "sentAt" ASC LIMIT 20', params: [Math.floor(since)] }),
    ]);
    if (profile && now - (profile.lastActive || 0) > 60_000) await zite.users.update({ id: profile.id, record: { lastActive: now } as never });
    const list = rows.rows as any[];
    return {
      now, banned: !!profile?.disabled, banReason: profile?.disabledReason || '', isAdmin: isAdmin(context.user.email),
      broadcasts: list.map((b) => ({ id: String(b.id), kind: b.kind || 'msg', message: b.message || '', sentAt: Number(b.sentAt || 0), durationSeconds: Number(b.durationSeconds || 5) })),
    };
  },
});

import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';
import { assertStaff } from '../lib/admin';

const Card = z.object({
  id: z.string(), name: z.string().max(40), color: z.string().max(20),
  theme: z.enum(['flames', 'lightning', 'glitch', 'particles']),
  speed: z.number().min(0.2).max(3), intensity: z.number().min(0.1).max(2),
  versions: z.array(z.object({ label: z.string().max(40), url: z.string().max(500) })).max(8),
});

export default createEndpoint({
  description: 'Saves or resets the startup launcher cards for everyone (admins and devs)',
  authenticated: true,
  inputSchema: z.object({ cards: z.array(Card).max(8).nullable() }),
  outputSchema: z.object({ ok: z.boolean() }),
  execute: async ({ input, context }) => {
    assertStaff(context.user.email);
    await zite.siteSettings.bulkCreate({
      records: [{ key: 'launcher', value: input.cards ? JSON.stringify(input.cards) : '', updatedBy: context.user.email }],
      matchOn: ['key'],
    });
    return { ok: true };
  },
});

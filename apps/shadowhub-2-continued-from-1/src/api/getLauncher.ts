import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';
import { isStaff } from '../lib/admin';

export default createEndpoint({
  description: 'Gets the startup launcher card setup and whether you can edit it',
  authenticated: true,
  inputSchema: z.object({}),
  outputSchema: z.object({ config: z.string().nullable(), canEdit: z.boolean() }),
  execute: async ({ context }) => {
    const row = await zite.siteSettings.findOne({ filters: { key: 'launcher' } });
    return { config: row?.value || null, canEdit: isStaff(context.user.email) };
  },
});

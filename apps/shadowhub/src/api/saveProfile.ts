import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

export default createEndpoint({
  description: 'Updates the signed-in player display name, tagline, avatar and equipped cosmetics.',
  authenticated: true,
  inputSchema: z.object({
    displayName: z.string().optional(),
    tagline: z.string().optional(),
    avatar: z.string().optional(),
    equippedJson: z.string().optional(),
    bio: z.string().optional(),
    banner: z.string().optional(),
  }),
  outputSchema: z.object({ success: z.boolean() }),
  execute: async ({ input, context }) => {
    const profile = await zite.users.findOne({ filters: { email: context.user.email } });
    if (!profile) throw new Error('Profile not found');
    const record: Record<string, unknown> = { updatedDate: new Date() };
    if (input.bio !== undefined) record.bio = input.bio.slice(0, 500);
    if (input.banner !== undefined) record.banner = input.banner.slice(0, 40);
    if (input.displayName !== undefined) { record.displayName = input.displayName; record.fullName = input.displayName; }
    if (input.tagline !== undefined) record.tagline = input.tagline;
    if (input.avatar !== undefined) record.avatar = input.avatar;
    if (input.equippedJson !== undefined) record.equippedJson = input.equippedJson;
    await zite.users.update({ id: profile.id, record: record as never });
    return { success: true };
  },
});

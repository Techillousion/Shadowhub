import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

export default createEndpoint({
  description: 'Shares code files or a link (like GitHub)',
  authenticated: true,
  inputSchema: z.object({
    title: z.string(), description: z.string(), language: z.string(), link: z.string(),
    files: z.array(z.object({ url: z.string(), filename: z.string() })),
  }),
  outputSchema: z.object({ id: z.string() }),
  execute: async ({ input, context }) => {
    if (!input.title.trim()) throw new Error('Title is required');
    if (!input.link.trim() && input.files.length === 0) throw new Error('Add a file or a link');
    if (input.link && !/^https?:\/\//i.test(input.link)) throw new Error('Link must start with http(s)://');
    const email = context.user.email;
    const profile = await zite.users.findOne({ filters: { email } });
    const rec = await zite.codeShares.create({
      record: {
        title: input.title.trim().slice(0, 120), description: input.description.slice(0, 4000),
        language: input.language.slice(0, 40), link: input.link.trim() || null, files: input.files,
        authorEmail: email, authorName: profile?.displayName || profile?.fullName || context.user.firstName || 'Pilot',
      },
    });
    return { id: rec.id };
  },
});

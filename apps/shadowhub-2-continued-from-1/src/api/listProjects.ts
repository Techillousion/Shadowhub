import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

export default createEndpoint({
  description: 'Lists learning projects everyone has shared',
  authenticated: true,
  inputSchema: z.object({}),
  outputSchema: z.object({ projects: z.array(z.object({ id: z.string(), title: z.string(), link: z.string(), imageUrl: z.string(), description: z.string(), authorName: z.string(), mine: z.boolean() })) }),
  execute: async ({ context }) => {
    const { records } = await zite.learningProjects.findAll({ limit: 200, sort: [{ field: 'createdAt', direction: 'desc' }] as any });
    return {
      projects: records.map((r) => ({
        id: r.id, title: r.title || 'Untitled', link: r.link || '', imageUrl: r.imageUrl || '', description: r.description || '', authorName: r.authorName || 'Student',
        mine: ([] as string[]).concat(r.owner || []).includes(context.user.id),
      })),
    };
  },
});

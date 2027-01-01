import { z } from 'zod';
import { createEndpoint, ZiteError } from 'zitejs/backend';
import { zite } from 'zitejs/db';

export default createEndpoint({
  description: 'Adds a learning project, or deletes one of your own',
  authenticated: true,
  inputSchema: z.object({
    deleteId: z.string().optional(),
    title: z.string().max(120).optional(),
    link: z.string().max(1000).optional(),
    imageUrl: z.string().max(1000).optional(),
    description: z.string().max(2000).optional(),
  }),
  outputSchema: z.object({ ok: z.boolean() }),
  execute: async ({ input, context }) => {
    if (input.deleteId) {
      const r = await zite.learningProjects.findOne({ id: input.deleteId });
      if (!r || !([] as string[]).concat(r.owner || []).includes(context.user.id)) throw new ZiteError({ code: 'FORBIDDEN', message: 'not owner', userFacingMessage: 'You can only delete your own projects.' });
      await zite.learningProjects.delete({ id: input.deleteId });
      return { ok: true };
    }
    if (!input.title?.trim() || (!input.link && !input.imageUrl)) throw new ZiteError({ code: 'BAD_REQUEST', message: 'missing', userFacingMessage: 'Add a title and a link or image.' });
    const name = [context.user.firstName, context.user.lastName?.[0]].filter(Boolean).join(' ') || 'Student';
    await zite.learningProjects.create({ record: { title: input.title.trim(), link: input.link || undefined, imageUrl: input.imageUrl || undefined, description: input.description, authorName: name, owner: context.user.id } });
    return { ok: true };
  },
});

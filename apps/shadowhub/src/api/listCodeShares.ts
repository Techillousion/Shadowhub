import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

export default createEndpoint({
  description: 'Lists shared code files and links',
  authenticated: true,
  inputSchema: z.object({}),
  outputSchema: z.object({
    shares: z.array(z.object({
      id: z.string(), title: z.string(), description: z.string(), language: z.string(), link: z.string(),
      files: z.array(z.object({ url: z.string(), filename: z.string(), size: z.number() })),
      authorName: z.string(), mine: z.boolean(), sharedAt: z.string(),
    })),
  }),
  execute: async ({ context }) => {
    const { records } = await zite.codeShares.findAll({ sort: [{ field: 'sharedAt', direction: 'desc' }], limit: 500 });
    return {
      shares: records.map((r) => ({
        id: r.id, title: r.title || 'Untitled', description: r.description || '', language: r.language || '',
        link: r.link || '',
        files: (r.files || []).map((f) => ({ url: f.url, filename: f.originalName || f.filename, size: f.size || 0 })),
        authorName: r.authorName || 'Pilot', mine: r.authorEmail === context.user.email, sharedAt: r.sharedAt || '',
      })),
    };
  },
});

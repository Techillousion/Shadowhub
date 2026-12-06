import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

export default createEndpoint({
  description: 'Asks the Shade AI chatbot a question and waits for its reply',
  authenticated: true,
  inputSchema: z.object({
    messages: z.array(z.object({ role: z.enum(['user', 'assistant']), content: z.string() })),
  }),
  outputSchema: z.object({ answer: z.string() }),
  execute: async ({ input, context }) => {
    const recent = input.messages.slice(-12);
    const transcript = recent
      .map((m) => `${m.role === 'user' ? 'User' : 'Shade'}: ${m.content.slice(0, 4000)}`)
      .join('\n\n');
    const rec = await zite.botChats.create({
      record: { prompt: transcript, userEmail: context.user.email },
    });
    for (let i = 0; i < 45; i++) {
      await sleep(i < 5 ? 1000 : 2000);
      const row = await zite.botChats.findOne({ id: rec.id });
      if (row?.reply?.trim()) return { answer: row.reply.trim() };
    }
    return { answer: "I'm taking too long to think — please try asking again." };
  },
});

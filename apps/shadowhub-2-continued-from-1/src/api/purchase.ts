import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

export default createEndpoint({
  description: 'Spends tokens to buy a cosmetic or unlock an exclusive game for the signed-in player.',
  authenticated: true,
  inputSchema: z.object({
    kind: z.enum(['cosmetic', 'game']),
    itemId: z.string(),
    cost: z.number(),
  }),
  outputSchema: z.object({ success: z.boolean(), message: z.string(), newTotalTokens: z.number() }),
  execute: async ({ input, context }) => {
    const profile = await zite.users.findOne({ filters: { email: context.user.email } });
    if (!profile) throw new Error('Profile not found');
    if ((profile.tokens || 0) < input.cost) {
      return { success: false, message: 'Not enough tokens.', newTotalTokens: profile.tokens || 0 };
    }

    if (input.kind === 'cosmetic') {
      let inv: string[] = [];
      try { inv = JSON.parse(profile.inventoryJson || '[]'); } catch { /* ignore */ }
      if (inv.includes(input.itemId)) return { success: false, message: 'Already owned.', newTotalTokens: profile.tokens || 0 };
      const newTotal = (profile.tokens || 0) - input.cost;
      await zite.users.update({ id: profile.id, record: { tokens: newTotal, inventoryJson: JSON.stringify([...inv, input.itemId]) } as never });
      return { success: true, message: 'Unlocked.', newTotalTokens: newTotal };
    }

    let unlocked: string[] = [];
    try { unlocked = JSON.parse(profile.unlockedGamesJson || '[]'); } catch { /* ignore */ }
    if (unlocked.includes(input.itemId)) return { success: false, message: 'Already unlocked.', newTotalTokens: profile.tokens || 0 };
    const newTotal = (profile.tokens || 0) - input.cost;
    await zite.users.update({ id: profile.id, record: { tokens: newTotal, unlockedGamesJson: JSON.stringify([...unlocked, input.itemId]) } as never });
    return { success: true, message: 'Game unlocked.', newTotalTokens: newTotal };
  },
});

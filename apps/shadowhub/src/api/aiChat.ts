import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

type Ctx = {
  name: string;
  totalRuns: number;
  totalScore: number;
  played: number;
  tokens: number;
  topGame: string | null;
};

function reply(agentId: string, qRaw: string, c: Ctx): string {
  const q = qRaw.toLowerCase();
  const stat = `You've logged ${c.totalRuns} runs across ${c.played} games for ${c.totalScore.toLocaleString()} total points, and you're holding ${c.tokens} tokens.`;

  const ask = (...k: string[]) => k.some((w) => q.includes(w));

  if (ask('token', 'coin', 'money', 'currency', 'buy'))
    return `Tokens come from finishing runs — 10 per run, +15 for a win, plus 1 for every 100 points. You have ${c.tokens} right now. Spend them in the Store on accent colors, frames, titles, or exclusive games (500 each). ${c.tokens >= 500 ? 'You can afford an exclusive game already.' : `You need ${500 - c.tokens} more for an exclusive game.`}`;

  if (ask('quest', 'daily', 'challenge', 'reward'))
    return `Daily quests reset every day. Right now: finish a run, log 5 and 25 runs, try 3 different games, and bank 2k/10k points. ${stat} Claim the ones you've completed from the Home screen.`;

  if (ask('save', 'account', 'progress', 'lost', 'sync', 'device'))
    return `Your progress is tied to your signed-in account and saves automatically after every run — no manual saving, no refresh needed. Use the same sign-in email on every device and it'll all be there. Never share your sign-in link or codes with anyone.`;

  switch (agentId) {
    case 'game_scout':
      if (c.topGame) return `You've been grinding ${c.topGame}. If you like that, stay in the same category for one more run to build muscle memory, then branch into a new category to keep your Explorer quest moving. ${stat}`;
      return `Fresh start — nice. Begin with Neon Breaker or Shadow Dodge for a fast arcade hit, then try a puzzle like Merge 2048 to mix it up. Trying three different games unlocks a quest reward.`;
    case 'strategy_coach':
      return `Here's a clean target for your next session: beat your best score by 10%${c.topGame ? ` in ${c.topGame}` : ''}. Pick one opening and repeat it three runs in a row — consistency beats improvisation. ${stat}`;
    case 'save_linker':
      return `Saves are healthy and automatic. Everything writes to your account the moment a run ends. If something looks missing, it's almost always a different sign-in email — check that first. ${stat}`;
    default:
      if (ask('hi', 'hello', 'hey', 'who are you'))
        return `I'm Warden, your guide through Shadowhub. I can help with the library, saves, quests, the store, and your profile. ${stat} What do you want to do?`;
      if (ask('game', 'play', 'library', 'catalog'))
        return `Your library is in the Library tab — search by name, filter by category, sort A–Z or by most-played. Catalog games open and boot instantly in the player. ${stat}`;
      return `${stat} I can help with games, saves, quests, tokens, the store, and your profile — ask me anything, or tell me what you're trying to do.`;
  }
}

export default createEndpoint({
  description: "Shadowhub's own context-aware assistant: answers player questions and persists the conversation.",
  authenticated: true,
  inputSchema: z.object({
    agentId: z.string(),
    message: z.string(),
  }),
  outputSchema: z.object({ answer: z.string() }),
  execute: async ({ input, context }) => {
    const email = context.user.email;
    const profile = await zite.users.findOne({ filters: { email } });
    const progress = profile ? (await zite.gameProgress.findAll({ filters: { owner: profile.id }, limit: 500 })).records || [] : [];
    const totalRuns = progress.reduce((n, p) => n + (p.plays || 0), 0);
    const totalScore = progress.reduce((n, p) => n + (p.totalScore || 0), 0);
    const played = progress.filter((p) => (p.plays || 0) > 0).length;
    const top = [...progress].sort((a, b) => (b.plays || 0) - (a.plays || 0))[0];

    const ctx: Ctx = {
      name: profile?.displayName || 'Pilot',
      totalRuns,
      totalScore,
      played,
      tokens: profile?.tokens || 0,
      topGame: top?.gameId || null,
    };

    const answer = reply(input.agentId, input.message, ctx);

    await zite.agentMessages.create({ record: { message: input.message, agentId: input.agentId, sender: 'player', userEmail: email, createdAt: new Date() } });
    await zite.agentMessages.create({ record: { message: answer, agentId: input.agentId, sender: 'agent', userEmail: email, createdAt: new Date() } });

    return { answer };
  },
});

import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

export default createEndpoint({
  description: 'Loads or creates the signed-in player profile along with their progress, run log and chat history.',
  authenticated: true,
  inputSchema: z.object({}),
  outputSchema: z.object({
    profile: z.any(),
    progress: z.array(z.any()),
    runs: z.array(z.any()),
    chat: z.array(z.any()),
  }),
  execute: async ({ context }) => {
    const email = context.user.email;
    let profile = await zite.users.findOne({ filters: { email } });
    if (!profile) {
      profile = await zite.users.create({
        record: {
          base44UserId: null,
          email,
          fullName: context.user.firstName || email || 'Pilot',
          role: 'user',
          displayName: context.user.firstName || 'Pilot',
          tagline: 'Ready for the next run.',
          avatar: '🌑',
          homeLane: 'gateway',
          statsJson: '{}',
          dailyClaimsJson: '{}',
          createdDate: new Date(),
          updatedDate: new Date(),
          disabled: false,
          disabledReason: null,
          isVerified: true,
          forcePasswordReset: false,
          collaboratorRole: null,
          appRole: 'user',
          isService: false,
          gameProgress: null,
          runLog: null,
          tokens: 100,
          inventoryJson: JSON.stringify(['accent-violet']),
          equippedJson: '{}',
          unlockedGamesJson: '[]',
          aiAgents: null,
        },
      });
    }

    const [g, r, m] = await Promise.all([
      zite.gameProgress.findAll({ filters: { owner: profile.id }, limit: 500 }),
      zite.runLog.findAll({ filters: { owner: profile.id }, sort: [{ field: 'created_at', direction: 'desc' }], limit: 100 }),
      zite.agentMessages.findAll({ filters: { userEmail: email }, sort: [{ field: 'created_at', direction: 'asc' }], limit: 200 }),
    ]);

    return {
      profile,
      progress: g.records || [],
      runs: r.records || [],
      chat: m.records || [],
    };
  },
});

import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

const PROTECTED = ['verne0411ia'];
const isProtected = (email: string) => PROTECTED.includes(email.toLowerCase().split('@')[0]) || PROTECTED.includes(email.toLowerCase());
const HELP = 'Operator commands: /ban <name or email> · /unban <email> · /kick <name or email> · /bans · /help';

export default createEndpoint({
  description: 'Posts a message to Global or a room; room hosts can run / operator commands',
  authenticated: true,
  inputSchema: z.object({ roomId: z.string(), message: z.string(), isSpoiler: z.boolean(), voiceUrl: z.string() }),
  outputSchema: z.object({ id: z.string() }),
  execute: async ({ input, context }) => {
    const text = input.message.trim().slice(0, 2000);
    const voice = /^https:\/\//.test(input.voiceUrl) ? input.voiceUrl : '';
    if (!text && !voice) throw new Error('Message is empty');
    const email = context.user.email.toLowerCase();
    const system = async (msg: string) => (await zite.chatRoomMessages.create({
      record: { channel: input.roomId, message: msg, authorEmail: 'system', authorName: 'Operator', authorAvatar: '🛡️', isSpoiler: false, voiceUrl: null },
    })).id;

    if (input.roomId !== 'global') {
      const room = await zite.chatRooms.findOne({ id: input.roomId });
      const members: string[] = JSON.parse(room?.memberEmails || '[]');
      if (!room || !members.includes(email)) throw new Error('You are not in this room');

      if (text.startsWith('/') && !voice) {
        if ((room.ownerEmail || '').toLowerCase() !== email) throw new Error('Only the room host can use / commands');
        const [cmd, ...rest] = text.slice(1).split(/\s+/);
        const arg = rest.join(' ').trim().toLowerCase();
        const bans: string[] = JSON.parse(room.bannedEmails || '[]');
        const resolve = async () => {
          if (!arg) throw new Error(`Usage: /${cmd} <name or email>`);
          if (arg.includes('@')) return arg;
          const { records } = await zite.chatRoomMessages.findAll({ filters: { channel: input.roomId }, limit: 500 });
          const hit = records.find((r) => (r.authorName || '').toLowerCase() === arg && r.authorEmail !== 'system');
          if (!hit?.authorEmail) throw new Error(`No one called "${arg}" has posted here — use their email`);
          return hit.authorEmail.toLowerCase();
        };
        switch ((cmd || '').toLowerCase()) {
          case 'help': return { id: await system(HELP) };
          case 'bans': return { id: await system(bans.length ? `Banned: ${bans.join(', ')}` : 'No one is banned.') };
          case 'ban':
          case 'kick': {
            const target = await resolve();
            if (target === email) throw new Error("You can't do that to yourself");
            if (isProtected(target)) throw new Error('That user is protected and cannot be banned or kicked');
            const next = members.filter((m) => m !== target);
            const isBan = cmd.toLowerCase() === 'ban';
            const nextBans = isBan && !bans.includes(target) ? [...bans, target] : bans;
            await zite.chatRooms.update({ id: room.id, record: { memberEmails: JSON.stringify(next), bannedEmails: JSON.stringify(nextBans) } });
            return { id: await system(`${target.split('@')[0]} was ${isBan ? 'banned' : 'kicked'} by the host.`) };
          }
          case 'unban': {
            const target = await resolve();
            await zite.chatRooms.update({ id: room.id, record: { bannedEmails: JSON.stringify(bans.filter((b) => b !== target)) } });
            return { id: await system(`${target.split('@')[0]} was unbanned.`) };
          }
          default: throw new Error(`Unknown command. ${HELP}`);
        }
      }
    }

    const profile = await zite.users.findOne({ filters: { email: context.user.email } });
    const rec = await zite.chatRoomMessages.create({
      record: {
        channel: input.roomId, message: text, authorEmail: email, isSpoiler: input.isSpoiler, voiceUrl: voice || null,
        authorName: profile?.displayName || profile?.fullName || context.user.firstName || 'Pilot',
        authorAvatar: profile?.avatar || '🌑',
      },
    });
    return { id: rec.id };
  },
});

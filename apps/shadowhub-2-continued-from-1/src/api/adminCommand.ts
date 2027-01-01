import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';
import { assertAdmin, isProtected } from '../lib/admin';
import { purgeBroken } from '../lib/purge';

const HELP = [
  'help                     show this list',
  'flashbang                white flash on every screen',
  'blackout [seconds]       black out every screen (default 5, max 30)',
  'msg <text>               global message popup on every screen',
  'permban <email> [reason] permanently ban an account',
  'unban <email>            lift a permanent ban',
  'users                    active (last 15 min) / inactive users with real names',
  'rooms                    list every chat room + join codes',
  'delmsg <messageId>       delete any chat message',
  'delgame <gameId>         delete any community game',
  'delstash <stashId>       delete any stash item',
  'purge                    delete empty/broken games and stash items',
];

export default createEndpoint({
  description: 'Runs an admin terminal command (admins only, password required)',
  authenticated: true,
  inputSchema: z.object({ password: z.string(), command: z.string().max(2000) }),
  outputSchema: z.object({ output: z.array(z.string()) }),
  execute: async ({ input, context }) => {
    assertAdmin(context.user.email, input.password);
    const [cmd = '', ...rest] = input.command.trim().split(/\s+/);
    const arg = rest.join(' ').trim();
    const me = context.user.email;
    const broadcast = async (kind: string, message: string, durationSeconds: number) => {
      await zite.broadcasts.create({ record: { kind, message, sentAt: Date.now(), sentBy: me, durationSeconds } });
    };
    switch (cmd.toLowerCase()) {
      case '': return { output: [] };
      case 'help': return { output: HELP };
      case 'flashbang': await broadcast('flashbang', '', 2); return { output: ['💥 Flashbang deployed to all screens.'] };
      case 'blackout': {
        const s = Math.min(30, Math.max(1, parseInt(arg || '5', 10) || 5));
        await broadcast('blackout', '', s); return { output: [`🌑 Blackout for ${s}s sent.`] };
      }
      case 'msg': {
        if (!arg) return { output: ['usage: msg <text>'] };
        await broadcast('msg', arg.slice(0, 500), 8); return { output: ['📢 Global message sent.'] };
      }
      case 'permban':
      case 'unban': {
        const [email, ...why] = rest; const target = (email || '').toLowerCase();
        if (!target.includes('@')) return { output: [`usage: ${cmd} <email>`] };
        if (cmd === 'permban' && isProtected(target)) return { output: ['⛔ That account is protected and cannot be banned.'] };
        if (cmd === 'permban' && target === me.toLowerCase()) return { output: ["You can't ban yourself."] };
        const u = await zite.users.findOne({ filters: { email: target } });
        if (!u) return { output: [`No account found for ${target}.`] };
        await zite.users.update({ id: u.id, record: { disabled: cmd === 'permban', disabledReason: cmd === 'permban' ? (why.join(' ') || 'Banned by admin') : '' } as never });
        return { output: [cmd === 'permban' ? `🔨 ${target} permanently banned.` : `✅ ${target} unbanned.`] };
      }
      case 'users': {
        const { rows } = await zite.sql({ query: 'SELECT u."email", u."realName", u."displayName", u."lastActive", u."disabled", a."name" AS "googleName" FROM "Users" u LEFT JOIN "ziteUsers" a ON lower(a."email") = lower(u."email") ORDER BY u."lastActive" DESC NULLS LAST LIMIT 2000' });
        const cutoff = Date.now() - 15 * 60_000;
        const fmt = (r: any) => `  ${r.realName || "(no real name)"} · google: ${r.googleName || '-'} · ${r.displayName || '-'} · ${r.email}${r.disabled ? ' [BANNED]' : ''}`;
        const active = rows.filter((r: any) => Number(r.lastActive || 0) > cutoff);
        const inactive = rows.filter((r: any) => Number(r.lastActive || 0) <= cutoff);
        return { output: [`ACTIVE (${active.length})`, ...active.map(fmt), '', `INACTIVE (${inactive.length})`, ...inactive.map(fmt)] };
      }
      case 'rooms': {
        const { records } = await zite.chatRooms.findAll({ limit: 500 });
        return { output: records.length ? records.map((r) => `  ${r.icon || '#'} ${r.name} · code ${r.joinCode} · owner ${r.ownerEmail} · ${JSON.parse(r.memberEmails || '[]').length} members`) : ['No rooms.'] };
      }
      case 'delmsg': { await zite.chatRoomMessages.delete({ id: arg }); return { output: ['🗑 Message deleted.'] }; }
      case 'delgame': { await zite.communityGames.delete({ id: arg }); return { output: ['🗑 Game deleted.'] }; }
      case 'delstash': { await zite.codeShares.delete({ id: arg }); return { output: ['🗑 Stash item deleted.'] }; }
      case 'purge': { const n = await purgeBroken(); return { output: [`🧹 Removed ${n.games} broken games and ${n.stash} empty stash items.`] }; }
      default: return { output: [`unknown command: ${cmd} — type help`] };
    }
  },
});

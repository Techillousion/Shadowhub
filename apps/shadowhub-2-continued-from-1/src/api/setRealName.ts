import { z } from 'zod';
import { createEndpoint } from 'zitejs/backend';
import { zite } from 'zitejs/db';

const NICK_WORDS = /(xx|pro|gamer|king|queen|lord|shadow|dark|god|noob|ttv|yt|official|real|the|mr|ms|dr|lil|big|boss|ninja|sniper|killer|xd|lol|bot|admin|user|test|anon|nobody|idk|asdf)/i;

function nicknameReasons(name: string): string[] {
  const r: string[] = [];
  const parts = name.trim().split(/\s+/);
  if (parts.length < 2) r.push('Enter your first AND last name.');
  if (/[0-9_@#$%^&*!?.+=<>/\\|~`]/.test(name)) r.push('Real names don’t contain numbers or symbols.');
  if (parts.some((p) => p.length < 2)) r.push('Each part of your name should be at least 2 letters.');
  if (parts.some((p) => NICK_WORDS.test(p) && p.length <= 7 && /^(xx|pro|gamer|king|queen|lord|shadow|dark|god|noob|ttv|yt|official|mr|lil|big|boss|ninja|sniper|killer|xd|lol|bot|admin|user|test|anon|nobody|idk|asdf)$/i.test(p))) r.push('That looks like a nickname, not a real name.');
  if (/(.)\1\1/i.test(name)) r.push('That looks like a nickname (repeated letters).');
  if (parts.some((p) => /[a-z][A-Z]/.test(p))) r.push('That looks like a username (mixed caps).');
  return r;
}

export default createEndpoint({
  description: 'Checks and saves the signed-in user’s real name (flags nicknames, cross-checks the Google account name)',
  authenticated: true,
  inputSchema: z.object({ realName: z.string().max(80) }),
  outputSchema: z.object({ ok: z.boolean(), reasons: z.array(z.string()) }),
  execute: async ({ input, context }) => {
    const name = input.realName.trim().replace(/\s+/g, ' ');
    const reasons = nicknameReasons(name);
    const google = `${context.user.firstName || ''} ${context.user.lastName || ''}`.trim().toLowerCase();
    const first = name.split(' ')[0]?.toLowerCase();
    if (!reasons.length && google && first && !google.includes(first)) reasons.push(`This doesn’t match your Google account name (${context.user.firstName} ${context.user.lastName}).`);
    if (reasons.length) return { ok: false, reasons };
    const profile = await zite.users.findOne({ filters: { email: context.user.email } });
    if (!profile) throw new Error('Profile not found');
    await zite.users.update({ id: profile.id, record: { realName: name } as never });
    return { ok: true, reasons: [] };
  },
});

import { zite } from 'zitejs/db';

const looksBroken = (code: string) => {
  const c = code.trim();
  if (c.startsWith('@file:https://')) return false;
  if (c.length < 40) return true;
  return !/<script|<canvas|function|=>|document\.|<body|<div/i.test(c);
};

/** Deletes community games with no playable code/link and stash items with nothing in them. */
export async function purgeBroken() {
  const [{ records: games }, { records: stash }] = await Promise.all([
    zite.communityGames.findAll({ limit: 2000 }),
    zite.codeShares.findAll({ limit: 2000 }),
  ]);
  const badGames = games.filter((g) => !(g.link || '').trim() && looksBroken(g.gameCode || ''));
  const badStash = stash.filter((s) => !(s.link || '').trim() && !(s.files || []).length && !(s.description || '').trim());
  await Promise.all([...badGames.map((g) => zite.communityGames.delete({ id: g.id })), ...badStash.map((s) => zite.codeShares.delete({ id: s.id }))]);
  return { games: badGames.length, stash: badStash.length };
}

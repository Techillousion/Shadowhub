// Progression maths shared by the launcher and game screens.
// Every pilot starts at level 0 with 0 XP — levels are only ever earned by playing.

export const XP_PER_LEVEL = 250;

export const RANKS = [
  { name: 'Rookie', min: 0 },
  { name: 'Cadet', min: 2 },
  { name: 'Operator', min: 4 },
  { name: 'Pilot', min: 7 },
  { name: 'Ace', min: 10 },
  { name: 'Vanguard', min: 14 },
  { name: 'Legend', min: 20 },
];

export function levelFromXp(xp = 0) {
  const safe = Math.max(0, Number(xp) || 0);
  return Math.floor(safe / XP_PER_LEVEL);
}

export function rankForLevel(level = 0) {
  return RANKS.reduce((name, rank) => (level >= rank.min ? rank.name : name), RANKS[0].name);
}

export function nextRank(level = 0) {
  const upcoming = RANKS.find((rank) => rank.min > level);
  return upcoming ? { ...upcoming, levelsAway: upcoming.min - level } : null;
}

export function levelProgress(xp = 0) {
  const safe = Math.max(0, Number(xp) || 0);
  const into = safe % XP_PER_LEVEL;
  return {
    into,
    needed: XP_PER_LEVEL,
    remaining: XP_PER_LEVEL - into,
    pct: Math.round((into / XP_PER_LEVEL) * 100),
  };
}

export function xpFromRun({ score = 0, won = false } = {}) {
  return 10 + Math.round(Math.max(0, score) / 10) + (won ? 30 : 0);
}

export function totalXp(records = []) {
  return records.reduce(
    (sum, r) => sum + (r.plays || 0) * 10 + Math.round((r.total_score || 0) / 10) + (r.wins || 0) * 30,
    0,
  );
}

export function formatNumber(value) {
  const n = Number(value) || 0;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace('.0', '')}M`;
  if (n >= 10_000) return `${(n / 1000).toFixed(1).replace('.0', '')}k`;
  return n.toLocaleString('en-US');
}
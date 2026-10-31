// Daily quests reset every day at local midnight.
export const DAILY_QUESTS = [
  { id: 'runs-3', label: 'Shadow runs', desc: 'Log 3 runs today', metric: 'runs', target: 3, reward: 30 },
  { id: 'points-600', label: 'Point haul', desc: 'Score 600 points today', metric: 'score', target: 600, reward: 35 },
  { id: 'win-1', label: 'First win', desc: 'Win a game today', metric: 'wins', target: 1, reward: 40 },
  { id: 'unique-2', label: 'Two worlds', desc: 'Play 2 different games today', metric: 'unique', target: 2, reward: 25 },
  { id: 'time-240', label: 'Deep session', desc: 'Play 4 minutes today', metric: 'seconds', target: 240, reward: 25 },
];

export const todayKey = () => {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${m}-${day}`;
};

export const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
};

export function questSummary(logs = []) {
  const runs = logs.length;
  const score = logs.reduce((s, l) => s + (l.score || 0), 0);
  const wins = logs.filter((l) => l.won).length;
  const unique = new Set(logs.map((l) => l.game_id)).size;
  const seconds = logs.reduce((s, l) => s + (l.seconds || 0), 0);
  return { runs, score, wins, unique, seconds };
}

export function claimsFor(user) {
  const daily = user?.daily_claims;
  if (!daily || daily.date !== todayKey()) return [];
  return daily.ids || [];
}
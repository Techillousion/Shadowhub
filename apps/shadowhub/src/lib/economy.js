export const SPIN_COST = 75;
export const LOCKED_POOL = ['chroma-breach', 'adaptive-reflex', 'the-visitor'];

export const COSMETICS = [
  { id: 'accent-violet', type: 'accent', name: 'Violet', cost: 0, value: '#8b5cff' },
  { id: 'accent-cyan', type: 'accent', name: 'Cyan', cost: 80, value: '#38e8ff' },
  { id: 'accent-pink', type: 'accent', name: 'Pink', cost: 80, value: '#ff4fd8' },
  { id: 'accent-lime', type: 'accent', name: 'Lime', cost: 120, value: '#b9ff5b' },
  { id: 'accent-amber', type: 'accent', name: 'Amber', cost: 120, value: '#ffb648' },
  { id: 'accent-crimson', type: 'accent', name: 'Crimson', cost: 150, value: '#ff5a5a' },
  { id: 'frame-plain', type: 'frame', name: 'Plain', cost: 0, value: 'plain' },
  { id: 'frame-neon', type: 'frame', name: 'Neon', cost: 100, value: 'neon' },
  { id: 'frame-aurora', type: 'frame', name: 'Aurora', cost: 220, value: 'aurora' },
  { id: 'title-pilot', type: 'title', name: 'Pilot', cost: 0, value: 'Pilot' },
  { id: 'title-ace', type: 'title', name: 'Ace', cost: 160, value: 'Ace' },
  { id: 'title-legend', type: 'title', name: 'Legend', cost: 320, value: 'Legend' },
  { id: 'shard-multi', type: 'shard', name: 'Multi-Shot Shard', cost: 260, value: 'multi' },
  { id: 'shard-shield', type: 'shard', name: 'Shield Shard', cost: 260, value: 'shield' },
];

export const QUESTS = [
  { id: 'first_run', name: 'First contact', desc: 'Finish your first run', target: 1, reward: 30, stat: 'plays' },
  { id: 'five_runs', name: 'Warming up', desc: 'Log 5 runs total', target: 5, reward: 60, stat: 'plays' },
  { id: 'try_three', name: 'Explorer', desc: 'Try 3 different games', target: 3, reward: 50, stat: 'gamesPlayed' },
  { id: 'score_2k', name: 'Point hunter', desc: 'Bank 2,000 total points', target: 2000, reward: 80, stat: 'points' },
  { id: 'reach_ace', name: 'Ace pilot', desc: 'Reach level 10 (Ace)', target: 10, reward: 120, stat: 'level' },
  { id: 'unlock_one', name: 'Keymaster', desc: 'Unlock a game via spin', target: 1, reward: 40, stat: 'unlocks' },
];

export const getCosmetic = (id) => COSMETICS.find((c) => c.id === id);
export const equippedAccent = (user) => getCosmetic(user?.equipped?.accent)?.value || '#8b5cff';
export const DEFAULT_OWNED = ['accent-violet', 'frame-plain', 'title-pilot'];
export const DEFAULT_EQUIPPED = { accent: 'accent-violet', frame: 'frame-plain', title: 'title-pilot' };
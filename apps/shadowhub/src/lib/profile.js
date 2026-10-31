export const AVATARS = ['🌑', '🦊', '👾', '🐉', '🕯️', '🦉', '🦇', '🃏', '🌿', '⚡'];

export const STATS = [
  {
    key: 'vitality',
    label: 'Vitality',
    glyph: '♥',
    color: '#ff5a7a',
    desc: 'Extra hearts and slower decay in exclusive trials.',
  },
  {
    key: 'focus',
    label: 'Focus',
    glyph: '◎',
    color: '#38e8ff',
    desc: 'Wider timing windows and steadier aim.',
  },
  {
    key: 'reflex',
    label: 'Reflex',
    glyph: '↯',
    color: '#b9ff5b',
    desc: 'Faster dashes and quicker recoveries.',
  },
  {
    key: 'luck',
    label: 'Luck',
    glyph: '✦',
    color: '#ffb648',
    desc: 'Better mutation rolls and richer drops.',
  },
];

export const MAX_STAT = 10;

export const defaultStats = () => ({ vitality: 1, focus: 1, reflex: 1, luck: 1 });

export const readStats = (user) => ({ ...defaultStats(), ...(user?.stats || {}) });

export const statCost = (level) => 20 + level * 15;

export const totalStatPoints = (stats) =>
  STATS.reduce((sum, s) => sum + (Number(stats?.[s.key]) || 0), 0);

export const avatarFor = (user) => user?.avatar || AVATARS[0];

export const displayName = (user) =>
  user?.display_name || (user?.full_name || user?.email?.split('@')[0] || 'Wanderer').split(' ')[0];
// Proxy lanes: every external page can be opened through several relays.
// If one lane renders blank, the player can switch lanes without leaving the app.
export const LANES = [
  {
    id: 'gateway',
    label: 'Shadow Gateway',
    short: 'Gateway',
    hint: 'Our own relay — rewrites the page so it can embed',
    build: (u) => `/functions/portalProxy?url=${encodeURIComponent(u)}`,
  },
  {
    id: 'kite',
    label: 'Kite Relay',
    short: 'Kite',
    hint: 'Public relay — good for stubborn hosts',
    build: (u) => `https://corsproxy.io/?url=${encodeURIComponent(u)}`,
  },
  {
    id: 'mirror',
    label: 'Mirror Relay',
    short: 'Mirror',
    hint: 'Second public relay',
    build: (u) => `https://api.allorigins.win/raw?url=${encodeURIComponent(u)}`,
  },
  {
    id: 'direct',
    label: 'Direct',
    short: 'Direct',
    hint: 'Straight to the host, no relay',
    build: (u) => u,
  },
];

export const LANE_KEY = 'shadow.lane';

export function getLane() {
  try {
    const saved = localStorage.getItem(LANE_KEY);
    if (saved && LANES.some((l) => l.id === saved)) return saved;
  } catch {
    /* storage unavailable */
  }
  return 'gateway';
}

export function saveLane(id) {
  try {
    localStorage.setItem(LANE_KEY, id);
  } catch {
    /* storage unavailable */
  }
}

export function proxied(url, laneId = getLane()) {
  const lane = LANES.find((l) => l.id === laneId) || LANES[0];
  return lane.build(url);
}

export function nextLane(id) {
  const i = LANES.findIndex((l) => l.id === id);
  return LANES[(i + 1) % LANES.length].id;
}

export const laneLabel = (id) => (LANES.find((l) => l.id === id) || LANES[0]).label;
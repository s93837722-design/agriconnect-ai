// DEMO service. Member A will replace these functions with Supabase queries.

const KEY = "agriconnect_demo_rewards";

export const POINTS = { bid: 5, purchase: 50, sale: 50, booking: 10, rental: 30 };

export const LEVELS = [
  { key: "p8.rw.l.bronze", min: 0 },
  { key: "p8.rw.l.silver", min: 100 },
  { key: "p8.rw.l.gold", min: 300 },
  { key: "p8.rw.l.platinum", min: 600 },
];

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // fall through to empty list
  }
  return [];
}

function write(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Storage unavailable; changes last only for this session.
  }
}

// key is a translation key such as "p8.rw.bid".
export function addPoints(userId, points, key) {
  write([
    { id: `rw-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`, userId, points, key, createdAt: Date.now() },
    ...read(),
  ]);
}

export function getRewardHistory(userId) {
  return read()
    .filter((r) => r.userId === userId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function getPoints(userId) {
  return getRewardHistory(userId).reduce((sum, r) => sum + r.points, 0);
}

// Returns the current level and the next one (or null at the top).
export function getLevel(points) {
  let index = 0;
  LEVELS.forEach((l, i) => {
    if (points >= l.min) index = i;
  });
  return { current: LEVELS[index], next: LEVELS[index + 1] || null };
}
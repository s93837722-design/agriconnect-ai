// DEMO service. Member A will replace these functions with Supabase queries.

const KEY = "agriconnect_demo_notifications";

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

// key is a translation key; params fill the {placeholders} in that text.
export function addNotification(userId, key, params = {}, link = "") {
  const item = {
    id: `nt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    userId,
    key,
    params,
    link,
    read: false,
    createdAt: Date.now(),
  };
  write([item, ...read()]);
  return item;
}

export function getNotifications(userId) {
  return read()
    .filter((n) => n.userId === userId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function unreadCount(userId) {
  return getNotifications(userId).filter((n) => !n.read).length;
}

export function markAllRead(userId) {
  write(read().map((n) => (n.userId === userId ? { ...n, read: true } : n)));
}
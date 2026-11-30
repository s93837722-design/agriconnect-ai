// DEMO service. Member A will replace these functions with Supabase queries.
// Demo money only. A negative balance means the user owes that amount.

const KEY = "agriconnect_demo_wallet";

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // fall through to empty wallet data
  }
  return { balances: {}, txs: [] };
}

function write(data) {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    // Storage unavailable; changes last only for this session.
  }
}

const newId = () => `tx-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

export function getBalance(userId) {
  return read().balances[userId] || 0;
}

export function getTransactions(userId) {
  return read()
    .txs.filter((x) => x.userId === userId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function addMoney(userId, amount) {
  const value = Number(amount);
  if (!(value > 0)) return false;
  const data = read();
  data.balances[userId] = (data.balances[userId] || 0) + value;
  data.txs.unshift({ id: newId(), userId, type: "credit", amount: value, key: "p8.tx.topup", params: {}, createdAt: Date.now() });
  write(data);
  return true;
}

// Moves money from one user to another and records both sides.
export function transfer(fromId, toId, amount, fromKey, toKey, params = {}) {
  const value = Number(amount);
  if (!(value > 0)) return false;
  const data = read();
  const now = Date.now();
  data.balances[fromId] = (data.balances[fromId] || 0) - value;
  data.balances[toId] = (data.balances[toId] || 0) + value;
  data.txs.unshift(
    { id: newId(), userId: fromId, type: "debit", amount: value, key: fromKey, params, createdAt: now },
    { id: newId(), userId: toId, type: "credit", amount: value, key: toKey, params, createdAt: now }
  );
  write(data);
  return true;
}
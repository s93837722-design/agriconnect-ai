import { supabase } from "../lib/supabase";

export const POINTS = { bid: 5, purchase: 50, sale: 50, booking: 10, rental: 30 };

export const LEVELS = [
  { key: "p8.rw.l.bronze", min: 0 },
  { key: "p8.rw.l.silver", min: 100 },
  { key: "p8.rw.l.gold", min: 300 },
  { key: "p8.rw.l.platinum", min: 600 },
];

// Points are now awarded by database functions. Kept as a no-op so the demo equipmentService still loads.
export function addPoints() {}

export async function getRewardHistory(userId) {
  const { data, error } = await supabase
    .from("points_ledger").select("*").eq("user_id", userId).order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data.map((r) => ({
    id: r.id,
    userId: r.user_id,
    points: r.points,
    key: r.note || r.event_type,
    createdAt: new Date(r.created_at).getTime(),
  }));
}

export async function getPoints(userId) {
  const { data } = await supabase.from("reward_accounts").select("balance").eq("user_id", userId).maybeSingle();
  return data ? Number(data.balance) : 0;
}

// Returns the current level and the next one (or null at the top).
export function getLevel(points) {
  let index = 0;
  LEVELS.forEach((l, i) => {
    if (points >= l.min) index = i;
  });
  return { current: LEVELS[index], next: LEVELS[index + 1] || null };
}

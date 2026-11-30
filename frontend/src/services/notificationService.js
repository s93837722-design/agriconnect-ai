import { supabase } from "../lib/supabase";

// The database stores plain text, and the pages show "key" when it has no translation.
export async function getNotifications(userId) {
  const { data, error } = await supabase
    .from("notifications").select("*").eq("user_id", userId).order("created_at", { ascending: false }).limit(100);
  if (error) throw new Error(error.message);
  return data.map((n) => ({
    id: n.id,
    userId: n.user_id,
    key: n.message ? `${n.title}: ${n.message}` : n.title,
    params: {},
    link: "",
    read: n.is_read,
    createdAt: new Date(n.created_at).getTime(),
  }));
}

export async function unreadCount(userId) {
  const { count } = await supabase
    .from("notifications").select("id", { count: "exact", head: true }).eq("user_id", userId).eq("is_read", false);
  return count || 0;
}

export async function markAllRead(userId) {
  await supabase.from("notifications").update({ is_read: true }).eq("user_id", userId).eq("is_read", false);
}

// Notifications are now created by database functions. Kept as a no-op so the demo equipmentService still loads.
export function addNotification() {
  return null;
}

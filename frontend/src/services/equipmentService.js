import { supabase } from "../lib/supabase";

function toItem(r) {
  const price = Number(r.price);
  const pct = Number(r.discount_percent);
  return {
    id: r.id,
    name: r.name,
    category: r.category,
    description: r.description || "",
    price,
    discountPercent: pct,
    finalPrice: Math.round(price * (1 - pct / 100) * 100) / 100,
    sponsor: r.sponsor || "",
    stock: Number(r.stock),
    imageUrl: r.image_url,
    createdAt: new Date(r.created_at).getTime(),
  };
}

export async function getEquipment() {
  const { data, error } = await supabase
    .from("equipment").select("*").eq("active", true).order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data.map(toItem);
}

export async function getEquipmentItem(id) {
  const { data, error } = await supabase.from("equipment").select("*").eq("id", id).maybeSingle();
  if (error || !data) return null;
  return toItem(data);
}

export async function getOrders(userId) {
  const { data, error } = await supabase
    .from("orders").select("*, equipment(name)").eq("buyer_id", userId).order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data.map((o) => ({
    id: o.id,
    name: o.equipment?.name || "Removed item",
    quantity: o.quantity,
    unitPrice: Number(o.unit_price),
    total: Number(o.total_amount),
    status: o.status,
    createdAt: new Date(o.created_at).getTime(),
  }));
}

// Returns the discount percent for a rewards code, or throws a readable error.
export async function checkCode(code) {
  const { data, error } = await supabase.rpc("validate_discount_code", { p_code: code });
  if (error) throw new Error(error.message);
  return Number(data);
}

// Returns { ok: true, orderId } or { ok: false, message }.
export async function placeOrder(equipmentId, quantity, code) {
  const { data, error } = await supabase.rpc("place_order", {
    p_equipment: equipmentId,
    p_quantity: Number(quantity),
    p_code: code && code.trim() ? code.trim() : null,
  });
  if (error) return { ok: false, message: error.message };
  return { ok: true, orderId: data };
}

import { supabase } from "../lib/supabase";
import { namesFor, quantitiesFor } from "./cropService";

export const MIN_STEP = 1;

async function toBids(rows) {
  const names = await namesFor(rows.map((r) => r.buyer_id));
  const kg = await quantitiesFor(rows.map((r) => r.listing_id));
  return rows.map((r) => ({
    id: r.id,
    cropId: r.listing_id,
    buyerId: r.buyer_id,
    buyerName: names[r.buyer_id] || "Buyer",
    amount: Math.round((Number(r.amount) * 100 / (kg[r.listing_id] || 100)) * 100) / 100,
    status: r.status,
    createdAt: new Date(r.created_at).getTime(),
    crop: r.listings?.crop_name,
  }));
}

// Active and accepted bids on one crop, highest first.
export async function getBidsForCrop(cropId) {
  const { data, error } = await supabase
    .from("bids").select("*").eq("listing_id", cropId).in("status", ["active", "accepted"])
    .order("amount", { ascending: false });
  if (error) throw new Error(error.message);
  return toBids(data);
}

export async function getHighestBid(cropId) {
  const bids = await getBidsForCrop(cropId);
  return bids[0] || null;
}

// Smallest amount a new bid may have, from the bids already loaded.
export function getMinBid(crop, bids = []) {
  const top = bids[0];
  return top ? top.amount + MIN_STEP : Math.ceil(crop.basePrice * 100) / 100;
}

export async function getBidsByBuyer(buyerId) {
  const { data, error } = await supabase
    .from("bids").select("*, listings(crop_name)").eq("buyer_id", buyerId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return toBids(data);
}

export async function getBidsForFarmer(farmerId) {
  const { data, error } = await supabase
    .from("bids").select("*, listings!inner(crop_name, farmer_id)").eq("listings.farmer_id", farmerId)
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return toBids(data);
}

// Returns { ok: true } or { ok: false, error, message }.
export async function placeBid(cropId, amount) {
  const value = Number(amount);
  if (!(value > 0)) return { ok: false, error: "invalid" };
  const kg = await quantitiesFor([cropId]);
  const total = Math.round(value * ((kg[cropId] || 100) / 100) * 100) / 100;
  const { data, error } = await supabase.rpc("place_bid", { p_listing: cropId, p_amount: total });
  if (error) return { ok: false, error: "db", message: error.message };
  return { ok: true, bidId: data };
}

// Throws an Error with a readable message if the database refuses.
export async function acceptBid(bidId) {
  const { error } = await supabase.rpc("accept_bid", { p_bid: bidId });
  if (error) throw new Error(error.message);
  return true;
}

// DEMO service. Member A will replace these functions with Supabase queries.
// Keep the same inputs and return shapes so no page needs to change.

import { getCrop, getCropsByFarmer, markSold } from "./cropService";
import { addNotification } from "./notificationService";
import { transfer } from "./walletService";
import { POINTS, addPoints } from "./rewardService";
import { timeLeft } from "../utils/format";

const KEY = "agriconnect_demo_bids";
export const MIN_STEP = 50;

function seed() {
  const now = Date.now();
  return [
    { id: "bid-seed-1", cropId: "seed-1", buyerId: "seed-buyer-1", buyerName: "Suresh Traders", amount: 2300, status: "active", createdAt: now - 5 * 3600000 },
    { id: "bid-seed-2", cropId: "seed-1", buyerId: "seed-buyer-2", buyerName: "Anita Agro Foods", amount: 2400, status: "active", createdAt: now - 3 * 3600000 },
    { id: "bid-seed-3", cropId: "seed-2", buyerId: "seed-buyer-1", buyerName: "Suresh Traders", amount: 49000, status: "active", createdAt: now - 4 * 3600000 },
    { id: "bid-seed-4", cropId: "seed-3", buyerId: "seed-buyer-3", buyerName: "Karnataka Feeds", amount: 2000, status: "active", createdAt: now - 2 * 3600000 },
  ];
}

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // fall through to seed data
  }
  const data = seed();
  write(data);
  return data;
}

function write(list) {
  try {
    localStorage.setItem(KEY, JSON.stringify(list));
  } catch {
    // Storage unavailable; changes last only for this session.
  }
}

// All bids on one crop, highest first.
export function getBidsForCrop(cropId) {
  return read()
    .filter((b) => b.cropId === cropId)
    .sort((a, b) => b.amount - a.amount || a.createdAt - b.createdAt);
}

export function getHighestBid(cropId) {
  return getBidsForCrop(cropId)[0] || null;
}

// Smallest amount a new bid may have.
export function getMinBid(crop) {
  const top = getHighestBid(crop.id);
  return top ? top.amount + MIN_STEP : crop.basePrice;
}

export function getBidsByBuyer(buyerId) {
  return read()
    .filter((b) => b.buyerId === buyerId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function getBidsForFarmer(farmerId) {
  const ids = getCropsByFarmer(farmerId).map((c) => c.id);
  return read()
    .filter((b) => ids.includes(b.cropId))
    .sort((a, b) => b.createdAt - a.createdAt);
}

// Returns { ok: true, bid } or { ok: false, error } where error is
// one of: notFound, closed, ended, invalid, low.
export function placeBid(cropId, amount, buyer) {
  const crop = getCrop(cropId);
  const value = Number(amount);
  if (!crop) return { ok: false, error: "notFound" };
  if (crop.status !== "active") return { ok: false, error: "closed" };
  if (timeLeft(crop.endsAt).ended) return { ok: false, error: "ended" };
  if (!(value > 0)) return { ok: false, error: "invalid" };
  if (value < getMinBid(crop)) return { ok: false, error: "low" };

  const previousTop = getHighestBid(cropId);

  const now = Date.now();
  const bid = {
    id: `bid-${now}`,
    cropId,
    buyerId: buyer.id,
    buyerName: buyer.name,
    amount: value,
    status: "active",
    createdAt: now,
  };
  write([bid, ...read()]);

  const link = `/marketplace/${cropId}`;
  addNotification(crop.farmerId, "p8.nt.newBid", { amount: value, crop: crop.crop }, link);
  if (previousTop && previousTop.buyerId !== buyer.id) {
    addNotification(previousTop.buyerId, "p8.nt.outbid", { amount: value, crop: crop.crop }, link);
  }
  addPoints(buyer.id, POINTS.bid, "p8.rw.bid");

  return { ok: true, bid };
}

// Farmer accepts one bid: it wins, all other bids on that crop lose,
// the crop is marked sold and the buyer pays the farmer (price x quantity).
// Returns true on success.
export function acceptBid(bidId, farmerId) {
  const all = read();
  const bid = all.find((b) => b.id === bidId);
  if (!bid) return false;
  const crop = getCrop(bid.cropId);
  if (!crop || crop.farmerId !== farmerId || crop.status !== "active") return false;

  write(
    all.map((b) => {
      if (b.cropId !== bid.cropId) return b;
      return { ...b, status: b.id === bidId ? "accepted" : "rejected" };
    })
  );
  markSold(crop.id, farmerId, bid);

  const link = `/marketplace/${crop.id}`;
  addNotification(bid.buyerId, "p8.nt.won", { amount: bid.amount, crop: crop.crop }, link);
  const losers = [
    ...new Set(all.filter((b) => b.cropId === bid.cropId && b.buyerId !== bid.buyerId).map((b) => b.buyerId)),
  ];
  losers.forEach((id) => addNotification(id, "p8.nt.lost", { crop: crop.crop }, link));
  addNotification(farmerId, "p8.nt.sold", { amount: bid.amount, crop: crop.crop, name: bid.buyerName }, link);

  transfer(bid.buyerId, farmerId, bid.amount * crop.quantity, "p8.tx.purchase", "p8.tx.saleCredit", { crop: crop.crop });
  addPoints(bid.buyerId, POINTS.purchase, "p8.rw.purchase");
  addPoints(farmerId, POINTS.sale, "p8.rw.sale");
  return true;
}
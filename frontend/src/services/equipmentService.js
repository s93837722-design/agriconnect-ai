// DEMO service. Member A will replace these functions with Supabase queries.
// Keep the same inputs and return shapes so no page needs to change.

import { addNotification } from "./notificationService";
import { transfer } from "./walletService";
import { POINTS, addPoints } from "./rewardService";

const EQ_KEY = "agriconnect_demo_equipment";
const BK_KEY = "agriconnect_demo_bookings";
const DAY = 86400000;
export const MAX_DAYS = 30;

// ---------- date helpers (dates are "YYYY-MM-DD" strings) ----------

export function dateString(ms) {
  const d = new Date(ms);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export const todayString = () => dateString(Date.now());

function dayStart(str) {
  return new Date(`${str}T00:00:00`).getTime();
}

export function bookingEnd(b) {
  return dayStart(b.startDate) + (b.days - 1) * DAY;
}

function overlaps(a, b) {
  return dayStart(a.startDate) <= bookingEnd(b) && dayStart(b.startDate) <= bookingEnd(a);
}

// Example: "5 Dec – 7 Dec"
export function formatRange(b) {
  const f = (ms) => new Date(ms).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
  return `${f(dayStart(b.startDate))} – ${f(bookingEnd(b))}`;
}

// ---------- storage ----------

function seedEquipment() {
  const now = Date.now();
  return [
    { id: "eq-seed-1", ownerId: "demo-farmer-1", ownerName: "Ramesh Gowda", type: "Tractor", model: "Mahindra 475 DI", pricePerDay: 1800, location: "Shivamogga, Karnataka", description: "47 HP tractor with driver. Diesel extra.", status: "available", createdAt: now - DAY },
    { id: "eq-seed-2", ownerId: "seed-farmer-2", ownerName: "Lakshmi Devi", type: "PowerTiller", model: "Kubota 9 HP", pricePerDay: 900, location: "Davanagere, Karnataka", description: "Good for small plots and paddy fields.", status: "available", createdAt: now - 2 * DAY },
    { id: "eq-seed-3", ownerId: "seed-farmer-3", ownerName: "Mahesh Kumar", type: "Harvester", model: "Combine harvester", pricePerDay: 6500, location: "Tumakuru, Karnataka", description: "Paddy and ragi harvesting. Operator included.", status: "available", createdAt: now - 3 * DAY },
    { id: "eq-seed-4", ownerId: "seed-farmer-4", ownerName: "Savitha B", type: "Sprayer", model: "Battery sprayer 16L", pricePerDay: 400, location: "Kolar, Karnataka", description: "Light battery sprayer, easy to carry.", status: "available", createdAt: now - 5 * 3600000 },
    { id: "eq-seed-5", ownerId: "seed-farmer-5", ownerName: "Basavaraj H", type: "WaterPump", model: "5 HP diesel pump", pricePerDay: 300, location: "Chitradurga, Karnataka", description: "Pump with 30 m pipe.", status: "available", createdAt: now - 8 * 3600000 },
    { id: "eq-seed-6", ownerId: "seed-farmer-2", ownerName: "Lakshmi Devi", type: "Rotavator", model: "6 feet rotavator", pricePerDay: 1200, location: "Davanagere, Karnataka", description: "Fits most tractors above 40 HP.", status: "available", createdAt: now - 12 * 3600000 },
  ];
}

function seedBookings() {
  const now = Date.now();
  return [
    { id: "bk-seed-1", equipmentId: "eq-seed-1", renterId: "seed-buyer-1", renterName: "Suresh Traders", startDate: dateString(now + 3 * DAY), days: 2, total: 3600, status: "pending", createdAt: now - 2 * 3600000 },
  ];
}

function readList(key, seed) {
  try {
    const raw = localStorage.getItem(key);
    if (raw) return JSON.parse(raw);
  } catch {
    // fall through to seed data
  }
  const data = seed();
  writeList(key, data);
  return data;
}

function writeList(key, list) {
  try {
    localStorage.setItem(key, JSON.stringify(list));
  } catch {
    // Storage unavailable; changes last only for this session.
  }
}

const readEquipment = () => readList(EQ_KEY, seedEquipment);
const readBookings = () => readList(BK_KEY, seedBookings);

// ---------- equipment ----------

export function getEquipment() {
  return readEquipment().sort((a, b) => b.createdAt - a.createdAt);
}

export function getEquipmentItem(id) {
  return readEquipment().find((e) => e.id === id) || null;
}

export function getEquipmentByOwner(ownerId) {
  return getEquipment().filter((e) => e.ownerId === ownerId);
}

export function addEquipment(values, owner) {
  const now = Date.now();
  const item = {
    id: `eq-${now}`,
    ownerId: owner.id,
    ownerName: owner.name,
    type: values.type,
    model: values.model.trim(),
    pricePerDay: Number(values.pricePerDay),
    location: values.location.trim(),
    description: values.description.trim(),
    status: "available",
    createdAt: now,
  };
  writeList(EQ_KEY, [item, ...readEquipment()]);
  return item;
}

// Removes the equipment and all of its bookings.
export function deleteEquipment(id, ownerId) {
  writeList(EQ_KEY, readEquipment().filter((e) => !(e.id === id && e.ownerId === ownerId)));
  const stillThere = readEquipment().some((e) => e.id === id);
  if (!stillThere) writeList(BK_KEY, readBookings().filter((b) => b.equipmentId !== id));
}

// ---------- bookings ----------

export function getBookingsForEquipment(equipmentId) {
  return readBookings()
    .filter((b) => b.equipmentId === equipmentId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function getBookingsByRenter(renterId) {
  return readBookings()
    .filter((b) => b.renterId === renterId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

// Returns { ok: true, booking } or { ok: false, error } where error is one of:
// notFound, own, date, days, past, busy.
export function requestBooking(equipmentId, startDate, days, renter) {
  const item = getEquipmentItem(equipmentId);
  const n = Number(days);
  if (!item) return { ok: false, error: "notFound" };
  if (item.ownerId === renter.id) return { ok: false, error: "own" };
  if (!startDate) return { ok: false, error: "date" };
  if (!Number.isInteger(n) || n < 1 || n > MAX_DAYS) return { ok: false, error: "days" };
  if (dayStart(startDate) < dayStart(todayString())) return { ok: false, error: "past" };

  const draft = { startDate, days: n };
  const clash = readBookings().some(
    (b) => b.equipmentId === equipmentId && b.status === "accepted" && overlaps(b, draft)
  );
  if (clash) return { ok: false, error: "busy" };

  const now = Date.now();
  const booking = {
    id: `bk-${now}`,
    equipmentId,
    renterId: renter.id,
    renterName: renter.name,
    startDate,
    days: n,
    total: item.pricePerDay * n,
    status: "pending",
    createdAt: now,
  };
  writeList(BK_KEY, [booking, ...readBookings()]);

  addNotification(item.ownerId, "p8.nt.bookReq", { name: renter.name, equipment: item.type }, `/equipment/${item.id}`);
  addPoints(renter.id, POINTS.booking, "p8.rw.booking");
  return { ok: true, booking };
}

// Owner accepts or declines a pending booking. Accepting also declines any
// other pending requests that overlap the same dates, and the renter pays
// the owner. Returns { ok: true } or { ok: false, error }.
export function respondBooking(bookingId, ownerId, accept) {
  const all = readBookings();
  const b = all.find((x) => x.id === bookingId);
  if (!b) return { ok: false, error: "notFound" };
  const item = getEquipmentItem(b.equipmentId);
  if (!item || item.ownerId !== ownerId || b.status !== "pending") {
    return { ok: false, error: "notFound" };
  }

  const link = `/equipment/${item.id}`;

  if (!accept) {
    writeList(BK_KEY, all.map((x) => (x.id === bookingId ? { ...x, status: "declined" } : x)));
    addNotification(b.renterId, "p8.nt.bookDeclined", { equipment: item.type }, link);
    return { ok: true };
  }

  const clash = all.some(
    (x) => x.id !== b.id && x.equipmentId === b.equipmentId && x.status === "accepted" && overlaps(x, b)
  );
  if (clash) return { ok: false, error: "busy" };

  const bumped = all.filter(
    (x) => x.id !== b.id && x.equipmentId === b.equipmentId && x.status === "pending" && overlaps(x, b)
  );

  writeList(
    BK_KEY,
    all.map((x) => {
      if (x.id === bookingId) return { ...x, status: "accepted" };
      if (bumped.some((y) => y.id === x.id)) return { ...x, status: "declined" };
      return x;
    })
  );

  addNotification(b.renterId, "p8.nt.bookAccepted", { equipment: item.type }, link);
  bumped.forEach((x) => addNotification(x.renterId, "p8.nt.bookDeclined", { equipment: item.type }, link));
  transfer(b.renterId, ownerId, b.total, "p8.tx.rentPaid", "p8.tx.rentReceived", { equipment: item.type });
  addPoints(ownerId, POINTS.rental, "p8.rw.rental");
  return { ok: true };
}
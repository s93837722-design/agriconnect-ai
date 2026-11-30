// DEMO service. Member A will replace these functions with Supabase queries.
// Keep the same inputs and return shapes so no page needs to change.

const KEY = "agriconnect_demo_crops";
const DAY = 86400000;

function seed() {
  const now = Date.now();
  return [
    { id: "seed-1", farmerId: "demo-farmer-1", farmerName: "Ramesh Gowda", crop: "Paddy", variety: "Sona Masuri", quantity: 50, basePrice: 2200, location: "Shivamogga, Karnataka", description: "Freshly harvested and well dried.", status: "active", createdAt: now - DAY, endsAt: now + 2 * DAY },
    { id: "seed-2", farmerId: "demo-farmer-1", farmerName: "Ramesh Gowda", crop: "Arecanut", variety: "Rashi", quantity: 20, basePrice: 48000, location: "Shivamogga, Karnataka", description: "Graded arecanut, low moisture.", status: "active", createdAt: now - 2 * DAY, endsAt: now + DAY },
    { id: "seed-3", farmerId: "seed-farmer-2", farmerName: "Lakshmi Devi", crop: "Maize", variety: "Hybrid", quantity: 80, basePrice: 1900, location: "Davanagere, Karnataka", description: "Clean maize, ready for pickup.", status: "active", createdAt: now - 3 * 3600000, endsAt: now + 3 * DAY },
    { id: "seed-4", farmerId: "seed-farmer-3", farmerName: "Mahesh Kumar", crop: "Ragi", variety: "Local", quantity: 35, basePrice: 3400, location: "Tumakuru, Karnataka", description: "Organic ragi from a small farm.", status: "active", createdAt: now - 5 * 3600000, endsAt: now + 2 * DAY },
    { id: "seed-5", farmerId: "seed-farmer-4", farmerName: "Savitha B", crop: "Tomato", variety: "Hybrid", quantity: 15, basePrice: 1500, location: "Kolar, Karnataka", description: "Fresh tomatoes, harvested this morning.", status: "active", createdAt: now - 3600000, endsAt: now + 12 * 3600000 },
    { id: "seed-6", farmerId: "seed-farmer-5", farmerName: "Basavaraj H", crop: "Turmeric", variety: "Salem", quantity: 12, basePrice: 9500, location: "Chitradurga, Karnataka", description: "Sun-dried turmeric fingers.", status: "active", createdAt: now - 6 * 3600000, endsAt: now + 4 * DAY },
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

export function getCrops() {
  return read().sort((a, b) => b.createdAt - a.createdAt);
}

export function getCrop(id) {
  return read().find((c) => c.id === id) || null;
}

export function getCropsByFarmer(farmerId) {
  return getCrops().filter((c) => c.farmerId === farmerId);
}

export function addCrop(values, farmer) {
  const now = Date.now();
  const crop = {
    id: `crop-${now}`,
    farmerId: farmer.id,
    farmerName: farmer.name,
    crop: values.crop,
    variety: values.variety.trim(),
    quantity: Number(values.quantity),
    basePrice: Number(values.basePrice),
    location: values.location.trim(),
    description: values.description.trim(),
    status: "active",
    createdAt: now,
    endsAt: now + 3 * DAY,
  };
  write([crop, ...read()]);
  return crop;
}

export function deleteCrop(id, farmerId) {
  write(read().filter((c) => !(c.id === id && c.farmerId === farmerId)));
}

// Called when a farmer accepts a bid. The crop leaves the marketplace.
export function markSold(id, farmerId, bid) {
  write(
    read().map((c) =>
      c.id === id && c.farmerId === farmerId
        ? { ...c, status: "sold", soldTo: bid.buyerName, soldPrice: bid.amount }
        : c
    )
  );
}
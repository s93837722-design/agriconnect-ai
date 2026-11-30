import { supabase } from "../lib/supabase";

const DAY = 86400000;
const STATUS = { open: "active", sold: "sold", cancelled: "cancelled" };

// { userId: full name } for a list of user ids.
export async function namesFor(ids) {
  const unique = [...new Set(ids.filter(Boolean))];
  if (!unique.length) return {};
  const { data } = await supabase.from("public_profiles").select("id, full_name").in("id", unique);
  return Object.fromEntries((data || []).map((p) => [p.id, p.full_name]));
}

// { listingId: quantity in kg } for a list of listing ids.
export async function quantitiesFor(ids) {
  const unique = [...new Set(ids.filter(Boolean))];
  if (!unique.length) return {};
  const { data } = await supabase.from("listings").select("id, quantity").in("id", unique);
  return Object.fromEntries((data || []).map((r) => [r.id, Number(r.quantity)]));
}

function toCrop(r, names) {
  const created = new Date(r.created_at).getTime();
  return {
    id: r.id,
    farmerId: r.farmer_id,
    farmerName: names[r.farmer_id] || "Farmer",
    crop: r.crop_name,
    variety: r.quality || "",
    quantity: Number(r.quantity) / 100,
    basePrice: Math.round((Number(r.min_price) * 100 / Number(r.quantity)) * 100) / 100,
    location: r.location || "",
    description: r.description || "",
    imageUrl: r.image_url,
    status: STATUS[r.status] || r.status,
    createdAt: created,
    endsAt: created + 30 * DAY,
  };
}

async function toCrops(rows) {
  const names = await namesFor(rows.map((r) => r.farmer_id));
  return rows.map((r) => toCrop(r, names));
}

export async function getCrops() {
  const { data, error } = await supabase
    .from("listings").select("*").eq("status", "open").order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return toCrops(data);
}

export async function getCrop(id) {
  const { data, error } = await supabase.from("listings").select("*").eq("id", id).maybeSingle();
  if (error || !data) return null;
  const [crop] = await toCrops([data]);
  if (crop.status === "sold") {
    const { data: won } = await supabase
      .from("bids").select("amount, buyer_id").eq("listing_id", id).eq("status", "accepted").maybeSingle();
    if (won) {
      const n = await namesFor([won.buyer_id]);
      crop.soldTo = n[won.buyer_id] || "Buyer";
      crop.soldPrice = Math.round((Number(won.amount) / crop.quantity) * 100) / 100;
    }
  }
  return crop;
}

export async function getCropsByFarmer(farmerId) {
  const { data, error } = await supabase
    .from("listings").select("*").eq("farmer_id", farmerId).neq("status", "cancelled")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return toCrops(data);
}

export async function addCrop(values, farmer) {
  const qtl = Number(values.quantity);
  const total = Math.round(Number(values.basePrice) * qtl * 100) / 100;
  const { data, error } = await supabase
    .from("listings")
    .insert({
      farmer_id: farmer.id,
      crop_name: values.crop,
      quality: values.variety.trim() || null,
      quantity: qtl * 100,
      unit: "kg",
      location: values.location.trim(),
      min_price: total,
      expected_price: total,
      description: values.description.trim() || null,
    })
    .select()
    .single();
  if (error) throw new Error(error.message);
  const [crop] = await toCrops([data]);
  return crop;
}

// Listings cannot be deleted, so this cancels the listing.
export async function deleteCrop(id) {
  const { error } = await supabase.rpc("cancel_listing", { p_listing: id });
  if (error) throw new Error(error.message);
}

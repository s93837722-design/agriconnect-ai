import { supabase } from "../lib/supabase";

const LANG_TO_CODE = { English: "en", Kannada: "kn", Hindi: "hi", Tamil: "ta", Telugu: "te" };
const CODE_TO_LANG = Object.fromEntries(Object.entries(LANG_TO_CODE).map(([k, v]) => [v, k]));

// Demo accounts exist in Supabase. Check the password that works for you (api.md says Test@1234).
const DEMO_PASSWORD = "Test@1234";
const DEMO_EMAILS = {
  farmer: "ramesh.farmer@example.com",
  buyer: "malnad.buyer@example.com",
};

// "Village, district" -> { village, district }. One word is treated as the district.
function splitLocation(location = "") {
  const parts = location.split(",").map((s) => s.trim()).filter(Boolean);
  if (parts.length >= 2) return { village: parts[0], district: parts[1] };
  return { village: null, district: parts[0] || null };
}

// Database row -> the user object the pages already expect.
function toUser(profile, email) {
  return {
    id: profile.id,
    role: profile.role,
    name: profile.full_name || "",
    phone: profile.phone || "",
    email,
    location: [profile.village, profile.district].filter(Boolean).join(", "),
    language: CODE_TO_LANG[profile.preferred_language] || "English",
    crops: profile.crops || [],
    kyc: profile.kyc_status,
  };
}

async function loadUser(authUser) {
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", authUser.id)
    .single();
  if (error) throw new Error(error.message);
  return toUser(data, authUser.email);
}

// Returns the logged-in user, or null if there is no session.
export async function getCurrentUser() {
  const { data } = await supabase.auth.getSession();
  const authUser = data.session?.user;
  if (!authUser) return null;
  return loadUser(authUser);
}

export async function signUp(values) {
  const { village, district } = splitLocation(values.location);
  const { data, error } = await supabase.auth.signUp({
    email: values.email.trim().toLowerCase(),
    password: values.password,
    options: {
      data: {
        role: values.role,
        full_name: values.name.trim(),
        phone: values.phone.trim(),
        preferred_language: LANG_TO_CODE[values.language] || "en",
      },
    },
  });
  if (error) throw new Error(error.message);
  if (!data.session) {
    throw new Error("Account created. Confirm your email, then log in.");
  }

  // Location is not part of the signup trigger, so save it on the profile.
  const { error: updateError } = await supabase
    .from("profiles")
    .update({ village, district })
    .eq("id", data.user.id);
  if (updateError) console.error("Could not save location:", updateError.message);

  return loadUser(data.user);
}

export async function logIn({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error) throw new Error(error.message);
  return loadUser(data.user);
}

export async function demoLogin(role) {
  return logIn({ email: DEMO_EMAILS[role], password: DEMO_PASSWORD });
}

export async function signOut() {
  await supabase.auth.signOut();
}

// Saves profile edits to the database.
export async function updateAccount(updated) {
  const { village, district } = splitLocation(updated.location);
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: updated.name,
      phone: updated.phone,
      village,
      district,
      preferred_language: LANG_TO_CODE[updated.language] || "en",
      crops: updated.crops || [],
    })
    .eq("id", updated.id);
  if (error) console.error("Profile update failed:", error.message);
}

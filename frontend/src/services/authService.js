// DEMO service. Member A will replace the bodies of signUp, logIn and updateAccount
// with Supabase calls. Keep the same inputs and return shape so no page needs to change.
// Passwords are NOT stored here.

const ACCOUNTS_KEY = "agriconnect_demo_accounts";

function readAccounts() {
  try {
    return JSON.parse(localStorage.getItem(ACCOUNTS_KEY)) || [];
  } catch {
    return [];
  }
}

export async function signUp(values) {
  const accounts = readAccounts();
  const email = values.email.trim().toLowerCase();
  if (accounts.some((a) => a.email === email)) {
    throw new Error("An account with this email already exists.");
  }
  const user = {
    id: `local-${Date.now()}`,
    role: values.role,
    name: values.name.trim(),
    phone: values.phone.trim(),
    email,
    location: values.location.trim(),
    language: values.language,
    crops: [],
  };
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify([...accounts, user]));
  return user;
}

export async function logIn({ email }) {
  const found = readAccounts().find((a) => a.email === email.trim().toLowerCase());
  if (!found) throw new Error("No account found. Please sign up first.");
  return found;
}

// Saves profile edits so they survive logout and login. Demo users are not in the list, so they are skipped.
export function updateAccount(updated) {
  const accounts = readAccounts();
  if (!accounts.some((a) => a.id === updated.id)) return;
  localStorage.setItem(
    ACCOUNTS_KEY,
    JSON.stringify(accounts.map((a) => (a.id === updated.id ? updated : a)))
  );
}
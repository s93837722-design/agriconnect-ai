import { supabase } from "../lib/supabase";

const CREDIT = ["topup", "refund", "release"];
const LABEL = { topup: "Wallet top-up", hold: "Held for bid", release: "Hold released", debit: "Payment", refund: "Refund" };

// Available balance = balance minus money held for bids.
export async function getBalance(userId) {
  const { data } = await supabase.from("wallets").select("balance, locked_balance").eq("user_id", userId).maybeSingle();
  return data ? Number(data.balance) - Number(data.locked_balance) : 0;
}

export async function getTransactions(userId) {
  const { data, error } = await supabase
    .from("wallet_transactions").select("*").eq("user_id", userId).order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return data.map((x) => ({
    id: x.id,
    userId: x.user_id,
    type: CREDIT.includes(x.type) ? "credit" : "debit",
    amount: Number(x.amount),
    key: x.note || LABEL[x.type] || x.type,
    params: {},
    createdAt: new Date(x.created_at).getTime(),
  }));
}

// Sandbox top-up. Only buyers have a wallet, so a farmer gets an error message.
export async function addMoney(userId, amount) {
  const value = Number(amount);
  if (!(value > 0)) return false;
  const { error } = await supabase.rpc("wallet_demo_topup", { p_amount: value });
  if (error) throw new Error(error.message);
  return true;
}

// Money now moves only inside database functions (place_bid, accept_bid).
// Kept as a no-op so the demo equipmentService still loads.
export function transfer() {
  return false;
}

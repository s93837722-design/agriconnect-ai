export const formatINR = (n) => "₹" + Number(n).toLocaleString("en-IN");

export function timeLeft(endsAt) {
  const ms = endsAt - Date.now();
  if (ms <= 0) return { ended: true, days: 0, hours: 0 };
  const hours = Math.floor(ms / 3600000);
  return { ended: false, days: Math.floor(hours / 24), hours: hours % 24 };
}
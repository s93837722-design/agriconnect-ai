// DEMO data. Sample prices per quintal for the last 6 months (oldest first).
// Member A can replace this with real mandi prices later.

export const CROPS = [
  { name: "Paddy", prices: [2150, 2180, 2210, 2260, 2300, 2340], aliases: ["paddy", "rice", "ಭತ್ತ", "ಅಕ್ಕಿ", "धान", "चावल"] },
  { name: "Ragi", prices: [3600, 3650, 3720, 3700, 3760, 3790], aliases: ["ragi", "ರಾಗಿ", "रागी"] },
  { name: "Maize", prices: [2050, 2000, 1980, 2040, 2110, 2160], aliases: ["maize", "corn", "ಮೆಕ್ಕೆಜೋಳ", "मक्का"] },
  { name: "Tomato", prices: [1800, 2600, 3400, 2800, 2200, 1900], aliases: ["tomato", "tomatoes", "ಟೊಮೆಟೊ", "ಟೊಮ್ಯಾಟೊ", "टमाटर"] },
  { name: "Onion", prices: [1900, 2100, 2500, 2900, 2700, 2400], aliases: ["onion", "onions", "ಈರುಳ್ಳಿ", "प्याज"] },
  { name: "Cotton", prices: [6800, 6900, 7000, 7150, 7100, 7250], aliases: ["cotton", "ಹತ್ತಿ", "कपास"] },
];

const pct = (a, b) => ((a - b) / b) * 100;

// monthChange: latest vs last month. recent: latest vs 3 months ago.
export function analyse(prices) {
  const n = prices.length;
  const latest = prices[n - 1];
  const monthChange = pct(latest, prices[n - 2]);
  const recent = pct(latest, prices[n - 4]);
  const trend = recent > 3 ? "rising" : recent < -3 ? "falling" : "steady";
  return {
    latest,
    monthChange,
    recent,
    trend,
    high: Math.max(...prices),
    low: Math.min(...prices),
    avg: Math.round(prices.reduce((s, p) => s + p, 0) / n),
  };
}

export const fmtPct = (n) => (n > 0 ? "+" : "") + n.toFixed(1) + "%";

// Short month names for the last `count` months, in the given locale.
export function monthLabels(locale, count = 6) {
  const now = new Date();
  return Array.from({ length: count }, (_, i) =>
    new Date(now.getFullYear(), now.getMonth() - (count - 1 - i), 1).toLocaleDateString(locale, { month: "short" })
  );
}
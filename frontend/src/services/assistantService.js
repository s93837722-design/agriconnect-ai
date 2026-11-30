// DEMO assistant. It matches keywords and answers from sample data.
// Member A can replace answer() with a call to a real AI backend.
// Never put an AI API key in frontend code.

import { CROPS, analyse, fmtPct } from "../data/marketPrices";

const PRICE = ["price", "prices", "rate", "cost", "ಬೆಲೆ", "ದರ", "भाव", "कीमत", "दाम", "मूल्य"];
const SELL = ["sell", "selling", "ಮಾರ", "बेच"];
const BID = ["bid", "bids", "ಬಿಡ್", "बोली"];
const WALLET = ["wallet", "money", "payment", "ವಾಲೆಟ್", "ಹಣ", "वॉलेट", "पैसे", "पैसा"];
const REWARD = ["reward", "rewards", "point", "points", "ಬಹುಮಾನ", "ಪಾಯಿಂಟ್", "रिवॉर्ड", "पॉइंट"];
const EQUIP = ["equipment", "tractor", "rent", "rental", "machine", "ಯಂತ್ರ", "ಬಾಡಿಗೆ", "ಟ್ರ್ಯಾಕ್ಟರ್", "उपकरण", "किराय", "ट्रैक्टर"];
const LIST = ["list", "post", "crop", "crops", "ಬೆಳೆ", "ಪಟ್ಟಿ", "फसल", "लिस्ट"];
const HELLO = ["hello", "hi", "hey", "ನಮಸ್ಕಾರ", "नमस्ते"];

// English words must match whole words; other scripts match anywhere.
function hit(text, words, list) {
  return list.some((w) => (/^[a-z ]+$/.test(w) ? words.includes(w) : text.includes(w)));
}

// Returns { key, params } so the page can translate it in any language.
export function answer(question) {
  const text = question.toLowerCase();
  const words = text.replace(/[?.!,]/g, " ").split(/\s+/).filter(Boolean);
  const crop = CROPS.find((c) => hit(text, words, c.aliases));
  const stats = crop ? analyse(crop.prices) : null;

  if (crop && hit(text, words, SELL)) {
    return { key: `p9.ai.sell.${stats.trend}`, params: { crop: crop.name, change: fmtPct(stats.recent) } };
  }
  if (crop) {
    return { key: "p9.ai.price", params: { crop: crop.name, amount: stats.latest, change: fmtPct(stats.monthChange) } };
  }
  if (hit(text, words, PRICE)) return { key: "p9.ai.askCrop", params: {} };
  if (hit(text, words, BID)) return { key: "p9.ai.bid", params: {} };
  if (hit(text, words, WALLET)) return { key: "p9.ai.wallet", params: {} };
  if (hit(text, words, REWARD)) return { key: "p9.ai.reward", params: {} };
  if (hit(text, words, EQUIP)) return { key: "p9.ai.equipment", params: {} };
  if (hit(text, words, LIST) || hit(text, words, SELL)) return { key: "p9.ai.list", params: {} };
  if (hit(text, words, HELLO)) return { key: "p9.ai.hello", params: {} };
  return { key: "p9.ai.fallback", params: {} };
}
import { formatINR } from "./format";
import { typeLabel } from "../data/equipmentOptions";

// Translates a key and fills its {placeholders}.
// crop and equipment names are translated, amounts are formatted as rupees.
export function renderMessage(t, key, params = {}) {
  let text = t(key);
  Object.entries(params).forEach(([name, raw]) => {
    let value = raw;
    if (name === "crop") {
      const cropKey = `crop.${raw}`;
      value = t(cropKey) === cropKey ? raw : t(cropKey);
    } else if (name === "equipment") {
      value = typeLabel(t, raw);
    } else if (name === "amount") {
      value = formatINR(raw);
    }
    text = text.split(`{${name}}`).join(value);
  });
  return text;
}
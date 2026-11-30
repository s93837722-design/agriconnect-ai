export const equipmentOptions = [
  "Tractor", "PowerTiller", "Rotavator", "Cultivator", "Harvester",
  "Thresher", "Seeder", "Sprayer", "WaterPump", "Trailer",
];

// Translated name of an equipment type (falls back to the raw type).
export function typeLabel(t, type) {
  const key = `eq.type.${type}`;
  return t(key) === key ? type : t(key);
}
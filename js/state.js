import { CACHE_TTL_MS, DEFAULT_LOCATION } from "./config.js";

const KEY = "luster_weather_v2";

export function loadState() {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || "null");
    return {
      unit: raw?.unit === "F" ? "F" : "C",
      location: raw?.location ?? DEFAULT_LOCATION,
      cache: raw?.cache ?? null,
    };
  } catch {
    return { unit: "C", location: DEFAULT_LOCATION, cache: null };
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in restricted WebViews
  }
}

export function isCacheFresh(cache) {
  return Boolean(cache && Date.now() - cache.savedAt < CACHE_TTL_MS);
}

export function formatTemp(cValue, unit) {
  if (typeof cValue !== "number" || Number.isNaN(cValue)) return "--°";
  const val = unit === "F" ? (cValue * 9) / 5 + 32 : cValue;
  return `${Math.round(val)}°`;
}

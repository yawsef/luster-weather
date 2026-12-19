import { DEFAULT_LOCATION, MAX_SPLASH_MS, MIN_SPLASH_MS } from "./config.js";
import { fetchForecast, reverseGeocode, searchCities } from "./api.js";
import { isCacheFresh, loadState, saveState } from "./state.js";
import { startWeatherCanvas } from "./canvas.js";
import { renderWeather, setBanner } from "./ui.js";

const state = loadState();
const splashStart = Date.now();
let splashTimer = null;

function showSplash(statusText = "Calibrating atmosphere…") {
  const splash = document.getElementById("splash-screen");
  const bar = document.getElementById("splash-bar");
  document.getElementById("splash-status").textContent = statusText;
  splash.classList.remove("is-hiding");
  bar.style.transition = "none";
  bar.style.width = "0%";
  requestAnimationFrame(() => {
    bar.style.transition = `width ${MIN_SPLASH_MS - 200}ms ease`;
    bar.style.width = "100%";
  });
}

function hideSplash() {
  const splash = document.getElementById("splash-screen");
  if (!splash || splash.classList.contains("is-hiding")) return;
  const remaining = Math.max(0, MIN_SPLASH_MS - (Date.now() - splashStart));
  clearTimeout(splashTimer);
  splashTimer = setTimeout(() => splash.classList.add("is-hiding"), remaining);
}

async function syncWeather({ useCache = true } = {}) {
  if (useCache && isCacheFresh(state.cache)) {
    renderWeather(state, state.cache.data);
  }
  try {
    const data = await fetchForecast(state.location.lat, state.location.lon);
    state.cache = { savedAt: Date.now(), data };
    saveState(state);
    renderWeather(state, data);
    setBanner("");
  } catch {
    if (state.cache?.data) {
      renderWeather(state, state.cache.data);
      setBanner("Showing cached forecast — network unavailable.");
    } else {
      setBanner("Couldn't load weather right now. Check connection and retry.");
    }
  } finally {
    hideSplash();
  }
}

function detectGps() {
  if (!navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition(
    async (pos) => {
      const { latitude: lat, longitude: lon } = pos.coords;
      const geo = await reverseGeocode(lat, lon);
      state.location = { lat, lon, ...(geo ?? { name: "Current Location", region: "" }) };
      saveState(state);
      syncWeather({ useCache: false });
    },
    () => {
      setBanner(`Location off — showing ${DEFAULT_LOCATION.name}, ${DEFAULT_LOCATION.region}.`);
    },
    { enableHighAccuracy: false, timeout: 6000, maximumAge: 300000 }
  );
}

startWeatherCanvas(document.getElementById("weather-canvas"));
showSplash();
setTimeout(hideSplash, MAX_SPLASH_MS);

document.getElementById("unit-toggle").addEventListener("click", () => {
  state.unit = state.unit === "C" ? "F" : "C";
  saveState(state);
  if (state.cache?.data) renderWeather(state, state.cache.data);
});

document.getElementById("gps-btn").addEventListener("click", detectGps);
document.getElementById("replay-splash").addEventListener("click", () => {
  showSplash("Replaying LUSTER intro…");
  setTimeout(() => document.getElementById("splash-screen").classList.add("is-hiding"), MIN_SPLASH_MS);
});

// Modal search (triggered by top location pill)
const searchModal = document.getElementById("search-modal");
const searchInput = document.getElementById("search-input");
const searchResults = document.getElementById("search-results");
document.getElementById("open-search").addEventListener("click", () => {
  searchModal.showModal();
  searchInput.focus();
});
document.getElementById("close-search").addEventListener("click", () => searchModal.close());

let debounceId = 0;
searchInput.addEventListener("input", () => {
  clearTimeout(debounceId);
  const q = searchInput.value.trim();
  if (q.length < 2) return (searchResults.innerHTML = "");
  debounceId = setTimeout(async () => {
    const hits = await searchCities(q).catch(() => []);
    searchResults.innerHTML = hits
      .map((h, i) => `<li><button type="button" data-i="${i}">${h.name}, ${h.admin1 ?? h.country ?? ""}</button></li>`)
      .join("");
    searchResults.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        const hit = hits[Number(btn.dataset.i)];
        state.location = {
          name: hit.name,
          region: hit.admin1 ?? hit.country ?? "",
          lat: hit.latitude,
          lon: hit.longitude,
        };
        saveState(state);
        searchModal.close();
        syncWeather({ useCache: false });
      });
    });
  }, 250);
});

// Separate inline city search bar
const inlineInput = document.getElementById("inline-search-input");
const inlineResults = document.getElementById("inline-search-results");
const inlineClear = document.getElementById("inline-search-clear");

let inlineDebounce = 0;

function closeInlineResults() {
  if (!inlineResults) return;
  inlineResults.hidden = true;
  inlineResults.innerHTML = "";
}

inlineInput?.addEventListener("input", () => {
  clearTimeout(inlineDebounce);
  const q = inlineInput.value.trim();
  inlineClear.hidden = q.length === 0;
  if (q.length < 2) {
    closeInlineResults();
    return;
  }

  inlineDebounce = setTimeout(async () => {
    const hits = await searchCities(q).catch(() => []);
    if (!hits.length) {
      inlineResults.innerHTML = `<li class="muted" style="padding:10px 12px;font-size:0.86rem;">No cities found</li>`;
      inlineResults.hidden = false;
      return;
    }
    inlineResults.innerHTML = hits
      .map(
        (h, i) => `
        <li>
          <button type="button" data-i="${i}">
            <span>${h.name}</span>
            <span class="muted" style="font-size:0.8rem;">${h.admin1 ?? h.country ?? ""}</span>
          </button>
        </li>`
      )
      .join("");
    inlineResults.hidden = false;

    inlineResults.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("click", () => {
        const hit = hits[Number(btn.dataset.i)];
        state.location = {
          name: hit.name,
          region: hit.admin1 ?? hit.country ?? "",
          lat: hit.latitude,
          lon: hit.longitude,
        };
        saveState(state);
        inlineInput.value = "";
        inlineClear.hidden = true;
        closeInlineResults();
        syncWeather({ useCache: false });
      });
    });
  }, 250);
});

inlineClear?.addEventListener("click", () => {
  inlineInput.value = "";
  inlineClear.hidden = true;
  closeInlineResults();
  inlineInput.focus();
});

document.addEventListener("click", (e) => {
  if (!e.target.closest(".search-bar-wrap")) closeInlineResults();
});

const termsModal = document.getElementById("terms-modal");
document.getElementById("open-terms").addEventListener("click", () => termsModal.showModal());
document.getElementById("close-terms").addEventListener("click", () => termsModal.close());

syncWeather();
detectGps();

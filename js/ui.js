import { formatTemp } from "./state.js";
import { renderHourlyChart } from "./charts.js";

const WMO = {
  0: "Clear Sky", 1: "Mainly Clear", 2: "Partly Cloudy", 3: "Overcast",
  45: "Fog", 51: "Light Drizzle", 61: "Rain", 71: "Snow", 95: "Thunderstorm",
};

export function renderWeather(state, data) {
  const { location, unit } = state;
  document.getElementById("city-name").textContent = location.name;
  document.getElementById("region-name").textContent = location.region;
  document.getElementById("unit-toggle").textContent = `°${unit}`;

  const cur = data.current;
  document.getElementById("condition-text").textContent = WMO[cur.weather_code] ?? "Conditions";
  document.getElementById("temp-hero").textContent = formatTemp(cur.temperature_2m, unit);
  document.getElementById("hi-lo").textContent =
    `H: ${formatTemp(data.daily.temperature_2m_max[0], unit)} · L: ${formatTemp(data.daily.temperature_2m_min[0], unit)}`;
  document.getElementById("sync-label").textContent = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  renderHourlyChart(document.getElementById("hourly-chart"), data.hourly.time, data.hourly.temperature_2m, unit);

  const strip = document.getElementById("hourly-strip");
  strip.innerHTML = data.hourly.time.slice(0, 12).map((t, i) => `
    <div class="hour-item">
      <div class="muted mono">${new Date(t).getHours()}:00</div>
      <div class="mono">${formatTemp(data.hourly.temperature_2m[i], unit)}</div>
      <div class="muted mono">${data.hourly.precipitation_probability[i] ?? 0}%</div>
    </div>
  `).join("");

  const daily = document.getElementById("daily-list");
  daily.innerHTML = data.daily.time.map((d, i) => `
    <div class="daily-row">
      <span>${new Date(d).toLocaleDateString([], { weekday: "short" })}</span>
      <span class="muted mono">${WMO[data.daily.weather_code[i]] ?? ""}</span>
      <span class="mono">${formatTemp(data.daily.temperature_2m_min[i], unit)} / ${formatTemp(data.daily.temperature_2m_max[i], unit)}</span>
    </div>
  `).join("");

  document.getElementById("bento-grid").innerHTML = [
    ["Feels Like", formatTemp(cur.apparent_temperature, unit)],
    ["Humidity", `${cur.relative_humidity_2m}%`],
    ["Wind", `${Math.round(cur.wind_speed_10m)} km/h`],
    ["Pressure", `${Math.round(cur.surface_pressure)} hPa`],
    ["UV Max", data.daily.uv_index_max[0] ?? "—"],
    ["Sunset", (data.daily.sunset[0] ?? "").slice(11, 16) || "—"],
  ].map(([label, val]) => `
    <article class="bento-tile">
      <div class="bento-label">${label}</div>
      <div class="bento-val mono">${val}</div>
    </article>
  `).join("");
}

export function setBanner(message = "") {
  const el = document.getElementById("status-banner");
  el.textContent = message;
  el.hidden = !message;
}

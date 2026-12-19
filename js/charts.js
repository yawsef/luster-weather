export function renderHourlyChart(container, times, tempsC, unit) {
  const sliceTimes = times.slice(0, 12);
  const sliceTemps = tempsC.slice(0, 12).map((t) => (unit === "F" ? (t * 9) / 5 + 32 : t));
  if (!sliceTemps.length) return;

  const min = Math.min(...sliceTemps);
  const max = Math.max(...sliceTemps);
  const span = Math.max(1, max - min);
  const width = 440;
  const height = 64;

  const points = sliceTemps
    .map((t, i) => {
      const x = (i / Math.max(1, sliceTemps.length - 1)) * (width - 24) + 12;
      const y = height - 10 - ((t - min) / span) * (height - 22);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");

  container.innerHTML = `
    <svg viewBox="0 0 ${width} ${height}" width="100%" height="${height}" role="img" aria-label="Temperature trend">
      <polyline fill="none" stroke="#38bdf8" stroke-width="2.5" stroke-linecap="round" points="${points}" />
    </svg>`;
  container.dataset.hours = JSON.stringify(sliceTimes);
}

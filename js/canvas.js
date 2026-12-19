export function startWeatherCanvas(canvas) {
  const ctx = canvas.getContext("2d");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const drops = Array.from({ length: reduced ? 0 : 28 }, () => ({
    x: Math.random(),
    y: Math.random(),
    speed: 0.0012 + Math.random() * 0.0016,
    radius: 1 + Math.random() * 1.6,
  }));

  let rafId = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(innerWidth * dpr);
    canvas.height = Math.floor(innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function frame() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    ctx.fillStyle = "rgba(226, 232, 240, 0.25)";
    for (const d of drops) {
      d.y = (d.y + d.speed) % 1;
      ctx.beginPath();
      ctx.arc(d.x * innerWidth, d.y * innerHeight, d.radius, 0, Math.PI * 2);
      ctx.fill();
    }
    if (!document.hidden && drops.length) rafId = requestAnimationFrame(frame);
  }

  resize();
  addEventListener("resize", resize);
  document.addEventListener("visibilitychange", () => {
    cancelAnimationFrame(rafId);
    if (!document.hidden) rafId = requestAnimationFrame(frame);
  });
  if (!document.hidden && drops.length) rafId = requestAnimationFrame(frame);
}

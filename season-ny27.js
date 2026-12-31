/* SIGNA 2027 New Year season. Ends at midnight KST on February 1. */
(() => {
  "use strict";
  const start = Date.parse("2026-12-26T00:00:00+09:00");
  const end = Date.parse("2027-02-01T00:00:00+09:00");
  const now = Date.now();
  if (now < start || now >= end) return;
  const main = document.querySelector("main");
  if (!main || document.querySelector(".signa-ny27")) return;
  const greetings = {
    en: "Happy New Year!",
    ko: "새해 복 많이 받으세요!",
    ja: "新年おめでとうございます！",
    "zh-hans": "新年快乐！",
    "es-419": "¡Feliz Año Nuevo!",
    "pt-br": "Feliz Ano-Novo!",
    fr: "Bonne année !",
    de: "Frohes neues Jahr!"
  };
  const language = document.documentElement.lang.toLowerCase();
  const banner = document.createElement("div");
  const home = !!main.querySelector(":scope > .hero");
  banner.className = "signa-ny27 " + (home ? "signa-ny27-home" : "signa-ny27-article");
  const inner = document.createElement("div");
  inner.className = "signa-ny27-inner";
  const year = document.createElement("span");
  year.className = "signa-ny27-year";
  year.textContent = "2027";
  const greeting = document.createElement("span");
  greeting.className = "signa-ny27-greeting";
  greeting.textContent = greetings[language] || greetings.en;
  inner.append(year, greeting);
  banner.append(inner);
  main.before(banner);
  document.documentElement.classList.add("signa-ny27-active");
  function checkEnd() {
    const remaining = end - Date.now();
    if (remaining <= 0) {
      banner.remove();
      document.documentElement.classList.remove("signa-ny27-active");
    } else {
      window.setTimeout(checkEnd, Math.min(remaining, 86400000));
    }
  }
  checkEnd();

  // A short welcome on the homepage only, independent of the seasonal banner.
  // Korea time (global campaign window); never interrupts navigation or scrolling.
  const fireworksStart = Date.parse("2026-12-31T00:00:00+09:00");
  const fireworksEnd = Date.parse("2027-01-08T00:00:00+09:00");
  if (!home || now < fireworksStart || now >= fireworksEnd || document.hidden ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const seenKey = "signa-ny27-fireworks-v1";
  try {
    if (sessionStorage.getItem(seenKey)) return;
  } catch (_) { /* Storage may be unavailable in private browsing. */ }

  const canvas = document.createElement("canvas");
  canvas.setAttribute("aria-hidden", "true");
  canvas.className = "signa-ny27-fireworks";
  Object.assign(canvas.style, {
    position: "fixed", inset: "0 auto auto 0", width: "100%",
    height: "min(100dvh, 820px)", zIndex: "1000", pointerEvents: "none",
    display: "block"
  });
  const ctx = canvas.getContext("2d");
  if (!ctx) return;
  document.body.append(canvas);
  try { sessionStorage.setItem(seenKey, "1"); } catch (_) {}

  const duration = 2700;
  const colors = ["#dc9028", "#f3a13b", "#ba7c24", "#9255c9", "#d04e91", "#e8bf62"];
  let width = 1, height = 1, unit = 1, raf = 0, startTime, disposed = false;
  const bursts = [
    { x: .20, y: .23, at: 340, size: 1.04, color: 0 },
    { x: .78, y: .32, at: 590, size: .94, color: 3 },
    { x: .50, y: .16, at: 860, size: .81, color: 1 },
    { x: .34, y: .39, at: 1120, size: .60, color: 4 },
    { x: .68, y: .22, at: 1310, size: .55, color: 2 }
  ];
  function resize() {
    const rect = canvas.getBoundingClientRect();
    width = Math.max(1, rect.width);
    height = Math.max(1, rect.height);
    unit = Math.max(.55, Math.min(1.2, width / 900, height / 560));
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  window.addEventListener("resize", resize, { passive: true });
  function finish() {
    if (disposed) return;
    disposed = true;
    cancelAnimationFrame(raf);
    clearTimeout(safetyTimer);
    window.removeEventListener("resize", resize);
    document.removeEventListener("visibilitychange", onVisibility);
    canvas.remove();
  }
  function onVisibility() { if (document.hidden) finish(); }
  document.addEventListener("visibilitychange", onVisibility);

  // Small radial trails on a transparent canvas; no flashing screen or audio.
  for (const burst of bursts) {
    const count = width <= 600 ? 34 : 54;
    burst.sparks = Array.from({ length: count }, (_, i) => ({
      angle: i * Math.PI * 2 / count + (Math.random() - .5) * .13,
      speed: (.57 + Math.random() * .49) * (155 + 55 * (i % 3 === 0)) * burst.size,
      life: 820 + Math.random() * 520,
      hue: colors[(burst.color + (i % 5 === 0 ? 1 : 0)) % colors.length],
      radius: 1.3 + Math.random() * 1.15
    }));
  }
  function draw(nowFrame) {
    if (disposed) return;
    if (startTime === undefined) startTime = nowFrame;
    const elapsed = nowFrame - startTime;
    if (elapsed >= duration) { finish(); return; }
    ctx.clearRect(0, 0, width, height);
    const fade = Math.min(1, (duration - elapsed) / 400);
    for (const burst of bursts) {
      const age = elapsed - burst.at;
      const x = burst.x * width, y = burst.y * height;
      if (age < 0) {
        const t = 1 + age / 340;
        if (t <= 0) continue;
        const originY = height * .82;
        const py = originY + (y - originY) * t;
        const tail = Math.min(32, (originY - y) * .12);
        ctx.globalAlpha = .72 * Math.sin(t * Math.PI / 2) * fade;
        ctx.strokeStyle = colors[burst.color]; ctx.lineWidth = 1.7;
        ctx.beginPath(); ctx.moveTo(x, py + tail); ctx.lineTo(x, py); ctx.stroke();
        ctx.fillStyle = "#fff6d5"; ctx.beginPath(); ctx.arc(x, py, 1.7, 0, Math.PI * 2); ctx.fill();
        continue;
      }
      for (const p of burst.sparks) {
        if (age >= p.life) continue;
        const a = age / p.life;
        const t = age / 1000, t0 = Math.max(0, t - .085);
        const travel = u => p.speed * unit * (1 - Math.exp(-2.0 * u)) / 2.0;
        const dx = Math.cos(p.angle), dy = Math.sin(p.angle);
        const px = x + dx * travel(t);
        const py = y + dy * travel(t) + 27 * t * t * unit;
        const tx = x + dx * travel(t0);
        const ty = y + dy * travel(t0) + 27 * t0 * t0 * unit;
        const alpha = Math.pow(1 - a, 1.18) * fade;
        ctx.globalAlpha = alpha * .9;
        ctx.lineWidth = p.radius * 1.15;
        ctx.lineCap = "round"; ctx.strokeStyle = p.hue;
        ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(px, py); ctx.stroke();
        ctx.globalAlpha = alpha; ctx.fillStyle = p.hue;
        ctx.beginPath(); ctx.arc(px, py, p.radius, 0, Math.PI * 2); ctx.fill();
      }
    }
    ctx.globalAlpha = 1;
    raf = requestAnimationFrame(draw);
  }
  // Also remove the canvas if the frame loop stalls.
  const safetyTimer = window.setTimeout(finish, duration + 150);
  raf = requestAnimationFrame(draw);
})();

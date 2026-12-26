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
})();

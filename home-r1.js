/* Homepage interactions. Native HTML links/details remain operable without JS. */
(() => {
  "use strict";
  const root = document.querySelector(".home-r1");
  if (!root) return;
  const header = root.querySelector(".header");
  const mobile = header?.querySelector(".mobile-menu");
  const lang = header?.querySelector(".lang");
  const menus = [mobile, lang].filter(Boolean);
  const close = (menu) => { if (menu) menu.open = false; };
  for (const menu of menus) {
    menu.addEventListener("toggle", () => {
      if (menu.open) for (const other of menus) if (other !== menu) close(other);
    });
  }
  document.addEventListener("click", (event) => {
    for (const menu of menus) {
      if (menu.open && !menu.contains(event.target)) close(menu);
    }
  });
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const opened = menus.find(menu => menu.open);
    if (opened) {
      close(opened);
      opened.querySelector("summary")?.focus();
    }
  });
  const revealHash = (hash) => {
    if (!hash || hash === "#") return null;
    let id;
    try { id = decodeURIComponent(hash.slice(1)); } catch (_) { return null; }
    const target = document.getElementById(id);
    if (!target) return null;
    for (let ancestor = target.parentElement; ancestor; ancestor = ancestor.parentElement) {
      if (ancestor.tagName === "DETAILS") ancestor.open = true;
    }
    if (["report","document-images","storage"].includes(id)) {
      const detail = target.querySelector(":scope > details");
      if (detail) detail.open = true;
    }
    return target;
  };
  for (const menu of menus) {
    menu.addEventListener("click", event => {
      const a = event.target.closest("a[href]");
      if (!a) return;
      close(menu);
      const url = new URL(a.href, location.href);
      if (url.origin === location.origin && url.pathname === location.pathname && url.hash) {
        revealHash(url.hash);
      }
    });
  }
  root.addEventListener("click", event => {
    const link = event.target.closest("a[href^='#']");
    if (!link) return;
    const target = revealHash(link.getAttribute("href"));
    if (target && event.detail === 0) {
      target.setAttribute("tabindex", "-1");
      requestAnimationFrame(() => target.focus({preventScroll:true}));
    }
  });
  const handleHash = () => {
    const target = revealHash(location.hash);
    if (target) requestAnimationFrame(() => target.scrollIntoView({block:"start",behavior:"instant"}));
  };
  addEventListener("hashchange", handleHash);
  if (location.hash) handleHash();
  for (const card of root.querySelectorAll(".r1-compare-card")) {
    const tabs = [...card.querySelectorAll("[data-r1-example]")];
    const panels = [...card.querySelectorAll("[data-r1-panel]")];
    tabs.forEach(tab => tab.addEventListener("click", () => {
      const id = tab.dataset.r1Example;
      tabs.forEach(t => t.setAttribute("aria-pressed", String(t === tab)));
      panels.forEach(p => { p.hidden = p.dataset.r1Panel !== id; });
    }));
    for (const range of card.querySelectorAll(".r1-range")) {
      const visual = range.closest(".r1-compare-visual");
      const sync = () => visual.style.setProperty("--split", range.value + "%");
      sync();
      range.addEventListener("input", sync);
    }
  }
})();

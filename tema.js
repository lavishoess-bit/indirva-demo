(function () {
  if (new URLSearchParams(location.search).has("esnaf")) return;
  const css = document.createElement("style");
  css.textContent = `
    .brand-title { color: #ea580c; }
    .chip.active, .lock-btn { background: #ea580c; border-color: #ea580c; }
    .konum { font-size: 12px; font-weight: 700; color: #64748b; margin: -8px 0 12px; }
    #onlyFavBtn { display: none; }
    #historyBox:not([open]) { display: none; }
    .map-card.kapali { height: 0; margin: 0; border: 0; visibility: hidden; }
    .app { padding-bottom: calc(96px + env(safe-area-inset-bottom)); }
    .toast { bottom: calc(80px + env(safe-area-inset-bottom)); }
    .altmenu { position: fixed; left: 0; right: 0; bottom: 0; max-width: 480px; margin: 0 auto; z-index: 50; display: grid; grid-template-columns: repeat(4, 1fr); background: #fff; border-top: 1px solid #e2e8f0; padding: 6px 4px calc(6px + env(safe-area-inset-bottom)); }
    .altmenu button { border: none; background: none; font: inherit; font-size: 11px; font-weight: 700; color: #64748b; padding: 4px 0; cursor: pointer; }
    .altmenu button span { display: flex; justify-content: center; margin-bottom: 2px; }
    .flash-strip:not(.urgent) { background: #c2410c; }
    .altmenu button.secili { color: #ea580c; }
  `;
  document.head.append(css);

  const place = document.createElement("div");
  place.className = "konum"; place.textContent = "📍 Bağcılar Meydan";
  document.querySelector(".topbar").after(place);

  const q = s => document.querySelector(s);
  const mapOpen = () => !!q(".map-card:not(.kapali)");
  const favOn = () => !!q("#onlyFavBtn.active");
  const ordersOpen = () => !!q("#historyBox[open]");
  const top = () => window.scrollTo({ top: 0, behavior: "smooth" });
  const setMap = on => { if (q(".map-card") && mapOpen() !== on) q(".map-head").click(); };
  const setFav = on => { if (q("#onlyFavBtn") && favOn() !== on) q("#onlyFavBtn").click(); };
  const setOrders = on => { const box = q("#historyBox"); if (box) box.open = on; };

  const items = [
    ['<path d="M3 11l9-8 9 8M5 9.5V21h5v-6h4v6h5V9.5"/>', "Fırsatlar", () => { setOrders(false); setMap(false); setFav(false); top(); }, () => !mapOpen() && !favOn() && !ordersOpen()],
    ['<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2zM9 4v14M15 6v14"/>', "Harita", () => { setOrders(false); setMap(true); if (q(".map-card")) q(".map-card").scrollIntoView({ behavior: "smooth", block: "center" }); }, mapOpen],
    ['<path d="M6 3h12v18l-3-2-3 2-3-2-3 2V3zM9 8h6M9 12h6"/>', "Siparişlerim", () => { if (!q("#historyBox")) return alert("Henüz geçmiş siparişin yok."); setMap(false); setOrders(true); top(); }, ordersOpen],
    ['<path d="M12 20s-8-4.9-8-11a4.5 4.5 0 018-2.8A4.5 4.5 0 0120 9c0 6.1-8 11-8 11z"/>', "Favoriler", () => { setOrders(false); setMap(false); setFav(true); top(); }, favOn]
  ];
  const nav = document.createElement("nav");
  nav.className = "altmenu";
  items.forEach(([icon, label, go, active]) => {
    const b = document.createElement("button"), i = document.createElement("span");
    i.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icon}</svg>`;
    b.type = "button"; b.append(i, label);
    b.onclick = () => { go(); mark(); };
    nav.append(b);
  });
  document.body.append(nav);

  function mark() {
    [...nav.children].forEach((b, n) => b.classList.toggle("secili", items[n][3]()));
  }
  new MutationObserver(mark).observe(q(".app"), { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "open"] });
  mark();
})();

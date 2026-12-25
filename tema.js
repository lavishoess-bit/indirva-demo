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
    .altmenu button span { display: block; font-size: 20px; }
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
    ["🏠", "Fırsatlar", () => { setOrders(false); setMap(false); setFav(false); top(); }, () => !mapOpen() && !favOn() && !ordersOpen()],
    ["🗺️", "Harita", () => { setOrders(false); setMap(true); if (q(".map-card")) q(".map-card").scrollIntoView({ behavior: "smooth", block: "center" }); }, mapOpen],
    ["🧾", "Siparişlerim", () => { if (!q("#historyBox")) return alert("Henüz geçmiş siparişin yok."); setMap(false); setOrders(true); top(); }, ordersOpen],
    ["♥", "Favoriler", () => { setOrders(false); setMap(false); setFav(true); top(); }, favOn]
  ];
  const nav = document.createElement("nav");
  nav.className = "altmenu";
  items.forEach(([icon, label, go, active]) => {
    const b = document.createElement("button"), i = document.createElement("span");
    b.type = "button"; i.textContent = icon; b.append(i, label);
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

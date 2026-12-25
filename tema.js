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
    body.harita .deal-card, body.harita .serit, body.harita .section-head, body.harita .konum, body.harita .empty { display: none; }
    body.harita #toggleMapSizeBtn, body.harita .leaflet-popup { display: none; }
    body.harita #dealMap { height: calc(100vh - 270px); height: calc(100dvh - 270px); min-height: 320px; }
    body.harita .deal-card.secilen { display: grid; position: fixed; left: 14px; right: 14px; max-width: 452px; margin: 0 auto; bottom: calc(72px + env(safe-area-inset-bottom)); z-index: 40; box-shadow: 0 8px 30px rgba(15,23,42,.25); }
    #historyBox { background: none; border: none; padding: 0; color: #0f172a; font-weight: 500; }
    #historyBox summary { font-size: 18px; font-weight: 800; }
    #historyBox > div { position: relative; background: #fff; border: 1px solid #e2e8f0; border-radius: 16px; padding: 12px; }
    #historyBox > div > strong { display: inline-block; max-width: 60%; vertical-align: top; }
    .s-durum { position: absolute; top: 10px; right: 10px; border-radius: 999px; padding: 2px 10px; font-size: 11px; font-weight: 800; background: #dbeafe; color: #1e40af; }
    .s-durum.teslim { background: #d1fae5; color: #065f46; }
    .s-durum.gelmedi { background: #ffe4e6; color: #9f1239; }
    .s-durum.gec { background: #fef3c7; color: #92400e; }
    #historyBox > div > button.pv.btn { width: 100%; background: #ea580c; border-color: #ea580c; color: #fff; }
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

  function cards() {
    document.querySelectorAll("#historyBox > div").forEach(row => {
      const br = row.querySelectorAll(":scope > br")[1], text = br && br.nextSibling;
      if (!text || text.nodeType !== 3) return;
      const badge = document.createElement("span"), t = text.textContent.trim();
      badge.className = "s-durum " + (t.startsWith("Teslim") ? "teslim" : t === "Gelmedi" ? "gelmedi" : t.startsWith("Geç") ? "gec" : "");
      badge.textContent = t;
      text.replaceWith(badge);
    });
  }

  let secili = null, haritada = false;
  document.addEventListener("click", e => {
    if (e.target.closest("#dealMap") && !e.target.closest(".leaflet-marker-icon")) setTimeout(() => { secili = null; mark(); }, 350);
  }, true);
  function view() {
    const on = mapOpen();
    document.body.classList.toggle("harita", on);
    if (on !== haritada) {
      haritada = on; secili = null;
      setTimeout(() => window.dispatchEvent(new Event("resize")), 60);
    }
    const popup = q(".leaflet-popup-content > div > div:nth-child(2)");
    if (on && popup) secili = popup.textContent;
    document.querySelectorAll(".deal-card").forEach(card => card.classList.toggle("secilen", on && card.querySelector(".deal-title").textContent === secili));
  }

  function mark() {
    cards();
    view();
    [...nav.children].forEach((b, n) => b.classList.toggle("secili", items[n][3]()));
  }
  new MutationObserver(mark).observe(q(".app"), { childList: true, subtree: true, attributes: true, attributeFilter: ["class", "open"] });
  mark();
})();

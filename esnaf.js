(function () {
  if (!new URLSearchParams(location.search).has("esnaf")) return;
  const root = document.getElementById("merchantView");
  const css = document.createElement("style");
  css.textContent = `
    .brand-title { color: #ea580c; }
    #settingsBtn { display: none !important; }
    .e-hero { background: #ea580c !important; border: none !important; color: #fff; box-shadow: 0 8px 20px rgba(234,88,12,.25) !important; }
    .e-hero .section-sub, .e-hero .res-meta, .e-hero .res-meta strong { color: #fff !important; }
    .e-ciro { font-size: 30px; font-weight: 900; margin-top: 10px; }
    .e-alt { font-size: 12px; font-weight: 700; }
    .e-kod { border: 2px solid #ea580c !important; }
    #verifyCodeBtn, [data-past].btn-dark, #saveDeal { background: #ea580c; border-color: #ea580c; }
    #merchantView .kpi-grid { grid-template-columns: 1fr 1fr; }
    #merchantView .kpi-box { border: none; box-shadow: none; }
    #merchantView .kpi-label, #merchantView .kpi-val { color: inherit !important; }
    #merchantView .kpi-val { font-size: 17px; }
    #merchantView .kpi-box:last-child:nth-child(odd) { grid-column: 1 / -1; }
    .e-yesil { background: #d1fae5 !important; color: #065f46; }
    .e-mavi { background: #dbeafe !important; color: #1e40af; }
    .e-sari { background: #fef3c7 !important; color: #92400e; }
    .e-mor { background: #ede9fe !important; color: #5b21b6; }
    .e-pembe { background: #ffe4e6 !important; color: #9f1239; }
    .e-gizli { display: none; }
    .e-menuvar .app { padding-bottom: calc(96px + env(safe-area-inset-bottom)); }
    .e-menuvar .toast { bottom: calc(80px + env(safe-area-inset-bottom)); }
    .e-menu { position: fixed; left: 0; right: 0; bottom: 0; max-width: 480px; margin: 0 auto; z-index: 50; display: none; grid-template-columns: repeat(4, 1fr); background: #fff; border-top: 1px solid #e2e8f0; padding: 6px 4px calc(6px + env(safe-area-inset-bottom)); }
    .e-menuvar .e-menu { display: grid; }
    .e-menu button { border: none; background: none; font: inherit; font-size: 11px; font-weight: 700; color: #64748b; display: flex; flex-direction: column; align-items: center; gap: 2px; cursor: pointer; }
    .e-menu button.secili { color: #ea580c; }
  `;
  document.head.append(css);

  let puan = "";
  const db = supabase.createClient("https://aralpnbvuuhvyowlvrlz.supabase.co", "sb_publishable_dykmf0tSRm3pjfFLGhn4FA_p3oIMnsy", { auth: { persistSession: false, storageKey: "indirva-puan-oku" } });

  const go = title => {
    const el = [...root.querySelectorAll(".section-title")].find(x => x.textContent.startsWith(title));
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };
  const nav = document.createElement("nav");
  nav.className = "e-menu";
  [
    ["Kasa", "M3 10h18v10H3zM7 10V4h10v6M7 15h2M11 15h2M15 15h2", () => window.scrollTo({ top: 0, behavior: "smooth" })],
    ["Siparişler", "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6", () => go("Gelen")],
    ["Ürünler", "M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10", () => go("Hızlı Stok")],
    ["Ayarlar", "M4 7h10M18 7h2M4 17h2M10 17h10M16 5v4M8 15v4", () => document.getElementById("settingsBtn").click()]
  ].forEach(([label, path, run], n) => {
    const b = document.createElement("button");
    b.type = "button";
    b.innerHTML = `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>${label}`;
    if (!n) b.className = "secili";
    b.onclick = () => {
      if (n < 3) [...nav.children].forEach(x => x.classList.toggle("secili", x === b));
      run();
    };
    nav.append(b);
  });
  document.body.append(nav);

  const money = t => Number(t.replace(/[^\d,]/g, "").replace(",", "."));
  const watch = new MutationObserver(paint);
  function paint() {
    watch.disconnect();
    const logged = !!root.querySelector("#logoutStoreBtn");
    document.body.classList.toggle("e-menuvar", logged);
    const boxes = {};
    root.querySelectorAll(".kpi-box").forEach(b => { boxes[b.querySelector(".kpi-label").textContent] = b; });
    const hero = root.querySelector(".card");
    if (logged && hero && boxes["Toplam Ciro"] && !hero.classList.contains("e-hero")) {
      const val = k => boxes[k].querySelector(".kpi-val").textContent;
      hero.classList.add("e-hero");
      const ciro = document.createElement("div"), alt = document.createElement("div");
      ciro.className = "e-ciro"; ciro.textContent = val("Toplam Ciro");
      alt.className = "e-alt"; alt.textContent = `Toplam ciro · ${val("Satış Adeti")} satış${puan}`;
      hero.append(ciro, alt);
      boxes["Toplam Ciro"].classList.add("e-gizli");
      boxes["Satış Adeti"].classList.add("e-gizli");
      const alacak = money(val("Uygulamadan")) - money(val("Komisyon (%10)"));
      const extra = document.createElement("div"), l = document.createElement("div"), v = document.createElement("div");
      extra.className = "kpi-box e-mavi"; l.className = "kpi-label"; v.className = "kpi-val";
      l.textContent = "Platformdan alacağın";
      v.textContent = alacak.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " TL";
      extra.append(l, v);
      boxes["Net Hakediş"].after(extra);
      [["Uygulamadan", "e-mor"], ["Kasadan alınan", "e-sari"], ["Net Hakediş", "e-yesil"], ["Aktif Rezervasyon", "e-sari"], ["Bekleyen Ön Ödeme", "e-mor"], ["Komisyon (%10)", "e-pembe"]]
        .forEach(([k, c]) => boxes[k] && boxes[k].classList.add(c));
    }
    // siparişler özet kutularının üstünde
    const titles = [...root.querySelectorAll(".section-title")];
    const orders = titles.find(x => x.textContent.startsWith("Gelen")), stock = titles.find(x => x.textContent.startsWith("Hızlı Stok"));
    const grids = [...root.querySelectorAll(".kpi-grid")];
    if (orders && stock && grids[0] && grids[0].compareDocumentPosition(orders) & Node.DOCUMENT_POSITION_FOLLOWING) stock.closest(".section-head").before(...grids);
    const code = root.querySelector("#codeInput");
    if (code) { code.closest(".card").classList.add("e-kod"); code.inputMode = "numeric"; code.placeholder = "4 haneli kod"; }
    watch.observe(root, { childList: true, subtree: true });
  }
  paint();

  async function rating() {
    const name = root.querySelector("#logoutStoreBtn") && root.querySelector("#logoutStoreBtn").parentElement.querySelector("strong");
    if (!name) return;
    const { data } = await db.rpc("store_ratings");
    const x = data && data.find(y => y.name === name.textContent);
    puan = x ? ` · ⭐ ${Number(x.avg).toFixed(1).replace(".", ",")} (${x.adet})` : "";
    const alt = root.querySelector(".e-alt");
    if (alt) alt.textContent = alt.textContent.split(" · ⭐")[0] + puan;
  }
  setTimeout(rating, 2000); setInterval(rating, 15000);
})();

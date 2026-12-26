(function () {
  if (!new URLSearchParams(location.search).has("esnaf")) return;
  const root = document.getElementById("merchantView"), body = document.getElementById("settingsBody");
  const db = supabase.createClient("https://aralpnbvuuhvyowlvrlz.supabase.co", "sb_publishable_dykmf0tSRm3pjfFLGhn4FA_p3oIMnsy", { auth: { storageKey: "indirva-esnaf" } });
  let info = null, only = false, range = "all", from = "", to = "";
  const css = document.createElement("style");
  css.textContent = `
    .e-on #settingsBtn, .e-on .topbar, .e-on #merchantView .kpi-grid, .e-on .e-giris { display: none !important; }
    .e-bas { background: #1e293b; color: #fff; border-radius: 0 0 22px 22px; margin: -14px -14px 0; padding: calc(16px + env(safe-area-inset-top)) 16px 48px; }
    .e-bas .ust { display: flex; justify-content: space-between; align-items: center; font-size: 18px; font-weight: 800; }
    .e-bas button { background: none; border: none; color: #fff; padding: 4px; cursor: pointer; }
    .e-rozet { display: inline-block; border-radius: 8px; padding: 6px 10px; margin: 10px 8px 0 0; font-size: 12px; font-weight: 700; background: #059669; }
    .e-kutu { background: #fff; border-radius: 16px; padding: 12px; margin-bottom: 12px; box-shadow: var(--shadow); position: relative; }
    .e-aks { margin-top: -34px; }
    .e-aks .izgara { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 8px; }
    .e-aks button { border: none; border-radius: 10px; background: #f1f5f9; padding: 9px; font: inherit; font-weight: 700; color: #0f172a; cursor: pointer; }
    .e-aks .izgara button:last-child:nth-child(odd) { grid-column: 1 / -1; }
    .e-tarih { margin-bottom: 10px; }
    .e-tarih .cipler { display: grid; grid-template-columns: repeat(5, 1fr); gap: 4px; }
    .e-tarih .cipler button { border: 1px solid #e2e8f0; background: #fff; color: #0f172a; border-radius: 999px; padding: 7px 0; font-size: 11px; font-weight: 700; cursor: pointer; }
    .e-tarih .cipler button.sec { background: #1e293b; color: #fff; }
    .e-tarih .aralik { grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 8px; font-size: 11px; font-weight: 700; }
    .e-tarih input { font-size: 16px; min-width: 0; }
    .e-tarih .toplam { background: #d1fae5; color: #065f46; border-radius: 12px; padding: 10px; margin-top: 8px; font-weight: 800; }
    .e-aks b { display: block; color: #ea580c; font-size: 17px; }
    .e-ozet { display: flex; justify-content: space-between; text-align: center; font-weight: 700; }
    .e-ozet b { display: block; font-size: 17px; }
    #merchantView .e-kod { background: #ea580c; border: none; color: #fff; }
    #merchantView .e-kod > .res-meta, #merchantView .e-kod > .res-meta strong { color: #fff !important; }
    #verifyCodeBtn { background: #1e293b; border-color: #1e293b; }
    [data-past].btn-dark, #saveDeal { background: #ea580c; border-color: #ea580c; }
    .e-on .app { padding-bottom: calc(96px + env(safe-area-inset-bottom)); }
    .e-on .toast { bottom: calc(80px + env(safe-area-inset-bottom)); }
    .e-menu { position: fixed; left: 0; right: 0; bottom: 0; max-width: 480px; margin: 0 auto; z-index: 50; display: none; grid-template-columns: repeat(4, 1fr); background: #fff; border-top: 1px solid #e2e8f0; padding: 6px 4px calc(6px + env(safe-area-inset-bottom)); }
    .e-on .e-menu { display: grid; }
    .e-menu button { border: none; background: none; font: inherit; font-size: 11px; font-weight: 700; color: #64748b; display: flex; flex-direction: column; align-items: center; gap: 2px; cursor: pointer; }
    .e-menu button.secili { color: #ea580c; }
  `;
  document.head.append(css);

  const svg = path => `<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${path}"/></svg>`;
  const tl = v => Math.round(v).toLocaleString("tr-TR") + " TL";
  const title = t => [...root.querySelectorAll(".section-title")].find(x => x.textContent.startsWith(t));
  const go = t => { const el = title(t); if (el) el.scrollIntoView({ behavior: "smooth", block: "start" }); };
  const top = () => window.scrollTo({ top: 0, behavior: "smooth" });

  const nav = document.createElement("nav");
  nav.className = "e-menu";
  [
    ["Ana sayfa", "M3 11l9-8 9 8M5 9.5V21h14V9.5", top],
    ["Ürün", "M4 7l8-4 8 4v10l-8 4-8-4zM4 7l8 4 8-4M12 11v10", () => go("Hızlı Stok")],
    ["Sipariş", "M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6", () => go("Gelen")],
    ["Menü", "M4 7h16M4 12h16M4 17h16", () => document.getElementById("settingsBtn").click()]
  ].forEach(([label, path, run], n) => {
    const b = document.createElement("button");
    b.type = "button"; b.innerHTML = svg(path) + label;
    if (!n) b.className = "secili";
    b.onclick = () => { if (n < 3) [...nav.children].forEach(x => x.classList.toggle("secili", x === b)); run(); };
    nav.append(b);
  });
  document.body.append(nav);

  function box(cls) {
    let el = root.querySelector("." + cls);
    if (!el) { el = document.createElement("div"); el.className = cls; }
    return el;
  }
  function fill(el, html) { if (el.dataset.h !== html) { el.dataset.h = html; el.innerHTML = html; return true; } return false; }

  // "Teslim edilen" sekmesi: geçmiş listesinden yalnızca teslimler
  function teslim() {
    const past = root.querySelector('[data-past="1"]'), active = root.querySelector('[data-past="0"]');
    if (!past || !active) return;
    let tab = root.querySelector(".e-teslim");
    if (!tab) {
      tab = document.createElement("button"); tab.type = "button";
      past.after(tab);
      tab.onclick = () => { only = true; root.querySelector('[data-past="1"]').click(); };
      [active, past].forEach(b => b.addEventListener("click", e => { if (e.isTrusted) { only = false; paint(); } }));
    }
    const on = only && past.classList.contains("btn-dark");
    tab.className = "btn e-teslim" + (on ? " btn-dark" : "");
    tab.style.cssText = on ? "background:#059669;border-color:#059669;" : "";
    past.style.cssText = on ? "background:#fff;color:#0f172a;border-color:#e2e8f0;" : "";
    const text = `Teslim (${info.delivered})`;
    if (tab.textContent !== text) tab.textContent = text;
    const fresh = `Yeni (${info.waiting})`;
    if (active.textContent !== fresh) active.textContent = fresh;
    tarih(on, on || active.classList.contains("btn-dark"), past.parentElement);
  }

  function inRange(at) {
    if (range === "all") return true;
    const day = new Date(at).toLocaleDateString("en-CA");
    if (range === "custom") return (!from || day >= from) && (!to || day <= to);
    const start = new Date(); start.setDate(start.getDate() - (+range - 1));
    return day >= start.toLocaleDateString("en-CA");
  }

  function tarih(done, show, tabs) {
    let bar = root.querySelector(".e-tarih");
    if (!bar) {
      bar = document.createElement("div"); bar.className = "e-tarih";
      bar.innerHTML = `<div class="cipler">${[["all", "Tümü"], ["1", "Bugün"], ["7", "7 gün"], ["30", "30 gün"], ["custom", "Tarih seç"]].map(([k, t]) => `<button type="button" data-r="${k}">${t}</button>`).join("")}</div>
        <div class="aralik"><label>Başlangıç<input type="date" class="input"></label><label>Bitiş<input type="date" class="input"></label></div><div class="toplam"></div>`;
      bar.querySelectorAll("[data-r]").forEach(x => { x.onclick = () => { range = x.dataset.r; paint(); }; });
      const [i, j] = bar.querySelectorAll("input");
      i.value = from; j.value = to;
      i.onchange = () => { from = i.value; paint(); };
      j.onchange = () => { to = j.value; paint(); };
      tabs.after(bar);
    }
    bar.style.display = show ? "" : "none";
    bar.querySelector(".aralik").style.display = range === "custom" ? "grid" : "none";
    bar.querySelectorAll("[data-r]").forEach(x => x.classList.toggle("sec", x.dataset.r === range));
    let count = 0, total = 0;
    root.querySelectorAll(".status-badge").forEach(x => {
      const card = x.closest(".card"), code = card.querySelectorAll(":scope > .res-meta strong")[1];
      const order = code && info.orders[code.textContent];
      const visible = (!done || x.classList.contains("status-done")) && (!show || !order || inRange(order.at));
      card.style.display = visible ? "" : "none";
      if (visible && order) { count++; total += order.total; }
    });
    const text = `${count} ${done ? "teslim" : "sipariş"} · ${tl(total)}`, sum = bar.querySelector(".toplam");
    if (sum.textContent !== text) sum.textContent = text;
  }

  function paint() {
    watch.disconnect();
    const out = root.querySelector("#logoutStoreBtn"), code = root.querySelector("#codeInput");
    document.body.classList.toggle("e-on", !!(out && info));
    if (out && info && code) {
      out.closest(".card").classList.add("e-giris");
      const head = box("e-bas"), acts = box("e-aks"), stats = box("e-istat"), card = code.closest(".card");
      acts.classList.add("e-kutu");
      stats.classList.add("e-kutu");
      if (fill(head, `<div class="ust"><span class="ad"></span><button type="button" aria-label="Siparişler">${svg("M6 9a6 6 0 0112 0c0 6 2 7 2 7H4s2-1 2-7M10 20h4")}</button></div><span class="e-rozet">Puan ${info.rating}</span><span class="e-rozet" style="background:${info.open ? "#ea580c" : "#be123c"}">● ${info.status}</span>`)) {
        head.querySelector(".ad").textContent = info.name;
        head.querySelector("button").onclick = () => go("Gelen");
      }
      if (fill(acts, `<strong>Aksiyonlar</strong><div class="izgara">${[["Bekleyen sipariş", info.waiting], ["Süresi azalan", info.ending], ["Tükenen ürün", info.empty], ["Puanlanacak", info.unrated], ["Teslim edilen", info.delivered]]
        .map(([t, v]) => `<button type="button">${t}<b>${v} adet${v ? " ›" : ""}</b></button>`).join("")}</div>`)) {
        acts.querySelectorAll("button").forEach((b, n) => {
          b.onclick = () => {
            if (n === 2) return go("Hızlı Stok");
            only = n === 4;
            const tab = root.querySelector(`[data-past="${n >= 3 ? 1 : 0}"]`);
            if (tab) tab.click();
            go("Gelen");
          };
        });
      }
      fill(stats, `<div class="e-ozet"><div>Bugün satış<b>${info.todayCount}</b></div><div>Bugün ciro<b>${tl(info.todayGross)}</b></div><div>Toplam ciro<b>${tl(info.gross)}</b></div></div>`);
      card.classList.add("e-kod");
      teslim();
      if (root.firstElementChild !== head) root.prepend(head);
      if (head.nextElementSibling !== acts) head.after(acts);
      if (acts.nextElementSibling !== card) acts.after(card);
      if (card.nextElementSibling !== stats) card.after(stats);
      const grids = [...root.querySelectorAll(".kpi-grid")];
      if (grids.length && root.lastElementChild !== grids[grids.length - 1]) root.append(...grids);
    }
    watch.observe(root, { childList: true, subtree: true });
  }
  const watch = new MutationObserver(paint);

  new MutationObserver(() => {
    if (!info || !body.firstElementChild || body.querySelector(".e-hesap")) return;
    const el = document.createElement("div"), text = document.createElement("p"), exit = document.createElement("button");
    el.className = "e-hesap";
    text.textContent = `Kasadan alınan: ${tl(info.gross - info.fee)} · Komisyon (%15): ${tl(info.fee)}`;
    exit.type = "button"; exit.className = "btn btn-rose-soft"; exit.style.width = "100%"; exit.textContent = "Çıkış yap";
    exit.onclick = () => { document.getElementById("closeSettingsBtn").click(); const b = root.querySelector("#logoutStoreBtn"); if (b) b.click(); };
    el.append(text, exit); body.append(el);
  }).observe(body, { childList: true });

  function hours(s) {
    const zone = { timeZone: "Europe/Istanbul" }, mins = t => +t.slice(0, 2) * 60 + +t.slice(3, 5);
    if (s.closed_on === new Date().toLocaleDateString("en-CA", zone)) return [false, "Bugün kapalı"];
    if (!s.open_time || !s.close_time || s.open_time === s.close_time) return [true, "Açık"];
    const n = mins(new Date().toLocaleTimeString("en-GB", zone)), o = mins(s.open_time), c = mins(s.close_time);
    const open = o < c ? n >= o && n < c : n >= o || n < c;
    return [open, open ? `Açık · ${s.close_time.slice(0, 5)}'e kadar` : `Kapalı · ${s.open_time.slice(0, 5)}'de açılır`];
  }

  async function load() {
    const { data: { session } } = await db.auth.getSession();
    if (!session) { info = null; return paint(); }
    const s = ((await db.from("stores").select("*").eq("owner", session.user.id)).data || [])[0];
    if (!s) return;
    const [d, r, rated, stars] = await Promise.all([
      db.from("deals").select("*").eq("store_id", s.id), db.from("reservations").select("*"),
      db.rpc("rating_info", { p_kind: "customer" }), db.rpc("store_ratings")]);
    if (d.error || r.error) return;
    const deals = Object.fromEntries(d.data.map(x => [x.id, x]));
    const mine = r.data.filter(x => deals[x.deal_id]);
    const open = mine.filter(x => x.status === "active" || x.status === "verified");
    const done = mine.filter(x => x.status === "delivered"), today = done.filter(x => new Date(x.created_at).toDateString() === new Date().toDateString());
    const sum = (list, f) => list.reduce((t, x) => t + f(x), 0), price = x => Number(x.total || deals[x.deal_id].price * x.qty);
    const star = (stars.data || []).find(x => x.name === s.name), [isOpen, status] = hours(s);
    info = {
      name: s.name, open: isOpen, status, rating: star ? `${Number(star.avg).toFixed(1).replace(".", ",")} / 5` : "yok",
      waiting: open.length,
      ending: open.filter(x => Date.parse(x.expires_at) - Date.now() < 180000 && Date.parse(x.expires_at) > Date.now()).length,
      empty: d.data.filter(x => x.stock < 1 && x.active !== false).length,
      unrated: (rated.data || []).filter(x => !x.given && (x.status === "delivered" || x.status === "noshow")).length,
      delivered: done.length, orders: Object.fromEntries(mine.map(x => [x.code, { at: x.created_at, total: price(x) }])), todayCount: sum(today, x => x.qty), todayGross: sum(today, price), gross: sum(done, price), fee: sum(done, x => Number(x.prepay))
    };
    paint();
  }
  paint(); load(); setInterval(load, 5000);
})();

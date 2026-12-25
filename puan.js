(function () {
  const URL_ = "https://aralpnbvuuhvyowlvrlz.supabase.co", KEY = "sb_publishable_dykmf0tSRm3pjfFLGhn4FA_p3oIMnsy";
  const merchant = new URLSearchParams(location.search).has("esnaf");
  const db = supabase.createClient(URL_, KEY, { auth: { storageKey: merchant ? "indirva-esnaf" : "indirva-musteri" } });
  let stores = {}, res = {}, pays = {};
  const opened = new Set();
  const tl = v => Number(v).toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " TL";
  const num = v => Number(v).toFixed(1).replace(".", ",");
  function el(tag, text, cls) { const e = document.createElement(tag); e.textContent = text; e.className = "pv " + (cls || ""); return e; }

  const CRIT = { store: ["Kalite", "Uygunluk", "İlgi"], customer: ["Zamanında gelme", "Ödeme", "Saygı"] }, draft = {};
  const detail = (x, kind) => CRIT[kind].map((c, i) => `${c} ${num(x["p" + (i + 1)])}`).join(" · ");
  function stars(r, kind, label) {
    const box = el("div", "");
    box.style.cssText = "margin-top:8px;font-size:12px;font-weight:700;";
    if (r.given) { box.textContent = `${label}: ⭐ ${num(r.given)}`; return box; }
    const pick = draft[r.res_id + kind] || (draft[r.res_id + kind] = [0, 0, 0]);
    box.append(el("div", label));
    const send = el("button", "Puanı gönder", "btn btn-dark");
    send.type = "button"; send.style.marginTop = "6px"; send.disabled = pick.includes(0);
    CRIT[kind].forEach((c, i) => {
      const row = el("div", ""), buttons = [];
      row.style.cssText = "display:flex;align-items:center;justify-content:space-between;gap:6px;margin-top:4px;";
      const group = el("span", "");
      row.append(el("span", c), group);
      for (let n = 1; n <= 5; n++) {
        const b = el("button", "");
        b.type = "button"; b.setAttribute("aria-label", `${c}: ${n} yıldız`);
        b.style.cssText = "border:none;background:none;padding:2px 4px;font-size:22px;cursor:pointer;color:#d97706;";
        b.onclick = () => { pick[i] = n; show(); send.disabled = pick.includes(0); };
        buttons.push(b); group.append(b);
      }
      const show = () => buttons.forEach((b, k) => { b.textContent = k < pick[i] ? "★" : "☆"; });
      show(); box.append(row);
    });
    send.onclick = async () => {
      send.disabled = true;
      const { error } = await db.rpc("rate", { p_res: r.res_id, p_kind: kind, p_parts: pick });
      if (error) { send.disabled = false; return alert(error.code === "P0001" ? error.message : "Puan kaydedilemedi"); }
      await load();
    };
    box.append(send);
    return box;
  }

  async function copy(text, btn) {
    try { await navigator.clipboard.writeText(text); btn.textContent = "Kopyalandı ✓"; }
    catch (e) { btn.textContent = "Kopyalanamadı"; }
    setTimeout(() => { btn.textContent = "Kopyala"; }, 1500);
  }

  const watch = new MutationObserver(paint);
  function paint() {
    watch.disconnect();
    if (merchant) {
      document.querySelectorAll("#merchantView .card").forEach(card => {
        const s = card.querySelectorAll(":scope > .res-meta strong");
        const r = s[1] && res[s[1].textContent];
        if (!r || card.querySelector(".pv")) return;
        if (r.adet) card.append(el("div", `Müşteri puanı: ⭐ ${num(r.avg)} (${r.adet}) · ${detail(r, "customer")}`, "res-breakdown"));
        if (r.status === "delivered" || r.status === "noshow") card.append(stars(r, "customer", "Müşteriyi puanla"));
      });
    } else {
      document.querySelectorAll("#customerView .res-meta").forEach(row => {
        const s = row.querySelectorAll("strong");
        if (!row.textContent.includes("Kod:") || row.querySelector(".pv")) return;
        const code = s[s.length - 1].textContent, b = el("button", "Kopyala", "btn");
        b.type = "button"; b.style.cssText = "padding:4px 10px;font-size:11px;";
        b.onclick = () => copy(code, b);
        s[s.length - 1].parentElement.after(b);
      });
      document.querySelectorAll("#historyBox > div").forEach(row => {
        const m = row.firstChild && row.firstChild.nextSibling && row.firstChild.nextSibling.textContent.replace("·", "").trim();
        const p = pays[m];
        if (!p || row.querySelector(".pv")) return;
        const lines = [], done = p.status === "delivered", pre = Number(p.prepay);
        if (done && p.total) lines.push(`Toplam: ${tl(p.total)}`, `Ön ödeme: ${tl(pre)} · Kasada: ${tl(p.total - pre)}`);
        else lines.push(`Ön ödeme: ${tl(pre)}${p.status === "cancelled" ? " (iade)" : done ? "" : " (iade edilmez)"}`);
        lines.forEach(t => row.append(el("div", t)));
        const r = res[m];
        if (!done || !r) return;
        if (r.given) return row.append(stars(r, "store", "Puanın"));
        const btn = el("button", "⭐ Değerlendir", "btn"), form = stars(r, "store", "Mağazayı puanla");
        btn.type = "button"; btn.style.cssText = "display:block;margin-top:6px;padding:6px 12px;font-size:12px;";
        const show = () => { form.style.display = opened.has(r.res_id) ? "block" : "none"; };
        btn.onclick = () => { opened.has(r.res_id) ? opened.delete(r.res_id) : opened.add(r.res_id); show(); };
        show(); row.append(btn, form);
      });
      document.querySelectorAll(".deal-card").forEach(card => {
        const name = card.querySelector(".deal-store strong"), title = card.querySelector(".deal-title");
        const x = name && stores[name.textContent];
        if (x && title && !card.querySelector(".pv")) {
          const d = el("div", `⭐ ${num(x.avg)} (${x.adet})`);
          d.style.cssText = "font-size:12px;font-weight:700;color:#92400e;";
          const sm = el("div", detail(x, "store"));
          sm.style.cssText = "font-size:11px;color:#64748b;";
          title.after(d, sm);
        }
      });
    }
    watch.observe(document.body, { childList: true, subtree: true });
  }

  async function load() {
    const { data: { session } } = await db.auth.getSession();
    const [a, b, c] = await Promise.all([db.rpc("store_ratings"), session ? db.rpc("rating_info", { p_kind: merchant ? "customer" : "store" }) : { data: [] }, session && !merchant ? db.from("reservations").select("*").order("created_at", { ascending: false }) : { data: [] }]);
    if (a.error || b.error) return;
    const s = {}, r = {}, q = {};
    (c.data || []).forEach(x => { if (!q[x.code]) q[x.code] = { status: x.status, prepay: x.prepay, total: x.total }; });
    a.data.forEach(x => { s[x.name] = x; });
    b.data.forEach(x => { if (!r[x.code]) r[x.code] = x; });
    if (JSON.stringify([s, r, q]) !== JSON.stringify([stores, res, pays])) {
      stores = s; res = r; pays = q;
      document.querySelectorAll(".pv").forEach(e => e.remove());
    }
    paint();
  }
  load(); setInterval(load, 5000);
})();

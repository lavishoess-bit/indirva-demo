(function () {
  const merchant = new URLSearchParams(location.search).has("esnaf");
  const db = supabase.createClient("https://aralpnbvuuhvyowlvrlz.supabase.co", "sb_publishable_dykmf0tSRm3pjfFLGhn4FA_p3oIMnsy",
    { auth: { storageKey: merchant ? "indirva-esnaf" : "indirva-musteri" } });
  let stores = [], uid = null;
  const zone = { timeZone: "Europe/Istanbul" };
  const mins = t => +t.slice(0, 2) * 60 + +t.slice(3, 5);
  const hm = t => t.slice(0, 5);
  const today = () => new Date().toLocaleDateString("en-CA", zone);
  function node(tag, text, style) { const e = document.createElement(tag); e.textContent = text || ""; if (style) e.style.cssText = style; return e; }

  function status(s) {
    if (s.closed_on === today()) return { open: false, text: "Bugün kapalı" };
    if (!s.open_time || !s.close_time || s.open_time === s.close_time) return { open: true, text: "" };
    const n = mins(new Date().toLocaleTimeString("en-GB", zone)), o = mins(s.open_time), last = (mins(s.close_time) + 1430) % 1440;
    const open = o < last ? n >= o && n < last : n >= o || n < last;
    return { open, text: open ? `${hm(s.close_time)}'de kapanıyor` : `${hm(s.open_time)}'de açılır` };
  }

  function cards() {
    document.querySelectorAll(".deal-card").forEach(card => {
      const name = card.querySelector(".deal-store strong"), btn = card.querySelector(".lock-btn");
      const s = name && stores.find(x => x.name === name.textContent);
      if (!s) return;
      const st = status(s);
      let line = card.querySelector(".saat");
      if (!line) { line = node("div", "", "font-size:11px;font-weight:700;color:#64748b;"); line.className = "saat"; card.querySelector(".deal-title").after(line); }
      if (line.textContent !== (st.open ? st.text : "Şu an kapalı")) line.textContent = st.open ? st.text : "Şu an kapalı";
      if (!st.open) {
        if (!btn.dataset.eski) btn.dataset.eski = btn.textContent;
        btn.disabled = true;
        if (btn.textContent !== st.text) btn.textContent = st.text;
      } else if (btn.dataset.eski) {
        btn.textContent = btn.dataset.eski; btn.disabled = false; delete btn.dataset.eski;
      }
    });
  }

  function settings() {
    const body = document.getElementById("settingsBody");
    const s = stores.find(x => x.owner === uid);
    if (!s || !body.firstElementChild || body.querySelector(".saat-ayar")) return;
    const box = node("div", "", "margin-top:14px;"); box.className = "saat-ayar";
    const row = node("div", "", "display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:8px 0;");
    const field = (label, value) => {
      const l = node("label", label, "font-size:12px;font-weight:700;"), i = node("input");
      i.type = "time"; i.className = "input"; i.value = value ? hm(value) : ""; l.append(i); row.append(l);
      return i;
    };
    const open = field("Açılış", s.open_time), close = field("Kapanış", s.close_time);
    const check = node("input"), label = node("label", "", "display:flex;gap:8px;align-items:center;font-weight:700;margin-bottom:8px;");
    check.type = "checkbox"; check.checked = s.closed_on === today();
    label.append(check, "Bugün kapalıyız");
    const save = node("button", "Saatleri kaydet", "width:100%;"); save.type = "button"; save.className = "btn btn-dark";
    save.onclick = async () => {
      if (!open.value !== !close.value) return alert("Açılış ve kapanışı birlikte gir");
      const { error } = await db.rpc("set_hours", { p_open: open.value || null, p_close: close.value || null, p_closed: check.checked });
      if (error) return alert("Kaydedilemedi");
      await load(); save.textContent = "Kaydedildi ✓";
    };
    box.append(node("div", "Çalışma saatleri", "font-weight:800;"), row, label, save);
    body.append(box);
  }

  async function confirmScreen(code) {
    const r = await db.from("reservations").select("*").eq("code", code).order("created_at", { ascending: false }).limit(1);
    const x = r.data && r.data[0];
    if (!x) return;
    const d = (await db.from("deals").select("*").eq("id", x.deal_id)).data[0];
    const s = stores.find(y => y.id === d.store_id) || { name: "" };
    const back = node("div", "", "position:fixed;inset:0;background:rgba(15,23,42,.6);z-index:70;display:flex;align-items:center;justify-content:center;padding:16px;");
    const sheet = node("div", "", "background:#fff;border-radius:22px;padding:20px;width:100%;max-width:380px;text-align:center;");
    const time = node("div", "", "font-weight:700;margin-bottom:12px;");
    const tl = v => Number(v).toLocaleString("tr-TR", { minimumFractionDigits: 2 }) + " TL";
    const tick = () => {
      const left = Math.max(0, Math.round((Date.parse(x.expires_at) - Date.now()) / 1000));
      time.textContent = `Kalan süre ${String(Math.floor(left / 60)).padStart(2, "0")}:${String(left % 60).padStart(2, "0")} · Kasada ${tl((x.total || d.price * x.qty) - x.prepay)}`;
    };
    const timer = setInterval(tick, 1000); tick();
    const close = () => { clearInterval(timer); back.remove(); };
    const route = node("button", "Yol tarifi al", "width:100%;background:#ea580c;border-color:#ea580c;color:#fff;margin-bottom:8px;");
    route.type = "button"; route.className = "btn";
    route.onclick = () => {
      close();
      const pick = [...document.querySelectorAll("[data-pick]")].find(b => b.textContent === code);
      if (pick) pick.click();
      const maps = document.querySelector("[data-open-maps]");
      if (maps) maps.click();
    };
    const done = node("button", "Kapat", "width:100%;"); done.type = "button"; done.className = "btn"; done.onclick = close;
    sheet.append(
      node("div", "✓", "width:52px;height:52px;line-height:52px;border-radius:50%;background:#d1fae5;color:#065f46;font-size:28px;margin:auto;"),
      node("div", "Ürünün ayrıldı", "font-size:19px;font-weight:800;margin-top:8px;"),
      node("div", `${s.name} · ${x.qty}× ${d.title}`, "color:#64748b;"),
      node("div", "Kasada bu kodu söyle", "color:#64748b;font-size:12px;margin-top:12px;"),
      node("div", code, "font-size:36px;font-weight:900;letter-spacing:4px;color:#c2410c;border:2px dashed #ea580c;border-radius:14px;margin:4px 0 12px;padding:8px;"),
      time, route, done);
    back.append(sheet); document.body.append(back);
  }

  async function load() {
    const { data: { session } } = await db.auth.getSession();
    uid = session && session.user.id;
    const r = await db.from("stores").select("*");
    if (!r.error) stores = r.data;
    if (!merchant) cards();
  }

  if (merchant) new MutationObserver(settings).observe(document.getElementById("settingsBody"), { childList: true });
  else {
    new MutationObserver(cards).observe(document.getElementById("customerView"), { childList: true });
    const toast = document.getElementById("toast");
    new MutationObserver(() => {
      const m = toast.textContent.match(/^Rezerve edildi · Kod: (\S+)$/);
      if (m) confirmScreen(m[1]);
    }).observe(toast, { childList: true });
  }
  load(); setInterval(load, 15000);
})();

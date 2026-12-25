(function () {
  const merchant = new URLSearchParams(location.search).has("esnaf");
  const db = supabase.createClient("https://aralpnbvuuhvyowlvrlz.supabase.co", "sb_publishable_dykmf0tSRm3pjfFLGhn4FA_p3oIMnsy",
    { auth: merchant ? { storageKey: "indirva-esnaf" } : { persistSession: false, storageKey: "indirva-urun-oku" } });
  const root = document.getElementById(merchant ? "merchantView" : "customerView");
  let deals = [], sales = [], period = "all", uid = null, own = null;
  const tl = v => v.toLocaleString("tr-TR", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " TL";
  const set = (el, t) => { if (el && el.textContent !== t) el.textContent = t; };
  const src = (img, url) => { if (img && url && img.getAttribute("src") !== url) img.src = url; };

  const css = document.createElement("style");
  css.textContent = `
    .u-donem { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; margin-bottom: 10px; }
    .u-donem button.sec { background: #ea580c; border-color: #ea580c; color: #fff; }
    .u-islem { display: grid; grid-template-columns: 1fr 1fr; gap: 6px; padding: 0 0 8px; }
    .u-islem .btn { font-size: 12px; padding: 8px; }
  `;
  document.head.append(css);

  function button(text, cls, run) {
    const b = document.createElement("button");
    b.type = "button"; b.className = "btn " + cls; b.textContent = text; b.onclick = run;
    return b;
  }

  async function shrink(file) {
    const url = URL.createObjectURL(file), img = new Image();
    img.src = url; await img.decode();
    const k = Math.min(1, 800 / Math.max(img.width, img.height)), c = document.createElement("canvas");
    c.width = img.width * k; c.height = img.height * k;
    c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
    URL.revokeObjectURL(url);
    return new Promise(done => c.toBlob(done, "image/jpeg", 0.85));
  }

  function upload(deal, btn) {
    const input = document.createElement("input");
    input.type = "file"; input.accept = "image/*";
    input.onchange = async () => {
      if (!input.files[0]) return;
      btn.textContent = "Yükleniyor…";
      try {
        const path = `${deal.store_id}/${deal.id}-${Date.now()}.jpg`;
        const up = await db.storage.from("urunler").upload(path, await shrink(input.files[0]), { contentType: "image/jpeg" });
        if (up.error) throw up.error;
        const image_url = db.storage.from("urunler").getPublicUrl(path).data.publicUrl;
        const res = await db.from("deals").update({ image_url }).eq("id", deal.id).select();
        if (res.error || !res.data.length) throw new Error();
        await load();
      } catch (e) { alert("Fotoğraf yüklenemedi"); }
      btn.textContent = "Fotoğraf yükle";
    };
    input.click();
  }

  async function toggle(deal) {
    if (deal.active && !confirm("Ürün yayından kaldırılsın mı?")) return;
    const res = await db.from("deals").update({ active: !deal.active }).eq("id", deal.id).select();
    if (res.error || !res.data.length) return alert("Kaydedilemedi");
    await load();
  }

  function totals() {
    const hero = root.querySelector(".e-hero");
    if (!hero || !own) return;
    let bar = root.querySelector(".u-donem");
    if (!bar) {
      bar = document.createElement("div"); bar.className = "u-donem";
      [["day", "Bugün"], ["week", "Bu hafta"], ["all", "Tümü"]].forEach(([key, label]) => {
        const b = button(label, "", () => { period = key; paint(); });
        b.dataset.period = key; bar.append(b);
      });
      hero.before(bar);
    }
    bar.querySelectorAll("button").forEach(b => b.classList.toggle("sec", b.dataset.period === period));
    const from = new Date(); from.setHours(0, 0, 0, 0);
    if (period === "week") from.setDate(from.getDate() - ((from.getDay() + 6) % 7));
    let qty = 0, gross = 0, pre = 0;
    sales.forEach(x => {
      if (period !== "all" && new Date(x.created_at) < from) return;
      const d = deals.find(y => y.id === x.deal_id);
      qty += x.qty; gross += Number(x.total || (d ? d.price * x.qty : 0)); pre += Number(x.prepay);
    });
    const fee = Math.round(gross * 10) / 100;
    set(hero.querySelector(".e-ciro"), tl(gross));
    const alt = hero.querySelector(".e-alt");
    if (alt) {
      const star = alt.textContent.split(" · ⭐")[1];
      set(alt, `${period === "day" ? "Bugünkü" : period === "week" ? "Haftalık" : "Toplam"} ciro · ${qty} satış${star ? " · ⭐" + star : ""}`);
    }
    const values = { "Uygulamadan": pre, "Kasadan alınan": gross - pre, "Net Hakediş": gross - fee, "Platformdan alacağın": pre - fee, "Komisyon (%10)": fee };
    root.querySelectorAll(".kpi-box").forEach(b => {
      const k = b.querySelector(".kpi-label").textContent;
      if (k in values) set(b.querySelector(".kpi-val"), tl(values[k]));
    });
  }

  const watch = new MutationObserver(paint);
  function paint() {
    watch.disconnect();
    const byId = id => deals.find(d => String(d.id) === id);
    if (merchant) {
      totals();
      root.querySelectorAll("[data-extend]").forEach(x => {
        const d = byId(x.dataset.extend), row = x.closest(".stock-item");
        if (!d || !row) return;
        src(row.querySelector("img"), d.image_url);
        let box = row.nextElementSibling;
        if (!box || !box.classList.contains("u-islem")) {
          box = document.createElement("div"); box.className = "u-islem"; row.after(box);
        }
        if (box.dataset.v !== String(d.active)) {
          box.dataset.v = d.active;
          const photo = button("Fotoğraf yükle", "", () => upload(byId(x.dataset.extend), photo));
          box.replaceChildren(photo, button(d.active ? "Yayından kaldır" : "Yayına al", d.active ? "btn-rose-soft" : "btn-emerald", () => toggle(byId(x.dataset.extend))));
        }
        row.querySelectorAll(".qty-btn, [data-extend]").forEach(b => { b.disabled = !d.active; });
      });
    } else {
      root.querySelectorAll(".deal-card").forEach(card => {
        const d = byId(card.querySelector("[data-lock]").dataset.lock);
        if (!d) return;
        card.style.display = d.active === false ? "none" : "";
        src(card.querySelector("img"), d.image_url);
      });
      root.querySelectorAll(".serit-oge").forEach(item => {
        const d = deals.find(y => y.title === item.querySelector("b").textContent);
        if (!d) return;
        item.style.display = d.active === false ? "none" : "";
        src(item.querySelector("img"), d.image_url);
      });
    }
    watch.observe(root, { childList: true, characterData: true, subtree: true });
  }

  async function load() {
    const d = await db.from("deals").select("*");
    if (d.error) return;
    deals = d.data;
    if (merchant) {
      const { data: { session } } = await db.auth.getSession();
      uid = session && session.user.id; own = null; sales = [];
      if (uid) {
        const s = await db.from("stores").select("*").eq("owner", uid);
        own = s.data && s.data[0];
        if (own) {
          const r = await db.from("reservations").select("*").eq("status", "delivered");
          const mine = new Set(deals.filter(x => x.store_id === own.id).map(x => x.id));
          sales = (r.data || []).filter(x => mine.has(x.deal_id));
        }
      }
    }
    paint();
  }
  load(); setInterval(load, 6000);
})();

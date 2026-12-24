(function () {
  const root = document.getElementById("customerView");
  if (!root) return;
  let open = false;
  const css = document.createElement("style");
  css.textContent = `
    .map-card.kapali #dealMap { margin-bottom: -185px; visibility: hidden; }
    .map-card.kapali #dealMap.expanded { margin-bottom: -320px; }
    .map-card.kapali .map-actions { visibility: hidden; }
    .map-card .map-head { cursor: pointer; min-height: 42px; }
    .serit { overflow: hidden; margin-bottom: 12px; }
    .serit-ic { display: flex; width: max-content; animation: kay 24s linear infinite; }
    .serit:active .serit-ic { animation-play-state: paused; }
    .serit-oge { display: flex; align-items: center; gap: 8px; width: 210px; margin-right: 8px; padding: 8px; border: none; border-radius: 14px; background: #0f172a; color: #fff; text-align: left; font: inherit; cursor: pointer; }
    .serit-oge img { width: 48px; height: 48px; border-radius: 10px; object-fit: cover; }
    .serit-oge span { min-width: 0; flex: 1; }
    .serit-oge b, .serit-oge small { display: block; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .serit-oge em { display: block; font-style: normal; font-size: 11px; color: #cbd5e1; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
    .serit-oge b { font-size: 12px; }
    .serit-oge small { font-size: 12px; font-weight: 800; color: #6ee7b7; }
    @keyframes kay { to { transform: translateX(-50%); } }
    @media (prefers-reduced-motion: reduce) { .serit { overflow-x: auto; } .serit-ic { animation: none; } }
  `;
  document.head.append(css);

  function strip() {
    if (root.querySelector(".serit")) return;
    const deals = [...root.querySelectorAll(".deal-card")].filter(c => !c.querySelector(".lock-btn").disabled);
    if (!deals.length) return;
    const box = document.createElement("div"), inner = document.createElement("div");
    box.className = "serit"; inner.className = "serit-ic";
    // app yeniden çizince şerit başa dönmesin
    inner.style.animationDelay = `-${(Date.now() / 1000) % 24}s`;
    const list = [];
    while (list.length < 4) list.push(...deals);
    [...list, ...list].forEach(card => {
      const item = document.createElement("button"), img = document.createElement("img"), text = document.createElement("span");
      const name = document.createElement("b"), price = document.createElement("small"), shop = document.createElement("em");
      shop.textContent = card.querySelector(".deal-store strong").textContent;
      item.type = "button"; item.className = "serit-oge";
      img.src = card.querySelector("img").src; img.alt = "";
      name.textContent = card.querySelector(".deal-title").textContent;
      price.textContent = `${card.querySelector(".price-now").textContent} · ${card.querySelector(".discount-badge").textContent}`;
      text.append(shop, name, price); item.append(img, text);
      item.onclick = () => card.querySelector(".lock-btn").click();
      inner.append(item);
    });
    box.append(inner);
    root.prepend(box);
  }

  function map() {
    const card = root.querySelector(".map-card");
    if (!card || card.dataset.ust) return;
    card.dataset.ust = "1";
    const head = card.querySelector(".map-head"), title = card.querySelector(".map-title"), name = title.textContent;
    const show = () => { card.classList.toggle("kapali", !open); title.textContent = `${open ? "▾" : "▸"} ${name}`; };
    head.onclick = e => { if (e.target.closest("button")) return; open = !open; show(); };
    show();
  }

  // boş "Aktif rezervasyon yok" kutusunu gizle
  function empty() {
    const first = root.querySelector(".card");
    if (first && first.textContent.trim() === "Aktif rezervasyon yok") first.style.display = "none";
  }

  const watch = new MutationObserver(paint);
  function paint() {
    watch.disconnect();
    empty(); strip(); map();
    watch.observe(root, { childList: true, subtree: true });
  }
  paint();
})();

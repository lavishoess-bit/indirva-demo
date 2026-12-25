(function () {
  // "Gelmedi" için onay
  document.addEventListener("click", e => {
    if (e.target.closest("[data-noshow]") && !confirm("Müşteri gelmedi olarak işaretlensin mi? Bu işlem geri alınamaz.")) {
      e.preventDefault();
      e.stopImmediatePropagation();
    }
  }, true);

  function fix() {
    // 24 saatten uzun sayaçlar gün olarak
    document.querySelectorAll("[data-deal-timer]").forEach(el => {
      const m = el.textContent.match(/(\d+):\d\d:\d\d/);
      if (m && +m[1] >= 24) el.textContent = `⚡ ${Math.floor(m[1] / 24)} gün`;
    });
    // 1000 m üstü km olarak
    document.querySelectorAll(".deal-store, .leaflet-popup-content span").forEach(el => {
      el.childNodes.forEach(n => {
        if (n.nodeType !== 3) return;
        const t = n.textContent.replace(/~(\d{4,}) m\b/, (_, d) => `~${(d / 1000).toFixed(1).replace(".", ",")} km`);
        if (t !== n.textContent) n.textContent = t;
      });
    });
    // kod doğrulama özet kutularının üstünde
    const input = document.querySelector("#merchantView #codeInput");
    const grid = document.querySelector("#merchantView .kpi-grid");
    if (input && grid) {
      const card = input.closest(".card");
      if (grid.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING) grid.before(card);
    }
  }
  new MutationObserver(fix).observe(document.body, { childList: true, characterData: true, subtree: true });
  fix();
})();

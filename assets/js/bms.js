/* Home page ticket picker, BookMyShow-style:
   category list → "Add" → quantity stepper → sticky bar with total → Proceed.
   Proceed opens book.html?q=DIA:2,GLD:1 where the best seats are pre-selected. */
(function () {
  "use strict";
  const { EVENT, SEATS, Store, inr } = window.SJZ;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const MAX = EVENT.maxPerOrder;

  const qty = {};          // tierId -> count
  let avail = {};          // tierId -> seats free right now

  const total = () => Object.values(qty).reduce((a, n) => a + n, 0);

  function tierInfo(t, status) {
    const all = SEATS.filter((s) => s.tier === t.id && !EVENT.blocked.includes(s.id));
    const left = all.filter((s) => !status[s.id]).length;
    const rows = [...new Set(all.map((s) => s.row))];
    const floor = all[0] && all[0].section === "balcony" ? "Balcony" : "Ground floor";
    return { all, left, rows, floor };
  }

  function render() {
    const box = $("#bms-cats"); if (!box) return;
    const status = Store.seatStatus();
    avail = {};
    box.innerHTML = EVENT.tiers.map((t) => {
      const { all, left, rows, floor } = tierInfo(t, status);
      avail[t.id] = left;
      if (qty[t.id] > left) qty[t.id] = left;               // someone else bought seats meanwhile
      const n = qty[t.id] || 0;
      const pct = all.length ? left / all.length : 0;
      const tag = left === 0 ? '<span class="bms-tag out">Sold out</span>'
        : pct < 0.2 ? `<span class="bms-tag fast">Only ${left} left</span>`
        : pct < 0.5 ? '<span class="bms-tag fast">Filling fast</span>' : "";
      const rowsLabel = rows.length > 1 ? `Rows ${rows[0]}–${rows[rows.length - 1]}` : `Row ${rows[0]}`;
      const control = left === 0
        ? '<button class="bms-add" type="button" disabled>Sold out</button>'
        : n === 0
          ? `<button class="bms-add" type="button" data-add="${t.id}" aria-label="Add ${esc(t.name)} ticket">Add</button>`
          : `<div class="bms-step" role="group" aria-label="${esc(t.name)} quantity">
               <button type="button" data-dec="${t.id}" aria-label="Remove one ${esc(t.name)} ticket">−</button>
               <output aria-live="polite">${n}</output>
               <button type="button" data-inc="${t.id}" aria-label="Add one ${esc(t.name)} ticket"${n >= left || total() >= MAX ? " disabled" : ""}>+</button>
             </div>`;
      return `<li class="bms-cat${n ? " on" : ""}${left === 0 ? " out" : ""}" style="--tc:${t.color}">
        <div class="bms-cat-info">
          <h4>${esc(t.name)} ${tag}</h4>
          <p class="bms-price">${inr(t.price)}</p>
          <p class="bms-desc">${floor} · ${rowsLabel}${left ? ` · ${left} seats available` : ""}</p>
        </div>
        <div class="bms-ctl">${control}</div>
      </li>`;
    }).join("");
    const from = $("#mf-from"); if (from) from.textContent = inr(Math.min(...EVENT.tiers.map((t) => t.price)));
    renderBar();
  }

  function renderBar() {
    const n = total();
    const sum = EVENT.tiers.reduce((a, t) => a + (qty[t.id] || 0) * t.price, 0);
    const parts = EVENT.tiers.filter((t) => qty[t.id]).map((t) => `${t.name} × ${qty[t.id]}`);
    $("#bms-total").textContent = inr(sum);
    $("#bms-count").textContent = `${n} ticket${n === 1 ? "" : "s"}${parts.length ? " · " + parts.join(", ") : ""}`;
    const q = EVENT.tiers.filter((t) => qty[t.id]).map((t) => `${t.id}:${qty[t.id]}`).join(",");
    $("#bms-go").href = "book.html?q=" + encodeURIComponent(q);
    $("#bms-bar").classList.toggle("show", n > 0 && inView);
    document.body.classList.toggle("bms-bar-open", n > 0 && inView);
  }

  function change(id, d) {
    const cur = qty[id] || 0;
    if (d > 0 && total() >= MAX) { if (window.SJZ.toast) window.SJZ.toast(`You can book up to ${MAX} tickets at a time.`); return; }
    if (d > 0 && cur >= avail[id]) return;
    qty[id] = Math.max(0, cur + d);
    render();
    // keep keyboard focus on the stepper after re-render
    const sel = qty[id] ? `[data-${d > 0 ? "inc" : "dec"}="${id}"]` : `[data-add="${id}"]`;
    const el = document.querySelector(sel);
    if (el && !el.disabled) el.focus(); else { const o = document.querySelector(`[data-dec="${id}"]`); if (o) o.focus(); }
  }

  // Only show the bar while the ticket section is on screen
  let inView = false;

  document.addEventListener("DOMContentLoaded", () => {
    const box = $("#bms-cats"); if (!box) return;
    render();
    box.addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b || b.disabled) return;
      if (b.dataset.add) change(b.dataset.add, +1);
      else if (b.dataset.inc) change(b.dataset.inc, +1);
      else if (b.dataset.dec) change(b.dataset.dec, -1);
    });
    $("#bms-go").addEventListener("click", (e) => { if (!total()) e.preventDefault(); });
    const sec = $("#tickets");
    const check = () => {
      const r = sec.getBoundingClientRect(), vh = window.innerHeight;
      const now = r.top < vh * 0.85 && r.bottom > vh * 0.25;
      if (now !== inView) { inView = now; renderBar(); }
    };
    // capture: this site's CSS can make <body> the scroller, so listen to scrolls from any element
    document.addEventListener("scroll", check, { passive: true, capture: true });
    window.addEventListener("resize", check);
    check();
    window.addEventListener("sjz:change", render);
  });
})();

/* Home page: ticket picker (real-ticket cards + live summary), experience-row arrows */
(function () {
  "use strict";
  const { EVENT, SEATS, Store, inr } = window.SJZ;
  const $ = (s) => document.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  function renderTickets() {
    const box = $("#mf-tix"); if (!box) return;
    const status = Store.seatStatus();
    box.innerHTML = EVENT.tiers.map((t, i) => {
      const all = SEATS.filter((s) => s.tier === t.id && !EVENT.blocked.includes(s.id));
      const left = all.filter((s) => !status[s.id]).length;
      const rows = [...new Set(all.map((s) => s.row))];
      const floor = all[0] && all[0].section === "balcony" ? "Balcony" : "Ground floor";
      const pct = all.length ? left / all.length : 0;
      const label = left === 0 ? "Sold out" : pct < 0.2 ? `Only ${left} left` : `${left} seats available`;
      const dot = left === 0 ? "#ef4444" : pct < 0.2 ? "#f59e0b" : "#22c55e";
      return `<div class="tkt reveal${left === 0 ? " soldout" : ""}" role="radio" aria-checked="false" tabindex="${i === 0 ? 0 : -1}" data-id="${t.id}" data-name="${esc(t.name)}" data-price="${t.price}" style="--tc:${t.color};--d:${i * 0.06}s">
        <div class="main">
          <img class="logo" src="assets/img/rhythm-of-love-title.webp" alt="">
          <div>
            <p class="tier">${esc(t.name)}<small>${floor} · Live musical concert</small></p>
            <div class="rowinfo"><span>ROWS <b>${rows[0]}–${rows[rows.length - 1]}</b></span><span>DATE <b>13.02.2027</b></span><span>TIME <b>6.00 PM</b></span><span>VENUE <b>KAMARAJAR ARANGAM</b></span></div>
            <span class="avail"><i style="background:${dot}"></i>${label}</span>
          </div>
        </div>
        <span class="perf" aria-hidden="true"></span>
        <div class="stub">
          <span class="admit">ADMIT ONE</span>
          <span class="price">${inr(t.price)}<small>PER SEAT</small></span>
          <span class="barcode" aria-hidden="true"></span>
          <span class="pick"><span class="rb"></span>${left === 0 ? "Sold out" : "Select"}</span>
        </div>
      </div>`;
    }).join("");
    const min = Math.min(...EVENT.tiers.map((t) => t.price));
    const from = $("#mf-from"); if (from) from.textContent = inr(min);
    // reveal newly added items
    requestAnimationFrame(() => box.querySelectorAll(".reveal").forEach((e) => e.classList.add("in")));
  }

  function select(el) {
    document.querySelectorAll(".tkt").forEach((t) => { t.setAttribute("aria-checked", t === el); t.tabIndex = t === el ? 0 : -1; });
    $("#sum-tier").textContent = el.dataset.name + " ticket";
    $("#sum-tier").classList.add("set");
    $("#sum-price").textContent = inr(+el.dataset.price) + " / seat";
    const go = $("#sum-go");
    go.href = "book.html?tier=" + encodeURIComponent(el.dataset.id);
    go.textContent = "Choose your " + el.dataset.name + " seats →";
    go.classList.remove("disabled"); go.removeAttribute("aria-disabled");
    document.querySelectorAll(".mf-steps li").forEach((li, i) => li.classList.toggle("on", i <= 1));
  }

  function wire() {
    const box = $("#mf-tix");
    // the ticket-card picker only exists on pages that still use it (index.html now uses bms.js)
    if (box) {
      box.addEventListener("click", (e) => { const t = e.target.closest(".tkt"); if (t) select(t); });
      box.addEventListener("keydown", (e) => {
        const list = [...box.querySelectorAll(".tkt:not(.soldout)")], cur = document.activeElement.closest(".tkt"), i = list.indexOf(cur);
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); if (cur) select(cur); }
        if (e.key === "ArrowDown" || e.key === "ArrowRight") { e.preventDefault(); const n = list[Math.min(list.length - 1, i + 1)]; n.focus(); select(n); }
        if (e.key === "ArrowUp" || e.key === "ArrowLeft") { e.preventDefault(); const n = list[Math.max(0, i - 1)]; n.focus(); select(n); }
      });
    }
    document.querySelectorAll("[data-scroll]").forEach((b) => b.addEventListener("click", () => {
      const g = $("#mf-genres"); g.scrollBy({ left: +b.dataset.scroll * g.clientWidth * 0.6, behavior: "smooth" });
    }));
    // highlight current nav link
    const links = [...document.querySelectorAll(".mf-links > a")];
    const io = new IntersectionObserver((en) => en.forEach((x) => { if (x.isIntersecting) links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + x.target.id)); }), { rootMargin: "-45% 0px -50% 0px" });
    ["top", "lineup", "tickets", "venue", "contact"].forEach((id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  renderTickets();
  document.addEventListener("DOMContentLoaded", () => { wire(); window.addEventListener("sjz:change", renderTickets); });
})();

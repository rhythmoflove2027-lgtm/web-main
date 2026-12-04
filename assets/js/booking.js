/* Booking flow: seat selection → details → payment → QR tickets */
(function () {
  "use strict";
  const { EVENT, SEATS, SEAT_INDEX, tierOf, inr, Store, renderTickets, confetti, toast, esc } = window.SJZ;
  const $ = (s) => document.querySelector(s);

  const selected = new Set();
  let filter = null;
  let zoom = 1;
  let holdExpires = 0, holdTimer = null;
  let method = "UPI";

  /* ---------- Steps ---------- */
  function goStep(n) {
    const panes = ["pane-seats", "pane-details", null, "pane-tickets"];
    document.querySelectorAll(".pane").forEach((p) => p.classList.remove("on"));
    if (panes[n]) $("#" + panes[n]).classList.add("on");
    document.querySelectorAll("#steps li").forEach((li, i) => {
      li.classList.toggle("on", i === n);
      li.classList.toggle("done", i < n);
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- Seat map ---------- */
  function buildMap() {
    const map = $("#seatmap");
    // Drawn like a cinema seat layout: back rows (balcony) at the top, stage at the bottom.
    const html = [];
    let lastSection = null, lastTier = null, rowCounter = 0;
    const rows = {};
    SEATS.forEach((s) => (rows[s.row] = rows[s.row] || []).push(s));
    for (const [row, seats] of Object.entries(rows).reverse()) {
      const section = seats[0].section;
      const t = tierOf(seats[0].tier);
      if (section !== lastSection && lastSection !== null) html.push('<div class="floor-gap" aria-hidden="true"></div>');
      if (t.id !== lastTier) {
        // category heading, e.g. "₹4,999 DIAMOND · Ground floor"
        html.push(`<div class="tier-label" style="--tc:${t.color}" data-tier-label="${t.id}"><b>${inr(t.price)}</b> ${t.name}<small>${section === "ground" ? "Ground floor" : "Balcony"}</small></div>`);
        lastTier = t.id;
      }
      lastSection = section;
      const tc = t.color;
      const blocks = [0, 1, 2].map((b) => seats.filter((s) => s.block === b));
      html.push(`<div class="srow" style="--tc:${tc};--ri:${rowCounter++}"><span class="rl">${row}</span>`);
      blocks.forEach((blk, bi) => {
        html.push('<div class="sblock">');
        blk.forEach((s) => html.push(`<button type="button" class="seat" data-id="${s.id}" data-tier="${s.tier}" aria-label="Seat ${s.id}, ${tierOf(s.tier).name}, ${inr(tierOf(s.tier).price)}">${s.num}</button>`));
        html.push("</div>");
        if (bi < 2) html.push('<div class="aisle"></div>');
      });
      html.push(`<span class="rl">${row}</span></div>`);
    }
    html.push('<div class="stage-shape" aria-hidden="true"></div><p class="stage-note">Stage this way</p>');
    map.innerHTML = html.join("");
    refreshStatus();
  }

  function refreshStatus() {
    const status = Store.seatStatus();
    let lost = [];
    document.querySelectorAll(".seat").forEach((el) => {
      const id = el.dataset.id;
      const st = status[id];
      const taken = st && st !== "mine";
      if (taken && selected.has(id)) { selected.delete(id); lost.push(id); }
      el.disabled = !!taken;
      el.classList.toggle("sold", st === "sold");
      el.classList.toggle("held", st === "held");
      el.classList.toggle("blocked", st === "blocked");
      el.classList.toggle("sel", selected.has(id));
      el.classList.toggle("dim", !!filter && el.dataset.tier !== filter);
      el.setAttribute("aria-pressed", selected.has(id));
    });
    if (lost.length) { toast(`Seat ${lost.join(", ")} was just booked by someone else.`); renderSummary(); }
  }

  function toggleSeat(el) {
    const id = el.dataset.id;
    if (selected.has(id)) selected.delete(id);
    else {
      if (selected.size >= EVENT.maxPerOrder) { toast(`You can book up to ${EVENT.maxPerOrder} seats at a time.`); return; }
      selected.add(id);
    }
    el.classList.toggle("sel", selected.has(id));
    el.setAttribute("aria-pressed", selected.has(id));
    renderSummary();
  }

  function renderSummary() {
    const items = [...selected].map((id) => SEAT_INDEX[id]).sort((a, b) => a.row.localeCompare(b.row) || a.num - b.num);
    const total = items.reduce((a, s) => a + tierOf(s.tier).price, 0);
    const html = items.length
      ? items.map((s) => {
          const t = tierOf(s.tier);
          return `<div class="sel-item"><span style="display:flex;align-items:center;gap:10px"><i class="sw" style="background:${t.color}"></i><span><b>${s.id}</b> <small class="muted">${t.name}</small></span></span><span style="display:flex;align-items:center;gap:6px">${inr(t.price)}<button class="x" data-rm="${s.id}" aria-label="Remove seat ${s.id}">×</button></span></div>`;
        }).join("")
      : '<div class="empty-sel">Tap seats on the map to select them</div>';
    $("#sel-list").innerHTML = html;
    $("#sel-list-2").innerHTML = items.map((s) => `<div class="sel-item"><span><b>${s.id}</b> <small class="muted">${tierOf(s.tier).name}</small></span><span>${inr(tierOf(s.tier).price)}</span></div>`).join("");
    animateNumber($("#total"), total);
    $("#total-2").textContent = inr(total);
    $("#to-details").disabled = items.length === 0;
    $("#to-details").textContent = items.length ? `Pay ${inr(total)}` : "Select seats";
    const pill = $("#qty-pill");
    if (pill) pill.textContent = `${items.length} Ticket${items.length === 1 ? "" : "s"}`;
  }

  function animateNumber(el, to) {
    const from = parseInt(el.textContent.replace(/\D/g, "")) || 0;
    const t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / 450);
      el.textContent = inr(Math.round(from + (to - from) * (1 - Math.pow(1 - p, 3))));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- Map interactions: click, tooltip, filter, zoom, drag ---------- */
  function wireMap() {
    const map = $("#seatmap"), tip = $("#seat-tip"), vp = $("#viewport");
    map.addEventListener("click", (e) => {
      const el = e.target.closest(".seat");
      if (el && !el.disabled && !vp.dataset.moved) toggleSeat(el);
    });
    map.addEventListener("pointerover", (e) => {
      const el = e.target.closest(".seat");
      if (!el) return;
      const s = SEAT_INDEX[el.dataset.id], t = tierOf(s.tier);
      const state = el.classList.contains("blocked") ? "Reserved" : el.disabled ? "Booked" : inr(t.price);
      tip.innerHTML = `<b>Row ${s.row} · Seat ${s.num}</b>${t.name} · ${state}`;
      const r = el.getBoundingClientRect();
      tip.style.left = r.left + r.width / 2 + "px";
      tip.style.top = r.top + "px";
      tip.classList.add("show");
    });
    map.addEventListener("pointerout", (e) => { if (e.target.closest(".seat")) tip.classList.remove("show"); });
    vp.addEventListener("scroll", () => tip.classList.remove("show"));

    $("#tier-filter").innerHTML = `<button type="button" aria-pressed="true" data-t="">All</button>` +
      EVENT.tiers.map((t) => `<button type="button" aria-pressed="false" data-t="${t.id}"><span style="color:${t.color}">●</span> ${t.name} ${inr(t.price)}</button>`).join("");
    $("#tier-filter").addEventListener("click", (e) => {
      const b = e.target.closest("button"); if (!b) return;
      filter = b.dataset.t || null;
      document.querySelectorAll("#tier-filter button").forEach((x) => x.setAttribute("aria-pressed", x === b));
      refreshStatus();
      if (filter) {
        const first = map.querySelector(`.seat[data-tier="${filter}"]`);
        first && vp.scrollTo({ top: first.offsetTop * zoom - 80, behavior: "smooth" });
      }
    });

    const applyZoom = () => { map.style.zoom = zoom; };
    $("#zoom-in").onclick = () => { zoom = Math.min(2, zoom + 0.2); applyZoom(); };
    $("#zoom-out").onclick = () => { zoom = Math.max(0.6, zoom - 0.2); applyZoom(); };
    if (vp.clientWidth < map.scrollWidth) {
      // fit if possible, but keep seats large enough to tap (≥ ~14px), then centre on the stage
      zoom = Math.max(0.8, Math.floor((vp.clientWidth / map.scrollWidth) * 20) / 20);
      applyZoom();
      vp.scrollLeft = (vp.scrollWidth - vp.clientWidth) / 2;
    }

    // drag to pan (mouse)
    let down = null;
    vp.addEventListener("pointerdown", (e) => { if (e.pointerType !== "mouse") return; down = { x: e.clientX, y: e.clientY, sl: vp.scrollLeft, st: vp.scrollTop }; delete vp.dataset.moved; });
    window.addEventListener("pointermove", (e) => {
      if (!down) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y;
      if (Math.abs(dx) + Math.abs(dy) > 6) { vp.dataset.moved = "1"; vp.classList.add("dragging"); }
      vp.scrollLeft = down.sl - dx; vp.scrollTop = down.st - dy;
    });
    window.addEventListener("pointerup", () => { down = null; vp.classList.remove("dragging"); setTimeout(() => delete vp.dataset.moved, 0); });

    $("#sel-list").addEventListener("click", (e) => {
      const id = e.target.dataset.rm; if (!id) return;
      selected.delete(id); refreshStatus(); renderSummary();
    });
  }

  /* ---------- Best-available seats (used when arriving with ?q=DIA:2,GLD:1) ----------
     Picks the front-most row of the tier that has `n` free seats side by side,
     preferring the centre block and the middle of the row. If no row has
     enough adjacent seats, falls back to the free seats nearest the front centre. */
  function bestSeats(tierId, n, status) {
    const rows = {};
    SEATS.filter((s) => s.tier === tierId).forEach((s) => (rows[s.row] = rows[s.row] || []).push(s));
    const free = (s) => !status[s.id] && !selected.has(s.id);
    for (const seats of Object.values(rows)) {            // rows are in front-to-back order
      const mid = (seats[0].num + seats[seats.length - 1].num) / 2;
      let best = null;
      for (let b = 0; b < 3; b++) {
        const blk = seats.filter((s) => s.block === b);
        for (let i = 0; i + n <= blk.length; i++) {
          const run = blk.slice(i, i + n);
          if (!run.every(free)) continue;
          const score = Math.abs((run[0].num + run[n - 1].num) / 2 - mid) + (b === 1 ? 0 : 4);
          if (!best || score < best.score) best = { run, score };
        }
      }
      if (best) return best.run.map((s) => s.id);
    }
    return SEATS.filter((s) => s.tier === tierId && free(s))
      .sort((a, b) => a.rowIndex - b.rowIndex || Math.abs(a.num - 15) - Math.abs(b.num - 15))
      .slice(0, n).map((s) => s.id);
  }

  function preselectFromQuery() {
    const q = new URLSearchParams(location.search).get("q");
    if (!q) return false;
    const status = Store.seatStatus();
    const picked = [], short = [];
    q.split(",").forEach((part) => {
      const [id, num] = part.split(":");
      const t = tierOf(id);
      let n = Math.min(parseInt(num, 10) || 0, EVENT.maxPerOrder - selected.size);
      if (!t || n <= 0) return;
      const ids = bestSeats(id, n, status);
      ids.forEach((x) => selected.add(x));
      picked.push(`${ids.length} ${t.name}`);
      if (ids.length < n) short.push(t.name);
    });
    if (!picked.length) return false;
    refreshStatus(); renderSummary();
    // scroll the map so the picked seats sit in the middle of the view
    const sel = [...document.querySelectorAll(".seat.sel")];
    if (sel.length) {
      const vp = $("#viewport");
      const mid = (sel[0].offsetTop + sel[sel.length - 1].offsetTop) / 2 * zoom;
      vp.scrollTo({ top: Math.max(0, mid - vp.clientHeight / 2), behavior: "smooth" });
    }
    toast(short.length
      ? `Not enough ${short.join(" / ")} seats left together. We picked what's available; tap seats to change.`
      : `We picked the best available seats for you (${picked.join(", ")}). Tap any seat to change.`);
    return true;
  }

  /* ---------- Hold timer ---------- */
  function startHoldTimer() {
    clearInterval(holdTimer);
    const tick = () => {
      const left = Math.max(0, holdExpires - Date.now());
      $("#hold-left").textContent = `${Math.floor(left / 60000)}:${String(Math.floor((left % 60000) / 1000)).padStart(2, "0")}`;
      if (left === 0) {
        clearInterval(holdTimer);
        Store.release();
        closePay();
        toast("Your seat hold expired. Please select your seats again.");
        goStep(0); refreshStatus();
      }
    };
    tick(); holdTimer = setInterval(tick, 1000);
  }

  /* ---------- Details ---------- */
  function wireDetails() {
    $("#to-details").addEventListener("click", () => {
      const res = Store.hold([...selected]);
      if (!res.ok) { toast(`Sorry, ${res.clash.join(", ")} just got booked.`); refreshStatus(); return; }
      holdExpires = res.expires; startHoldTimer();
      goStep(1);
      setTimeout(() => $("#c-name").focus(), 400);
    });
    $("#back-seats").addEventListener("click", () => { Store.release(); clearInterval(holdTimer); goStep(0); refreshStatus(); });
    $("#details-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const f = e.target;
      const phone = f.phone.value.replace(/\D/g, "").replace(/^91(?=\d{10}$)/, "");
      const checks = [
        [f.name, f.name.value.trim().length >= 2],
        [f.phone, /^[6-9]\d{9}$/.test(phone)],
        [f.email, /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.value)],
      ];
      checks.forEach(([el, ok]) => el.classList.toggle("invalid", !ok));
      const bad = checks.find(([, ok]) => !ok);
      if (bad) { bad[0].focus(); toast("Please check the highlighted fields."); return; }
      if (!f.terms.checked) { toast("Please accept the ticket terms to continue."); return; }
      openPay();
    });
  }

  /* ---------- Payment (placeholder for the real gateway) ----------
     Production flow (e.g. Razorpay):
       1. POST /api/orders {seats}     → server re-checks hold, creates gateway order
       2. open gateway checkout with order_id
       3. gateway → POST /api/payments/verify (signature)  AND  webhook
       4. server marks booking paid, issues signed tickets, sends SMS/WhatsApp/email */
  function openPay() {
    const total = [...selected].reduce((a, id) => a + tierOf(SEAT_INDEX[id].tier).price, 0);
    $("#pay-amount").textContent = inr(total);
    $("#pay-go").textContent = `Pay ${inr(total)}`;
    $("#pay-box").classList.remove("busy");
    $("#pay-modal").classList.add("open");
    document.querySelectorAll("#steps li").forEach((li, i) => { li.classList.toggle("on", i === 2); li.classList.toggle("done", i < 2); });
  }
  function closePay() {
    $("#pay-modal").classList.remove("open");
    document.querySelectorAll("#steps li").forEach((li, i) => { li.classList.toggle("on", i === 1); li.classList.toggle("done", i < 1); });
  }
  function wirePay() {
    document.querySelectorAll(".pay-method").forEach((b) => b.addEventListener("click", () => {
      document.querySelectorAll(".pay-method").forEach((x) => x.classList.remove("on"));
      b.classList.add("on"); method = b.dataset.m;
    }));
    $("#pay-cancel").addEventListener("click", closePay);
    $("#pay-go").addEventListener("click", () => {
      $("#pay-box").classList.add("busy");
      setTimeout(() => {
        const f = $("#details-form");
        const seatIds = [...selected];
        selected.clear(); // clear first so the "sold" refresh doesn't treat our own seats as lost
        const booking = Store.createBooking({
          seatIds,
          customer: { name: f.name.value.trim(), phone: f.phone.value.replace(/\D/g, "").slice(-10), email: f.email.value.trim(), optIn: f.optIn.checked },
          payment: { method, ref: "test_" + Math.random().toString(36).slice(2, 12) },
          source: new URLSearchParams(location.search).get("utm_source") || "web",
        });
        clearInterval(holdTimer);
        $("#pay-modal").classList.remove("open");
        showTickets(booking);
      }, 1600);
    });
  }

  function showTickets(booking) {
    selected.clear();
    goStep(3);
    $("#success-sub").innerHTML = `Booking <b>${esc(booking.id)}</b> · ${booking.tickets.length} ticket${booking.tickets.length > 1 ? "s" : ""} · ${inr(booking.amount)} paid via ${esc(booking.payment.method)}`;
    $("#ticket-link").href = "ticket.html?b=" + encodeURIComponent(booking.id);
    renderTickets(booking, $("#tickets"));
    setTimeout(() => confetti(), 300);
  }

  /* ---------- Init ---------- */
  document.addEventListener("DOMContentLoaded", () => {
    Store.release(); // clear any stale hold from this tab
    buildMap();
    wireMap();
    wireDetails();
    wirePay();
    renderSummary();
    // Arriving from the home page ticket picker (?q=DIA:2,GLD:1): pre-select the best seats.
    // Older links (?tier=GLD) still just pre-filter the map to that tier.
    if (!preselectFromQuery()) {
      const want = new URLSearchParams(location.search).get("tier");
      const btn = want && document.querySelector(`#tier-filter button[data-t="${CSS.escape(want)}"]`);
      if (btn) setTimeout(() => btn.click(), 600);
    }
    window.addEventListener("sjz:change", refreshStatus);
    setInterval(refreshStatus, 15000); // expire other people's holds
    window.addEventListener("beforeunload", () => { if (!$("#pane-tickets").classList.contains("on")) Store.release(); });
  });
})();

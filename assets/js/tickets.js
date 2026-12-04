/* Renders QR e-tickets for a booking (used by book.html and ticket.html) */
(function () {
  "use strict";
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function renderTickets(booking, container) {
    const { EVENT, qrPayload, qrSvg, inr } = window.SJZ;
    const d = new Date(EVENT.date);
    container.innerHTML = booking.tickets.map((t, i) => `
      <article class="eticket" style="--i:${i}">
        ${t.checkedInAt ? '<div class="et-used">USED</div>' : ""}
        <div class="et-top">
          <div class="brand"><img src="assets/img/sj-logo-gold.webp" alt="SJ STUDIOZ"><small style="letter-spacing:.2em;opacity:.7">E-TICKET ${i + 1}/${booking.tickets.length}</small></div>
          <div class="et-title">The Rhythm <em>of</em> Love</div>
          <small style="opacity:.7">${esc(EVENT.venue)}, ${esc(EVENT.city)}</small>
          <div class="et-grid">
            <div><small>Date</small><b>${d.toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" })}</b></div>
            <div><small>Seat</small><b>${esc(t.seat)}</b></div>
            <div><small>Tier</small><b>${esc(t.tierName)}</b></div>
            <div><small>Name</small><b>${esc(booking.customer.name.split(" ")[0])}</b></div>
            <div><small>Price</small><b>${inr(t.price)}</b></div>
            <div><small>Booking</small><b style="font-size:.8rem">${esc(booking.id)}</b></div>
          </div>
        </div>
        <div class="et-perf"></div>
        <div class="et-bottom">
          <div class="et-qr">${qrSvg(qrPayload(booking.id, t))}</div>
          <div style="display:grid;gap:6px">
            <small style="opacity:.6;letter-spacing:.18em;font-size:.62rem">TICKET CODE</small>
            <span class="et-code">${esc(t.code)}</span>
            <small style="opacity:.6;font-size:.72rem">Show this QR at the gate. One scan per seat.</small>
          </div>
        </div>
      </article>`).join("");
  }
  window.SJZ = Object.assign(window.SJZ || {}, { renderTickets, esc });
})();

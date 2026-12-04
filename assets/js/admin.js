/* Organiser dashboard: live sales, bookings, gate check-in, customers */
(function () {
  "use strict";
  const { EVENT, SEATS, Store, inr, fmtDateTime, toast, esc } = window.SJZ;
  const $ = (s) => document.querySelector(s);
  const PASS = "sjstudioz"; // prototype only. Real auth happens on the server.
  let lastCount = -1;

  /* ---------- Gate ---------- */
  function gate() {
    if (sessionStorage.getItem("sjz_admin") === "1") return open();
    $("#gate-form").addEventListener("submit", (e) => {
      e.preventDefault();
      if (e.target.pin.value === PASS) { sessionStorage.setItem("sjz_admin", "1"); open(); }
      else { e.target.classList.remove("shake"); void e.target.offsetWidth; e.target.classList.add("shake"); }
    });
  }
  function open() { $("#gate").hidden = true; $("#gate").style.display = "none"; $("#dash").hidden = false; render(); }

  /* ---------- Navigation ---------- */
  function nav() {
    document.querySelectorAll(".side [data-view]").forEach((b) => b.addEventListener("click", () => {
      document.querySelectorAll(".side [data-view]").forEach((x) => x.classList.toggle("on", x === b));
      document.querySelectorAll(".view").forEach((v) => v.classList.toggle("on", v.id === "v-" + b.dataset.view));
      $("#view-title").textContent = b.textContent.trim();
      if (b.dataset.view === "checkin") setTimeout(() => $("#manual input").focus(), 50);
      render();
    }));
    $("#logout").onclick = () => { sessionStorage.removeItem("sjz_admin"); location.reload(); };
    $("#seed").onclick = () => { Store.seedDemo(); toast("Sample bookings added (marked “sample”)."); };
    $("#reset").onclick = () => { if (confirm("Delete ALL bookings stored in this browser?")) { Store.reset(); toast("All data cleared."); } };
  }

  const shortInr = (n) => n >= 1e7 ? "₹" + (n / 1e7).toFixed(1) + "Cr" : n >= 1e5 ? "₹" + (n / 1e5).toFixed(1) + "L" : n >= 1e3 ? "₹" + Math.round(n / 1e3) + "K" : "₹" + n;
  const paid = () => Store.all().bookings.filter((b) => b.status === "paid");

  /* ---------- Overview ---------- */
  function renderOverview() {
    const bookings = paid();
    const tickets = bookings.flatMap((b) => b.tickets);
    const revenue = bookings.reduce((a, b) => a + b.amount, 0);
    const sellable = SEATS.length - EVENT.blocked.length;
    const checked = tickets.filter((t) => t.checkedInAt).length;
    const today = new Date().toDateString();
    const todayRev = bookings.filter((b) => new Date(b.createdAt).toDateString() === today).reduce((a, b) => a + b.amount, 0);
    const kpis = [
      ["Revenue", inr(revenue), `${inr(todayRev)} today`],
      ["Tickets sold", tickets.length.toLocaleString("en-IN"), `${Math.round((tickets.length / sellable) * 100)}% of ${sellable} seats`],
      ["Bookings", bookings.length.toLocaleString("en-IN"), `${(tickets.length / (bookings.length || 1)).toFixed(1)} tickets per order`],
      ["Avg order", inr(Math.round(revenue / (bookings.length || 1))), "per booking"],
      ["Checked in", checked.toLocaleString("en-IN"), `${tickets.length ? Math.round((checked / tickets.length) * 100) : 0}% of sold`],
    ];
    const flash = lastCount !== -1 && lastCount !== bookings.length;
    $("#kpis").innerHTML = kpis.map(([l, v, d]) => `<div class="kpi${flash ? " flash" : ""}"><small>${l}</small><b>${v}</b><span class="delta">${d}</span></div>`).join("");

    dailyChart(bookings);

    $("#tier-bars").innerHTML = EVENT.tiers.map((t) => {
      const cap = SEATS.filter((s) => s.tier === t.id && !EVENT.blocked.includes(s.id)).length;
      const sold = tickets.filter((x) => x.tier === t.id).length;
      const rev = sold * t.price;
      return hbar(`${t.name} <small class="muted">${inr(t.price)}</small>`, `${sold} / ${cap} · ${shortInr(rev)}`, sold / cap);
    }).join("");

    const ch = {};
    bookings.forEach((b) => (ch[b.source] = (ch[b.source] || 0) + 1));
    const chMax = Math.max(1, ...Object.values(ch));
    $("#channel-bars").innerHTML = Object.entries(ch).sort((a, b) => b[1] - a[1])
      .map(([k, v]) => hbar(esc(k), `${v} booking${v > 1 ? "s" : ""}`, v / chMax)).join("") || '<p class="hint">No bookings yet.</p>';

    const recent = [...bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 8);
    $("#recent").innerHTML = recent.map((b, i) => `<tr class="${flash && i === 0 ? "new" : ""}"><td>${fmtDateTime(b.createdAt)}</td><td>${esc(b.id)}</td><td>${esc(b.customer.name)}</td><td>${b.tickets.map((t) => t.seat).join(", ")}</td><td>${inr(b.amount)}</td><td>${esc(b.source)}</td></tr>`).join("")
      || '<tr><td colspan="6" class="muted">No bookings yet. Make one on the booking page, or click “Load sample data”.</td></tr>';
    lastCount = bookings.length;
    requestAnimationFrame(() => document.querySelectorAll(".hbar-fill").forEach((f) => (f.style.width = f.dataset.w)));
  }

  function hbar(label, value, frac) {
    return `<div class="hbar"><div class="hbar-top"><span>${label}</span><span>${value}</span></div><div class="hbar-track"><div class="hbar-fill" data-w="${Math.min(100, frac * 100).toFixed(1)}%"></div></div></div>`;
  }

  /* Single-series column chart: one hue, 2px gaps, rounded data-end, hover tooltip */
  function dailyChart(bookings) {
    const days = 21, W = 640, H = 220, pad = { l: 46, r: 8, t: 10, b: 26 };
    const buckets = [];
    const start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() - (days - 1));
    for (let i = 0; i < days; i++) { const d = new Date(start); d.setDate(d.getDate() + i); buckets.push({ d, v: 0, n: 0 }); }
    bookings.forEach((b) => {
      const i = Math.floor((new Date(b.createdAt) - start) / 864e5);
      if (i >= 0 && i < days) { buckets[i].v += b.amount; buckets[i].n++; }
    });
    const max = Math.max(1000, ...buckets.map((b) => b.v));
    const nice = Math.pow(10, Math.floor(Math.log10(max))) * ([1, 2, 2.5, 5, 10].find((m) => m * Math.pow(10, Math.floor(Math.log10(max))) >= max) || 10);
    const iw = W - pad.l - pad.r, ih = H - pad.t - pad.b, bw = iw / days;
    const y = (v) => pad.t + ih - (v / nice) * ih;
    let svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Revenue per day, last ${days} days"><g class="grid axis">`;
    for (let i = 0; i <= 4; i++) {
      const v = (nice / 4) * i, yy = y(v);
      svg += `<line x1="${pad.l}" x2="${W - pad.r}" y1="${yy}" y2="${yy}"/><text x="${pad.l - 8}" y="${yy + 4}" text-anchor="end">${shortInr(v)}</text>`;
    }
    svg += "</g><g>";
    buckets.forEach((b, i) => {
      const x = pad.l + i * bw + 1, w = Math.max(2, bw - 2), top = y(b.v), h = pad.t + ih - top;
      const r = Math.min(4, w / 2, h);
      const path = h > 0 ? `M${x},${pad.t + ih} V${top + r} Q${x},${top} ${x + r},${top} H${x + w - r} Q${x + w},${top} ${x + w},${top + r} V${pad.t + ih} Z` : "";
      svg += `<rect class="bar-hit" x="${x - 1}" y="${pad.t}" width="${bw}" height="${ih}" data-i="${i}"/>`;
      if (path) svg += `<path class="bar grow" style="animation-delay:${i * 25}ms" d="${path}"/>`; else svg += "<g></g>";
      if (i % 3 === 0 || i === days - 1) svg += `<text class="axis" x="${x + w / 2}" y="${H - 6}" text-anchor="middle" fill="var(--dim)" font-size="11">${b.d.toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</text>`;
    });
    svg += "</g></svg><div class='ctip'></div>";
    const el = $("#chart-daily");
    el.innerHTML = svg;
    const tip = el.querySelector(".ctip");
    el.querySelectorAll(".bar-hit").forEach((hit) => {
      hit.addEventListener("pointerenter", () => {
        const b = buckets[hit.dataset.i];
        const er = el.getBoundingClientRect(), hr = hit.getBoundingClientRect();
        tip.innerHTML = `<b>${b.d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}</b><br>${inr(b.v)} · ${b.n} booking${b.n === 1 ? "" : "s"}`;
        tip.style.left = hr.left - er.left + hr.width / 2 + "px";
        tip.style.top = Math.max(30, (y(b.v) / H) * er.height) + "px";
        tip.classList.add("show");
      });
      hit.addEventListener("pointerleave", () => tip.classList.remove("show"));
    });
  }

  /* ---------- Bookings ---------- */
  function bookingRows() {
    const q = $("#b-search").value.trim().toLowerCase();
    return paid().sort((a, b) => b.createdAt.localeCompare(a.createdAt)).filter((b) => !q ||
      [b.id, b.customer.name, b.customer.phone, b.customer.email, b.tickets.map((t) => t.seat).join(" ")].join(" ").toLowerCase().includes(q));
  }
  function renderBookings() {
    const rows = bookingRows();
    $("#b-rows").innerHTML = rows.map((b) => {
      const ci = b.tickets.filter((t) => t.checkedInAt).length;
      return `<tr><td>${fmtDateTime(b.createdAt)}</td><td><a href="ticket.html?b=${encodeURIComponent(b.id)}" target="_blank" style="color:var(--gold-2)">${esc(b.id)}</a></td><td>${esc(b.customer.name)}</td><td>${esc(b.customer.phone)}</td><td>${esc(b.customer.email)}</td><td>${b.tickets.map((t) => t.seat).join(", ")}</td><td>${b.tickets.length}</td><td>${inr(b.amount)}</td><td>${esc(b.payment.method)}</td><td><span class="pill ${ci ? "ok" : "no"}">${ci}/${b.tickets.length}</span></td></tr>`;
    }).join("") || '<tr><td colspan="10" class="muted">No bookings.</td></tr>';
  }

  /* ---------- Customers ---------- */
  function customerRows() {
    const q = $("#c-search").value.trim().toLowerCase(), only = $("#c-optin").checked;
    return Store.customers().filter((c) => (!only || c.optIn) && (!q || [c.name, c.phone, c.email].join(" ").toLowerCase().includes(q)));
  }
  function renderCustomers() {
    const all = Store.customers(), rows = customerRows();
    $("#c-summary").textContent = `${all.length} customers · ${all.filter((c) => c.optIn).length} opted in to marketing · showing ${rows.length}`;
    $("#c-rows").innerHTML = rows.map((c) => `<tr><td>${esc(c.name)}</td><td>${esc(c.phone)}</td><td>${esc(c.email)}</td><td>${c.orders}</td><td>${c.tickets}</td><td>${inr(c.spend)}</td><td><span class="pill ${c.optIn ? "ok" : "no"}">${c.optIn ? "Yes" : "No"}</span></td><td>${fmtDateTime(c.last)}</td></tr>`).join("")
      || '<tr><td colspan="8" class="muted">No customers yet.</td></tr>';
  }

  function csv(filename, header, rows) {
    const cell = (v) => {
      let s = String(v ?? "");
      if (/^[=+\-@]/.test(s)) s = "'" + s; // stop spreadsheet formula injection
      return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const text = "﻿" + [header, ...rows].map((r) => r.map(cell).join(",")).join("\r\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "text/csv;charset=utf-8" }));
    a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  /* ---------- Check-in ---------- */
  const scanLog = [];
  function handleScan(text) {
    const r = Store.checkIn(text);
    const box = $("#scan-result");
    box.className = "scan-result " + r.result;
    const big = { ok: "✓ ENTRY OK", used: "⚠ ALREADY USED", invalid: "✕ INVALID" }[r.result];
    box.innerHTML = `<span class="big">${big}</span><span>${esc(r.message)}</span>` +
      (r.ticket ? `<span class="muted">Seat <b>${esc(r.ticket.seat)}</b> · ${esc(r.ticket.tierName)} · ${esc(r.booking.customer.name)}</span>` : "");
    navigator.vibrate?.(r.result === "ok" ? 80 : [60, 60, 60]);
    beep(r.result === "ok");
    scanLog.unshift({ t: new Date(), r });
    renderCheckin();
  }
  let actx;
  function beep(ok) {
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      const o = actx.createOscillator(), g = actx.createGain();
      o.frequency.value = ok ? 1046 : 220; o.type = ok ? "sine" : "square";
      g.gain.setValueAtTime(0.12, actx.currentTime); g.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.25);
      o.connect(g).connect(actx.destination); o.start(); o.stop(actx.currentTime + 0.25);
    } catch { /* audio not available */ }
  }
  function renderCheckin() {
    const tickets = paid().flatMap((b) => b.tickets);
    const n = tickets.filter((t) => t.checkedInAt).length;
    $("#entry-count").textContent = `${n} of ${tickets.length} ticket holders inside`;
    $("#entry-bar").innerHTML = hbar("Checked in", `${tickets.length ? Math.round((n / tickets.length) * 100) : 0}%`, tickets.length ? n / tickets.length : 0);
    requestAnimationFrame(() => document.querySelectorAll("#entry-bar .hbar-fill").forEach((f) => (f.style.width = f.dataset.w)));
    $("#scan-log").innerHTML = scanLog.slice(0, 30).map(({ t, r }) =>
      `<div><span>${t.toLocaleTimeString("en-IN")} · ${r.ticket ? esc(r.ticket.seat) : "—"}</span><span style="color:${r.result === "ok" ? "var(--good)" : r.result === "used" ? "var(--warn)" : "var(--bad)"}">${r.result.toUpperCase()}</span></div>`).join("") || '<p class="hint">No scans yet.</p>';
  }
  function wireCheckin() {
    $("#manual").addEventListener("submit", (e) => {
      e.preventDefault();
      const v = e.target.code.value.trim();
      if (v) handleScan(v);
      e.target.code.value = "";
    });
    $("#cam-start").addEventListener("click", startCamera);
  }
  async function startCamera() {
    if (!("BarcodeDetector" in window)) {
      $("#cam-note").textContent = "This browser can't scan QR codes with the camera. Use Chrome on Android, a scanner gun, or type the code.";
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
      const sc = $("#scanner");
      sc.innerHTML = '<video playsinline muted></video><div class="frame"></div><div class="laser"></div>';
      const video = sc.querySelector("video");
      video.srcObject = stream; await video.play();
      const det = new BarcodeDetector({ formats: ["qr_code"] });
      let last = "", lastAt = 0;
      const loop = async () => {
        try {
          const codes = await det.detect(video);
          if (codes[0]) {
            const v = codes[0].rawValue;
            if (v !== last || Date.now() - lastAt > 4000) { last = v; lastAt = Date.now(); handleScan(v); }
          }
        } catch { /* frame not ready */ }
        if (video.srcObject) requestAnimationFrame(loop);
      };
      loop();
    } catch (err) {
      $("#cam-note").textContent = "Camera permission was denied or no camera found. You can still type the code.";
    }
  }

  /* ---------- Render all ---------- */
  function render() {
    if ($("#dash").hidden) return;
    renderOverview();
    renderBookings();
    renderCustomers();
    renderCheckin();
  }

  document.addEventListener("DOMContentLoaded", () => {
    nav();
    wireCheckin();
    $("#b-search").addEventListener("input", renderBookings);
    $("#c-search").addEventListener("input", renderCustomers);
    $("#c-optin").addEventListener("change", renderCustomers);
    $("#b-export").onclick = () => csv(`rhythm-of-love-bookings-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Booked at", "Booking ID", "Name", "Phone", "Email", "Seats", "Tickets", "Amount", "Payment", "Payment ref", "Source", "Checked in"],
      bookingRows().map((b) => [b.createdAt, b.id, b.customer.name, b.customer.phone, b.customer.email, b.tickets.map((t) => t.seat).join(" "), b.tickets.length, b.amount, b.payment.method, b.payment.ref, b.source, b.tickets.filter((t) => t.checkedInAt).length]));
    $("#c-export").onclick = () => csv(`sjstudioz-customers-${new Date().toISOString().slice(0, 10)}.csv`,
      ["Name", "Phone", "Email", "Orders", "Tickets", "Spend", "Marketing opt-in", "First booking", "Last booking"],
      customerRows().map((c) => [c.name, c.phone, c.email, c.orders, c.tickets, c.spend, c.optIn ? "yes" : "no", c.first, c.last]));
    window.addEventListener("sjz:change", render);
    gate();
  });
})();

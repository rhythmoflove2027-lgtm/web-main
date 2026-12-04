/* =========================================================
   SJ STUDIOZ — ticketing platform core (front-end prototype)

   This file stands in for the backend while the site is a prototype.
   Everything is stored in the browser's localStorage, so:
     - bookings made in one browser are visible only in that browser
     - nothing here is secure (anyone can edit localStorage)
   In production, every function in `Store` becomes an API call to a
   server that owns the database, seat locks, payment verification and
   ticket signing. See README.md → "Going live".
   ========================================================= */
(function () {
  "use strict";

  /* ---------- Event configuration ----------
     Seat layout is ILLUSTRATIVE. Replace `layout` with the real
     seating chart from Kamarajar Arangam before going on sale.
     Prices are SAMPLE values — set the real ones here. */
  const EVENT = {
    id: "RL27",
    name: "The Rhythm of Love",
    tagline: "Grand Live Musical Concert",
    date: "2027-02-13T18:00:00+05:30", // show time to be confirmed
    dateLabel: "Saturday, 13 February 2027",
    venue: "Kamarajar Arangam",
    city: "Chennai",
    address: "Anna Salai, Teynampet, Chennai, Tamil Nadu",
    presenters: ["SJ STUDIOZ", "Beyond Box"],
    maxPerOrder: 10,
    holdMinutes: 10,
    tiers: [
      { id: "DIA", name: "Diamond", price: 4999, color: "#efe2c2" },
      { id: "PLA", name: "Platinum", price: 2999, color: "#c9cdd1" },
      { id: "GLD", name: "Gold", price: 1999, color: "#c8a96a" },
      { id: "SLV", name: "Silver", price: 999, color: "#8f979e" },
      { id: "BAL", name: "Balcony", price: 499, color: "#b07f5a" },
    ],
    // [rowLabel, tierId, seatsLeftBlock, seatsCentreBlock, seatsRightBlock]
    layout: {
      ground: [
        ["A", "DIA", 6, 16, 6], ["B", "DIA", 6, 16, 6], ["C", "DIA", 7, 18, 7],
        ["D", "PLA", 7, 18, 7], ["E", "PLA", 8, 18, 8], ["F", "PLA", 8, 20, 8], ["G", "PLA", 8, 20, 8], ["H", "PLA", 8, 20, 8],
        ["J", "GLD", 9, 20, 9], ["K", "GLD", 9, 20, 9], ["L", "GLD", 9, 22, 9], ["M", "GLD", 9, 22, 9], ["N", "GLD", 9, 22, 9],
        ["P", "SLV", 10, 22, 10], ["Q", "SLV", 10, 22, 10], ["R", "SLV", 10, 22, 10], ["S", "SLV", 10, 22, 10], ["T", "SLV", 10, 22, 10],
      ],
      balcony: [
        ["BA", "BAL", 10, 22, 10], ["BB", "BAL", 10, 22, 10], ["BC", "BAL", 10, 22, 10], ["BD", "BAL", 10, 22, 10],
        ["BE", "BAL", 10, 22, 10], ["BF", "BAL", 10, 22, 10], ["BG", "BAL", 10, 22, 10],
      ],
    },
    // Seats the organiser keeps back (VIP / sponsors / press)
    blocked: ["A-12", "A-13", "A-14", "A-15", "A-16", "A-17", "B-13", "B-14", "B-15", "B-16"],
  };

  /* ---------- Seat map builder ---------- */
  function buildSeats() {
    const seats = [];
    const sections = { ground: EVENT.layout.ground, balcony: EVENT.layout.balcony };
    for (const [section, rows] of Object.entries(sections)) {
      rows.forEach(([row, tier, l, c, r], rowIndex) => {
        const blocks = [l, c, r];
        let n = 1;
        const rowSeats = [];
        blocks.forEach((count, b) => {
          for (let i = 0; i < count; i++) rowSeats.push({ id: `${row}-${n}`, row, num: n++, tier, block: b, section, rowIndex });
        });
        seats.push(...rowSeats);
      });
    }
    return seats;
  }
  const SEATS = buildSeats();
  const SEAT_INDEX = Object.fromEntries(SEATS.map((s) => [s.id, s]));
  const tierOf = (id) => EVENT.tiers.find((t) => t.id === id);

  /* ---------- Formatting ---------- */
  const inr = (n) => "₹" + Number(n).toLocaleString("en-IN");
  const fmtDateTime = (iso) => new Date(iso).toLocaleString("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

  /* ---------- Local "database" ---------- */
  const KEY = "sjz_db_v1";
  const empty = () => ({ bookings: [], holds: {} });
  function load() {
    try { return Object.assign(empty(), JSON.parse(localStorage.getItem(KEY))); } catch { return empty(); }
  }
  let batching = false;
  function save(db) {
    localStorage.setItem(KEY, JSON.stringify(db));
    if (!batching) window.dispatchEvent(new CustomEvent("sjz:change"));
  }
  function purgeHolds(db) {
    const now = Date.now();
    for (const [seat, h] of Object.entries(db.holds)) if (h.expires < now) delete db.holds[seat];
  }

  /* ---------- Ticket codes ----------
     Prototype: random code + a short checksum so typos fail fast.
     Production: the server signs the QR payload (HMAC-SHA256 with a
     secret key) so tickets can't be forged; the scanner verifies the
     signature and marks the ticket used in one database transaction. */
  const ALPHA = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  function randCode(len) {
    const a = new Uint32Array(len);
    crypto.getRandomValues(a);
    return Array.from(a, (x) => ALPHA[x % ALPHA.length]).join("");
  }
  function checksum(str) {
    let h = 7;
    for (const ch of str) h = (h * 31 + ch.charCodeAt(0)) % 1021;
    return ALPHA[h % ALPHA.length] + ALPHA[(h >> 5) % ALPHA.length];
  }
  function makeTicketCode() { const c = randCode(8); return c + checksum(c); }
  function validCodeFormat(code) { return /^[A-Z2-9]{10}$/.test(code) && checksum(code.slice(0, 8)) === code.slice(8); }
  const qrPayload = (bookingId, t) => `SJZ1|${EVENT.id}|${bookingId}|${t.seat}|${t.code}`;
  function parsePayload(text) {
    text = String(text || "").trim().toUpperCase();
    const m = text.match(/^SJZ1\|([A-Z0-9]+)\|([A-Z0-9-]+)\|([A-Z0-9-]+)\|([A-Z2-9]{10})$/);
    if (m) return { event: m[1], bookingId: m[2], seat: m[3], code: m[4] };
    if (/^[A-Z2-9]{10}$/.test(text)) return { code: text };
    return null;
  }

  /* ---------- Store API (swap for fetch() calls in production) ---------- */
  const Store = {
    seatStatus() {
      const db = load(); purgeHolds(db);
      const status = {};
      EVENT.blocked.forEach((id) => (status[id] = "blocked"));
      for (const [id, h] of Object.entries(db.holds)) status[id] = h.session === sessionId() ? "mine" : "held";
      db.bookings.forEach((b) => b.status === "paid" && b.tickets.forEach((t) => (status[t.seat] = "sold")));
      return status;
    },

    hold(seatIds) {
      const db = load(); purgeHolds(db);
      const status = this.seatStatus();
      const clash = seatIds.filter((id) => status[id] && status[id] !== "mine");
      if (clash.length) return { ok: false, clash };
      for (const [id, h] of Object.entries(db.holds)) if (h.session === sessionId()) delete db.holds[id];
      const expires = Date.now() + EVENT.holdMinutes * 60e3;
      seatIds.forEach((id) => (db.holds[id] = { session: sessionId(), expires }));
      save(db);
      return { ok: true, expires };
    },

    release() {
      const db = load();
      for (const [id, h] of Object.entries(db.holds)) if (h.session === sessionId()) delete db.holds[id];
      save(db);
    },

    createBooking({ seatIds, customer, payment, source = "web", createdAt }) {
      const db = load(); purgeHolds(db);
      const tickets = seatIds.map((id) => {
        const s = SEAT_INDEX[id], t = tierOf(s.tier);
        return { seat: id, tier: t.id, tierName: t.name, price: t.price, code: makeTicketCode(), checkedInAt: null };
      });
      const booking = {
        id: EVENT.id + "-" + randCode(6),
        eventId: EVENT.id,
        status: "paid",
        tickets,
        amount: tickets.reduce((a, t) => a + t.price, 0),
        customer,
        payment,
        source,
        createdAt: createdAt || new Date().toISOString(),
      };
      db.bookings.push(booking);
      seatIds.forEach((id) => delete db.holds[id]);
      save(db);
      return booking;
    },

    findBooking(idOrPhone) {
      const q = String(idOrPhone || "").trim().toUpperCase().replace(/\s/g, "");
      const digits = q.replace(/\D/g, "");
      return load().bookings.filter((b) => b.id === q ||
        (digits.length >= 10 && b.customer.phone.replace(/\D/g, "").endsWith(digits.slice(-10))));
    },

    checkIn(scanText) {
      const p = parsePayload(scanText);
      if (!p) return { result: "invalid", message: "Not an SJ STUDIOZ ticket." };
      if (!validCodeFormat(p.code)) return { result: "invalid", message: "Ticket code failed verification." };
      const db = load();
      for (const b of db.bookings) {
        const t = b.tickets.find((x) => x.code === p.code);
        if (!t) continue;
        if (b.status !== "paid") return { result: "invalid", message: "Booking is not paid / was cancelled.", booking: b, ticket: t };
        if (t.checkedInAt) return { result: "used", message: "Already checked in at " + fmtDateTime(t.checkedInAt), booking: b, ticket: t };
        t.checkedInAt = new Date().toISOString();
        save(db);
        return { result: "ok", message: "Welcome! Entry allowed.", booking: b, ticket: t };
      }
      return { result: "invalid", message: "Ticket not found." };
    },

    all() { return load(); },

    customers() {
      const map = new Map();
      for (const b of load().bookings) {
        if (b.status !== "paid") continue;
        const key = b.customer.phone.replace(/\D/g, "").slice(-10);
        const c = map.get(key) || { ...b.customer, orders: 0, tickets: 0, spend: 0, first: b.createdAt, last: b.createdAt };
        c.orders++; c.tickets += b.tickets.length; c.spend += b.amount;
        c.optIn = c.optIn || b.customer.optIn;
        if (b.createdAt < c.first) c.first = b.createdAt;
        if (b.createdAt > c.last) { c.last = b.createdAt; c.name = b.customer.name; c.email = b.customer.email || c.email; }
        map.set(key, c);
      }
      return [...map.values()].sort((a, b) => b.spend - a.spend);
    },

    reset() { localStorage.removeItem(KEY); window.dispatchEvent(new CustomEvent("sjz:change")); },

    /* Fills the system with clearly-labelled sample bookings so the
       dashboard can be demonstrated. Sample names are generic. */
    seedDemo(n = 140) {
      const first = ["Arun", "Priya", "Karthik", "Divya", "Vignesh", "Meena", "Rahul", "Lakshmi", "Suresh", "Anitha", "Ganesh", "Kavya", "Naveen", "Sneha", "Ravi", "Deepa"];
      const status = this.seatStatus();
      const free = SEATS.filter((s) => !status[s.id]);
      const start = Date.now() - 20 * 864e5;
      batching = true;
      try { this._seed(n, first, free, start); } finally { batching = false; }
      window.dispatchEvent(new CustomEvent("sjz:change"));
    },
    _seed(n, first, free, start) {
      for (let i = 0; i < n && free.length; i++) {
        const qty = 1 + Math.floor(Math.random() * 4);
        const startIdx = Math.floor(Math.random() * free.length);
        const anchor = free[startIdx];
        const group = free.filter((s) => s.row === anchor.row && Math.abs(s.num - anchor.num) < qty + 2).slice(0, qty);
        group.forEach((g) => free.splice(free.indexOf(g), 1));
        const name = first[i % first.length] + " (sample)";
        const phone = "90000" + String(10000 + i).slice(-5);
        const t = start + Math.pow(Math.random(), 0.6) * (Date.now() - start);
        const b = this.createBooking({
          seatIds: group.map((g) => g.id),
          customer: { name, phone, email: `sample${i}@example.com`, optIn: Math.random() < 0.6 },
          payment: { method: ["UPI", "Card", "Netbanking", "Wallet"][i % 4], ref: "demo_" + randCode(10).toLowerCase() },
          source: ["web", "web", "instagram", "whatsapp", "box-office"][i % 5],
          createdAt: new Date(t).toISOString(),
        });
        if (Math.random() < 0.15) { const db = load(); const bb = db.bookings.find((x) => x.id === b.id); bb.tickets.forEach((tk) => (tk.checkedInAt = new Date().toISOString())); save(db); }
      }
    },
  };

  function sessionId() {
    let id = sessionStorage.getItem("sjz_sid");
    if (!id) { id = randCode(12); sessionStorage.setItem("sjz_sid", id); }
    return id;
  }

  /* Cross-tab live updates: another tab writing to localStorage
     fires `storage` here; re-broadcast as our own event. */
  window.addEventListener("storage", (e) => { if (e.key === KEY) window.dispatchEvent(new CustomEvent("sjz:change")); });

  /* ---------- QR rendering (uses qrcode-generator if loaded) ---------- */
  function qrSvg(text, cell = 4) {
    if (typeof window.qrcode !== "function") return `<div class="qr-fallback">${text}</div>`;
    const qr = window.qrcode(0, "M");
    qr.addData(text);
    qr.make();
    return qr.createSvgTag({ cellSize: cell, margin: 2, scalable: true });
  }

  window.SJZ = Object.assign(window.SJZ || {}, { EVENT, SEATS, SEAT_INDEX, tierOf, inr, fmtDateTime, Store, qrPayload, qrSvg, parsePayload });
})();

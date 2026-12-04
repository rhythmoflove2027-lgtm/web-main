/* =========================================================
   SJ STUDIOZ — shared UI + motion graphics
   No dependencies. Everything respects prefers-reduced-motion.
   ========================================================= */
(function () {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(pointer: fine)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ---------- Intro logo reveal (once per session) ---------- */
  function intro() {
    const el = $(".intro");
    if (!el) return Promise.resolve();
    if (reduce || sessionStorage.getItem("sjz_intro_seen")) { el.classList.add("gone"); return Promise.resolve(); }
    document.body.style.overflow = "hidden";
    return new Promise((resolve) => {
      let finished = false;
      const finish = () => {
        if (finished) return; finished = true;
        sessionStorage.setItem("sjz_intro_seen", "1");
        el.classList.add("done");
        document.body.style.overflow = "";
        resolve();
        setTimeout(() => el.classList.add("gone"), 1200);
      };
      setTimeout(finish, parseInt(el.dataset.duration, 10) || 3000);
      $(".intro-skip", el)?.addEventListener("click", finish);
    });
  }

  /* ---------- Header behaviour ---------- */
  function header() {
    const h = $(".site-header");
    if (!h) return;
    let last = 0;
    const onScroll = () => {
      const y = window.scrollY;
      h.classList.toggle("scrolled", y > 30);
      h.classList.toggle("hide", y > 400 && y > last && !document.body.classList.contains("nav-open"));
      last = y;
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    $(".nav-toggle")?.addEventListener("click", () => document.body.classList.toggle("nav-open"));
    $$(".nav-links a").forEach((a) => a.addEventListener("click", () => document.body.classList.remove("nav-open")));
  }

  /* ---------- Split text into animated characters ---------- */
  function splitText() {
    $$("[data-split]").forEach((el) => {
      const words = el.textContent.trim().split(/\s+/);
      el.setAttribute("aria-label", el.textContent.trim());
      el.textContent = "";
      el.classList.add("split");
      let i = 0;
      words.forEach((w, wi) => {
        const word = document.createElement("span");
        word.style.display = "inline-block";
        word.style.whiteSpace = "nowrap";
        word.setAttribute("aria-hidden", "true");
        const gold = el.hasAttribute("data-gold-last") && wi === words.length - 1;
        [...w].forEach((c) => {
          const s = document.createElement("span");
          s.className = "char";
          if (gold) { s.style.color = "var(--gold-2)"; s.style.textShadow = "0 0 40px rgba(232,182,76,.45)"; }
          s.style.setProperty("--i", i++);
          s.textContent = c;
          word.appendChild(s);
        });
        el.appendChild(word);
        if (wi < words.length - 1) el.appendChild(document.createTextNode(" "));
      });
    });
  }

  /* ---------- Scroll reveals ---------- */
  function reveals() {
    const els = $$(".reveal, .reveal-l, .reveal-r, .reveal-mask, .split, [data-count]");
    if (!("IntersectionObserver" in window) || reduce) { els.forEach((e) => { e.classList.add("in"); countUp(e, true); }); return; }
    // A fully clipped element (.reveal-mask) has no visible area, so watch its parent instead.
    const watchers = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        (watchers.get(en.target) || []).forEach((el) => { el.classList.add("in"); countUp(el); });
        io.unobserve(en.target);
      });
    }, { threshold: 0.1, rootMargin: "0px 0px -40px 0px" });
    els.forEach((e) => {
      const r = e.getBoundingClientRect();
      // Anything already on screen animates in immediately; the rest waits for scroll.
      if (r.top < window.innerHeight && r.bottom > 0) { e.classList.add("in"); countUp(e); return; }
      const target = e.classList.contains("reveal-mask") ? e.parentElement : e;
      if (!watchers.has(target)) watchers.set(target, []);
      watchers.get(target).push(e);
      io.observe(target);
    });
  }
  function countUp(el, instant) {
    if (!el.hasAttribute("data-count")) return;
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    if (instant) { el.textContent = target + suffix; return; }
    const dur = 1600, t0 = performance.now();
    const step = (t) => {
      const p = Math.min(1, (t - t0) / dur);
      const e = 1 - Math.pow(1 - p, 4);
      el.textContent = Math.round(target * e) + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ---------- Particle field: gold dust / sparkles / hearts ---------- */
  function particles(canvas) {
    const mode = canvas.dataset.fx || "dust";
    const ctx = canvas.getContext("2d");
    let w, h, dpr, parts = [], raf, visible = true;
    const palette = ["#e3cd9f", "#c8a96a", "#f3ece0"];
    const count = () => Math.round(Math.min(140, (w * h) / (mode === "hearts" ? 14000 : 9000)));

    function resize() {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      parts = Array.from({ length: count() }, () => spawn(true));
    }
    function spawn(anywhere) {
      const heart = mode === "hearts" && Math.random() < 0.28;
      return {
        x: Math.random() * w,
        y: anywhere ? Math.random() * h : h + 20,
        r: heart ? 5 + Math.random() * 7 : 0.6 + Math.random() * 2.2,
        vy: -(0.15 + Math.random() * (heart ? 0.6 : 0.45)),
        vx: (Math.random() - 0.5) * 0.25,
        phase: Math.random() * Math.PI * 2,
        tw: 0.01 + Math.random() * 0.03,
        c: palette[(Math.random() * palette.length) | 0],
        heart,
        star: !heart && Math.random() < 0.08,
      };
    }
    function drawHeart(x, y, s) {
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.3);
      ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3);
      ctx.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s);
      ctx.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3);
      ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3);
      ctx.fill();
    }
    function drawStar(x, y, s) {
      ctx.beginPath();
      ctx.moveTo(x, y - s * 3); ctx.lineTo(x + s * 0.5, y - s * 0.5); ctx.lineTo(x + s * 3, y);
      ctx.lineTo(x + s * 0.5, y + s * 0.5); ctx.lineTo(x, y + s * 3); ctx.lineTo(x - s * 0.5, y + s * 0.5);
      ctx.lineTo(x - s * 3, y); ctx.lineTo(x - s * 0.5, y - s * 0.5); ctx.closePath(); ctx.fill();
    }
    let mx = -9999, my = -9999;
    canvas.parentElement.addEventListener("pointermove", (e) => {
      const r = canvas.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top;
    });
    function frame() {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (const p of parts) {
        p.phase += p.tw;
        p.x += p.vx + Math.sin(p.phase) * 0.2;
        p.y += p.vy;
        const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        if (d2 < 14000) { const f = (14000 - d2) / 14000; p.x += dx * 0.03 * f; p.y += dy * 0.03 * f; }
        if (p.y < -30 || p.x < -30 || p.x > w + 30) Object.assign(p, spawn(false));
        const a = 0.35 + 0.65 * Math.abs(Math.sin(p.phase));
        ctx.globalAlpha = a * (p.heart ? 0.55 : 0.9);
        ctx.fillStyle = p.c;
        if (p.heart) drawHeart(p.x, p.y, p.r * 2);
        else if (p.star) { ctx.shadowBlur = 12; ctx.shadowColor = p.c; drawStar(p.x, p.y, p.r); ctx.shadowBlur = 0; }
        else { ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      if (visible) raf = requestAnimationFrame(frame);
    }
    resize();
    window.addEventListener("resize", () => { cancelAnimationFrame(raf); resize(); if (visible) frame(); });
    if (reduce) { frame(); cancelAnimationFrame(raf); return; }
    new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      cancelAnimationFrame(raf);
      if (visible) frame();
    }).observe(canvas);
  }

  /* ---------- Countdown with flip animation ---------- */
  function countdowns() {
    $$("[data-countdown]").forEach((el) => {
      const target = new Date(el.dataset.countdown).getTime();
      const units = [["d", "Days"], ["h", "Hours"], ["m", "Mins"], ["s", "Secs"]];
      el.innerHTML = units.map(([k, label]) =>
        `<div class="cd-unit"><div class="flip" data-k="${k}"><div class="card"></div><span class="val">--</span></div><small>${label}</small></div>`
      ).join("");
      const prev = {};
      const tick = () => {
        let diff = Math.max(0, target - Date.now());
        const v = {
          d: Math.floor(diff / 864e5),
          h: Math.floor((diff % 864e5) / 36e5),
          m: Math.floor((diff % 36e5) / 6e4),
          s: Math.floor((diff % 6e4) / 1e3),
        };
        for (const k in v) {
          const s = String(v[k]).padStart(2, "0");
          if (prev[k] === s) continue;
          prev[k] = s;
          const f = el.querySelector(`[data-k="${k}"]`);
          f.querySelector(".val").textContent = s;
          f.classList.remove("tick"); void f.offsetWidth; f.classList.add("tick");
        }
      };
      tick();
      setInterval(tick, 1000);
    });
  }

  /* ---------- Card spotlight + 3D tilt, magnetic buttons, cursor glow ---------- */
  function pointerFx() {
    if (!finePointer || reduce) return;
    $$("[data-tilt]").forEach((card) => {
      card.addEventListener("pointermove", (e) => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        card.style.setProperty("--mx", x * 100 + "%");
        card.style.setProperty("--my", y * 100 + "%");
        card.style.transform = `perspective(900px) rotateY(${(x - 0.5) * 8}deg) rotateX(${(0.5 - y) * 8}deg) translateY(-4px)`;
      });
      card.addEventListener("pointerleave", () => { card.style.transform = ""; });
    });
    $$("[data-magnetic]").forEach((b) => {
      b.addEventListener("pointermove", (e) => {
        const r = b.getBoundingClientRect();
        b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * 0.22}px, ${(e.clientY - r.top - r.height / 2) * 0.3}px)`;
      });
      b.addEventListener("pointerleave", () => { b.style.transform = ""; });
    });
    const glow = document.createElement("div");
    glow.className = "cursor-glow";
    document.body.appendChild(glow);
    window.addEventListener("pointermove", (e) => { glow.style.left = e.clientX + "px"; glow.style.top = e.clientY + "px"; }, { passive: true });
  }

  /* ---------- Parallax on [data-parallax] ---------- */
  function parallax() {
    const els = $$("[data-parallax]");
    if (!els.length || reduce) return;
    const update = () => {
      const vh = window.innerHeight;
      els.forEach((el) => {
        const r = el.getBoundingClientRect();
        const p = (r.top + r.height / 2 - vh / 2) / vh;
        el.style.translate = `0 ${p * -parseFloat(el.dataset.parallax) * 100}px`;
      });
    };
    update();
    window.addEventListener("scroll", () => requestAnimationFrame(update), { passive: true });
  }

  /* ---------- Confetti burst (used on booking success) ---------- */
  function confetti(opts = {}) {
    if (reduce) return;
    const c = document.createElement("canvas");
    c.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:300";
    document.body.appendChild(c);
    const ctx = c.getContext("2d");
    const dpr = Math.min(2, devicePixelRatio || 1);
    c.width = innerWidth * dpr; c.height = innerHeight * dpr; ctx.scale(dpr, dpr);
    const colors = opts.colors || ["#e3cd9f", "#c8a96a", "#f3ece0", "#9a7738"];
    const ps = Array.from({ length: opts.count || 180 }, (_, i) => {
      const left = i % 2 === 0;
      return {
        x: left ? 0 : innerWidth, y: innerHeight * 0.7,
        vx: (left ? 1 : -1) * (6 + Math.random() * 10), vy: -(10 + Math.random() * 14),
        w: 6 + Math.random() * 6, h: 8 + Math.random() * 10,
        rot: Math.random() * 6, vr: (Math.random() - 0.5) * 0.4,
        c: colors[(Math.random() * colors.length) | 0], life: 0,
      };
    });
    const t0 = performance.now();
    (function f(t) {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const p of ps) {
        p.vy += 0.35; p.vx *= 0.985; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
        ctx.fillStyle = p.c; ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h * Math.abs(Math.cos(p.rot * 2)));
        ctx.restore();
      }
      if (t - t0 < 4200) requestAnimationFrame(f); else c.remove();
    })(t0);
  }

  /* ---------- Toast ---------- */
  let toastTimer;
  function toast(msg) {
    let t = $(".toast");
    if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("show"), 3200);
  }

  /* ---------- Enquiry form (front-end only) ---------- */
  function enquiryForm() {
    const f = $("#enquiry-form");
    if (!f) return;
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const data = Object.fromEntries(new FormData(f));
      const list = JSON.parse(localStorage.getItem("sjz_enquiries") || "[]");
      list.push({ ...data, at: new Date().toISOString() });
      localStorage.setItem("sjz_enquiries", JSON.stringify(list));
      f.reset();
      toast("Thank you! Our team will get back to you shortly.");
    });
  }

  window.SJZ = Object.assign(window.SJZ || {}, { confetti, toast, reduce });

  document.addEventListener("DOMContentLoaded", async () => {
    header();
    splitText();
    $$(".fx-canvas").forEach(particles);
    countdowns();
    pointerFx();
    parallax();
    enquiryForm();
    const y = $("#year"); if (y) y.textContent = new Date().getFullYear();
    await intro();
    reveals();
  });
})();

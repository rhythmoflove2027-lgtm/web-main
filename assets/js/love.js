/* =========================================================
   THE RHYTHM OF LOVE — motion engine for the home page
   - Beat clock (76 BPM) → writes --beat on :root every frame
   - Optional WebAudio synth ("Feel the rhythm") with analyser
   - Full-screen music visualizer (ring spectrum, waves, beams, hearts)
   - Pinned scroll story, velocity marquees, 3D poster, cursor hearts
   ========================================================= */
(function () {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fine = window.matchMedia("(pointer: fine)").matches;
  const root = document.documentElement;
  const $ = (s) => document.querySelector(s);
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  const BPM = 76, SPB = 60 / BPM;
  let beat = 0, spectrum = new Float32Array(64), audio = null;

  /* ---------------- Beat clock ---------------- */
  function updateBeat(t) {
    let live = false;
    if (audio && audio.on) {
      audio.analyser.getByteFrequencyData(audio.data);
      for (let i = 0; i < 24; i++) if (audio.data[i]) { live = true; break; }
    }
    if (live) {
      const d = audio.data;
      let bass = 0; for (let i = 1; i < 6; i++) bass += d[i]; bass /= 5 * 255;
      beat = Math.max(clamp((bass - 0.45) * 2.2), beat * 0.9);
      for (let j = 0; j < 64; j++) spectrum[j] = d[Math.floor(2 + j * 1.5)] / 255;
    } else {
      const ph = (t % SPB) / SPB, n = Math.floor(t / SPB);
      beat = Math.exp(-ph * 5) * (n % 2 === 0 ? 1 : 0.65);
      for (let j = 0; j < 64; j++) {
        spectrum[j] = 0.12 + 0.5 * (0.5 + 0.5 * Math.sin(j * 0.35 + t * 2.1)) * (0.5 + 0.5 * Math.sin(j * 0.13 - t * 1.3)) + beat * 0.45 * Math.exp(-j / 22);
      }
    }
    root.style.setProperty("--beat", beat.toFixed(3));
  }

  /* ---------------- Synth (generated live, no audio files) ---------------- */
  function createSynth() {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const master = ctx.createGain(); master.gain.value = 0;
    const analyser = ctx.createAnalyser(); analyser.fftSize = 256; analyser.smoothingTimeConstant = 0.7;
    master.connect(analyser); analyser.connect(ctx.destination);
    // simple reverb
    const verb = ctx.createConvolver();
    const len = ctx.sampleRate * 2.6, ir = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) { const ch = ir.getChannelData(c); for (let i = 0; i < len; i++) ch[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3); }
    verb.buffer = ir; const verbGain = ctx.createGain(); verbGain.gain.value = 0.35; verb.connect(verbGain); verbGain.connect(master);
    const noise = ctx.createBuffer(1, ctx.sampleRate * 0.3, ctx.sampleRate);
    { const ch = noise.getChannelData(0); for (let i = 0; i < ch.length; i++) ch[i] = Math.random() * 2 - 1; }

    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);
    // Romantic progression: Cmaj7 – Am7 – Fmaj7 – G6   (MIDI notes)
    const chords = [[48, 55, 59, 64, 67], [45, 52, 55, 60, 64], [41, 48, 52, 57, 60], [43, 50, 55, 59, 64]];
    const melody = [76, 74, 72, 71, 72, 74, 76, 79, 77, 76, 74, 72, 71, 72, 74, 71];

    function env(g, t, a, peak, dur, rel) {
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(peak, t + a);
      g.gain.setValueAtTime(peak, t + Math.max(a, dur - rel));
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    }
    function pad(notes, t, dur) {
      const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 1100; f.Q.value = 0.5;
      const g = ctx.createGain(); env(g, t, 0.7, 0.05, dur + 0.6, 0.9);
      f.connect(g); g.connect(master); g.connect(verb);
      notes.forEach((m) => [-6, 6].forEach((det) => {
        const o = ctx.createOscillator(); o.type = "sawtooth"; o.frequency.value = hz(m); o.detune.value = det;
        o.connect(f); o.start(t); o.stop(t + dur + 0.7);
      }));
    }
    function bass(m, t, dur) {
      const o = ctx.createOscillator(), g = ctx.createGain(); o.type = "triangle"; o.frequency.value = hz(m - 12);
      env(g, t, 0.02, 0.35, dur, 0.2); o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + 0.05);
    }
    function kick(t) {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.16);
      g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      o.connect(g); g.connect(master); o.start(t); o.stop(t + 0.5);
    }
    function snap(t) {
      const s = ctx.createBufferSource(); s.buffer = noise;
      const f = ctx.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 1900; f.Q.value = 0.9;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.25, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      s.connect(f); f.connect(g); g.connect(master); g.connect(verb); s.start(t); s.stop(t + 0.2);
    }
    function bell(m, t) {
      const o = ctx.createOscillator(), o2 = ctx.createOscillator(), g = ctx.createGain();
      o.type = "sine"; o2.type = "sine"; o.frequency.value = hz(m); o2.frequency.value = hz(m) * 2.01;
      const g2 = ctx.createGain(); g2.gain.value = 0.25;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.13, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.1);
      o.connect(g); o2.connect(g2); g2.connect(g); g.connect(master); g.connect(verb);
      o.start(t); o2.start(t); o.stop(t + 1.2); o2.stop(t + 1.2);
    }

    let step = 0, next = ctx.currentTime + 0.1, timer = null;
    const S8 = SPB / 2; // eighth notes
    function schedule() {
      while (next < ctx.currentTime + 0.4) {
        const bar = Math.floor(step / 8) % 4, pos = step % 8, ch = chords[bar];
        if (pos === 0) { pad(ch, next, SPB * 4); bass(ch[0], next, SPB * 1.4); }
        if (pos === 5) bass(ch[0], next, SPB * 0.9);
        if (pos === 0 || pos === 4) kick(next);
        if (pos === 2 || pos === 6) snap(next);
        if (pos % 2 === 0) bell(melody[(step / 2) % melody.length], next);
        else if (Math.random() < 0.35) bell(ch[2 + (step % 3)] + 12, next);
        next += S8; step++;
      }
    }
    return {
      ctx, analyser, data: new Uint8Array(analyser.frequencyBinCount), on: false,
      start() {
        ctx.resume(); this.on = true; next = ctx.currentTime + 0.1;
        master.gain.cancelScheduledValues(ctx.currentTime); master.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 1.2);
        schedule(); timer = setInterval(schedule, 100);
      },
      stop() {
        this.on = false; clearInterval(timer);
        master.gain.cancelScheduledValues(ctx.currentTime); master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
        master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
      },
    };
  }

  function wireSound() {
    const btn = $("#sound-btn");
    if (!btn) return;
    btn.addEventListener("click", () => {
      try {
        if (!audio) audio = createSynth();
        if (audio.on) { audio.stop(); btn.classList.remove("on"); btn.querySelector(".lbl").textContent = "Play the mood"; btn.setAttribute("aria-pressed", "false"); }
        else { audio.start(); btn.classList.add("on"); btn.querySelector(".lbl").textContent = "Pause"; btn.setAttribute("aria-pressed", "true"); }
      } catch { btn.hidden = true; }
    });
    // pause music when the tab is hidden
    document.addEventListener("visibilitychange", () => { if (document.hidden && audio?.on) btn.click(); });
  }

  /* ---------------- Title builder ---------------- */
  function buildTitle() {
    const heart = '<svg viewBox="0 0 100 90"><defs><linearGradient id="hg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffd1ef"/><stop offset=".45" stop-color="#ff4fa3"/><stop offset="1" stop-color="#8f3fe0"/></linearGradient></defs><path d="M50 88C20 64 2 46 2 26 2 12 13 2 27 2c9 0 17 5 23 13C56 7 64 2 73 2c14 0 25 10 25 24 0 20-18 38-48 62z" fill="url(#hg)"/><path d="M22 30c2-8 8-13 16-13" stroke="#fff" stroke-opacity=".6" stroke-width="4" fill="none" stroke-linecap="round"/></svg>';
    let i = 0;
    document.querySelectorAll("[data-letters]").forEach((el) => {
      const text = el.dataset.letters;
      el.innerHTML = [...text].map((c) => {
        const amp = (8 + 9 * Math.sin(i * 1.3)).toFixed(1), r = ((i % 2 ? 1 : -1) * (6 + (i % 3) * 4)) + "deg";
        const inner = c === "♥" ? `<span class="rh-heart">${heart}</span>` : `<span>${c}</span>`;
        return `<span class="ch" style="--i:${i++};--amp:${amp};--r:${r}">${inner}</span>`;
      }).join("");
    });
  }

  /* ---------------- Visualizer ---------------- */
  function visualizer() {
    const cv = $("#viz"); if (!cv) return;
    const ctx = cv.getContext("2d");
    let w, h, dpr, hearts = [], visible = true;
    const N = 120;
    function resize() {
      dpr = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight;
      cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      hearts = Array.from({ length: Math.round(w / 40) }, () => mkHeart(true));
    }
    function mkHeart(any) { return { x: Math.random() * w, y: any ? Math.random() * h : h + 30, s: 4 + Math.random() * 10, v: 0.2 + Math.random() * 0.6, ph: Math.random() * 6, c: ["#ff4fa3", "#c86bff", "#f8dc86", "#ff8cc6"][(Math.random() * 4) | 0] }; }
    function heartPath(x, y, s) {
      ctx.beginPath(); ctx.moveTo(x, y + s * 0.3);
      ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3); ctx.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s);
      ctx.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3); ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3); ctx.fill();
    }
    let mx = 0.5, my = 0.5;
    window.addEventListener("pointermove", (e) => { mx = e.clientX / innerWidth; my = e.clientY / innerHeight; }, { passive: true });

    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2 + (mx - 0.5) * 30, cy = h * 0.47 + (my - 0.5) * 20;
      const R = Math.min(w, h) * (w < 700 ? 0.36 : 0.41);
      ctx.globalCompositeOperation = "lighter";

      // stage beams
      for (let b = 0; b < 4; b++) {
        const a = Math.sin(t * 0.25 + b * 1.7) * 0.5 + (b - 1.5) * 0.35;
        const ox = w * (0.15 + b * 0.23), len = h * 1.3;
        const g = ctx.createLinearGradient(ox, 0, ox + Math.sin(a) * len, len);
        const col = b % 2 ? "255,79,163" : "248,220,134";
        g.addColorStop(0, `rgba(${col},${0.1 + beat * 0.08})`); g.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = g; ctx.beginPath();
        ctx.moveTo(ox - 6, -10); ctx.lineTo(ox + Math.sin(a) * len - 120, len); ctx.lineTo(ox + Math.sin(a) * len + 120, len); ctx.lineTo(ox + 6, -10); ctx.fill();
      }

      // glow core
      const core = ctx.createRadialGradient(cx, cy, R * 0.2, cx, cy, R * 1.25);
      core.addColorStop(0, `rgba(143,63,224,${0.12 + beat * 0.15})`); core.addColorStop(1, "rgba(143,63,224,0)");
      ctx.fillStyle = core; ctx.beginPath(); ctx.arc(cx, cy, R * 1.3, 0, Math.PI * 2); ctx.fill();

      // ring spectrum
      ctx.lineCap = "round";
      const rot = t * 0.08;
      for (let i = 0; i < N; i++) {
        const j = i < N / 2 ? i : N - i;
        const v = spectrum[Math.min(63, Math.floor(j * 1.05))];
        const a = (i / N) * Math.PI * 2 - Math.PI / 2 + rot;
        const len = 6 + v * (w < 700 ? 60 : 120) * (0.65 + beat * 0.5);
        const hue = j < 20 ? 330 - j * 2 : j < 40 ? 290 - (j - 20) * 2 : 45;
        ctx.strokeStyle = `hsla(${hue}, 90%, ${62 + v * 18}%, ${0.55 + v * 0.4})`;
        ctx.lineWidth = w < 700 ? 2 : 3;
        const c = Math.cos(a), s = Math.sin(a);
        ctx.beginPath(); ctx.moveTo(cx + c * R, cy + s * R); ctx.lineTo(cx + c * (R + len), cy + s * (R + len)); ctx.stroke();
        // inner reflection
        ctx.strokeStyle = `hsla(${hue}, 90%, 70%, ${0.12 + v * 0.15})`;
        ctx.beginPath(); ctx.moveTo(cx + c * (R - 8), cy + s * (R - 8)); ctx.lineTo(cx + c * (R - 8 - len * 0.35), cy + s * (R - 8 - len * 0.35)); ctx.stroke();
      }
      // pulse rings
      for (let k = 0; k < 3; k++) {
        const pr = R * (0.94 + ((t * 0.35 + k / 3) % 1) * 0.5);
        const al = (1 - ((t * 0.35 + k / 3) % 1)) * 0.18;
        ctx.strokeStyle = `rgba(255,140,210,${al})`; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.arc(cx, cy, pr, 0, Math.PI * 2); ctx.stroke();
      }

      // waves at the bottom
      for (let L = 0; L < 3; L++) {
        const base = h * (0.84 + L * 0.03), amp = (14 + L * 8) * (0.5 + beat * 0.9);
        const g = ctx.createLinearGradient(0, 0, w, 0);
        g.addColorStop(0, "rgba(255,79,163,0)"); g.addColorStop(0.3, `rgba(255,79,163,${0.45 - L * 0.1})`);
        g.addColorStop(0.7, `rgba(200,107,255,${0.45 - L * 0.1})`); g.addColorStop(1, "rgba(248,220,134,0)");
        ctx.strokeStyle = g; ctx.lineWidth = 2;
        ctx.beginPath();
        for (let x = 0; x <= w; x += 8) {
          const y = base + Math.sin(x * 0.012 + t * (1.2 + L * 0.4) + L) * amp * Math.sin((x / w) * Math.PI) + Math.sin(x * 0.03 - t * 2) * 4;
          x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
        }
        ctx.stroke();
      }

      // hearts
      for (const p of hearts) {
        p.y -= p.v * (1 + beat * 1.5); p.ph += 0.02; p.x += Math.sin(p.ph) * 0.4;
        if (p.y < -30) Object.assign(p, mkHeart(false));
        ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(p.ph));
        ctx.fillStyle = p.c; heartPath(p.x, p.y, p.s * (1 + beat * 0.25));
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over";
    }
    resize(); addEventListener("resize", resize);
    new IntersectionObserver(([e]) => (visible = e.isIntersecting)).observe(cv);
    return (t) => { if (visible) draw(t); };
  }

  /* ---------------- Pinned scroll story ---------------- */
  function story() {
    const sec = $(".story"); if (!sec) return () => {};
    const words = [...sec.querySelectorAll(".story-words h2")];
    const path = sec.querySelector(".ecg .main"), glow = sec.querySelector(".ecg .glow");
    // heartbeat on the left morphing into a music wave on the right
    let d = "";
    for (let x = 0; x <= 1000; x += 2) {
      const m = x / 1000, cyc = (x % 200) / 200;
      let ecg = 0;
      if (cyc > 0.35 && cyc < 0.4) ecg = -(cyc - 0.35) * 600;
      else if (cyc >= 0.4 && cyc < 0.47) ecg = -30 + (cyc - 0.4) * 2400;
      else if (cyc >= 0.47 && cyc < 0.52) ecg = 138 - (cyc - 0.47) * 3000;
      else if (cyc >= 0.6 && cyc < 0.7) ecg = -Math.sin((cyc - 0.6) * Math.PI * 10) * 14;
      const wave = Math.sin(x * 0.05) * 50 * Math.sin(x * 0.006 + 1) + Math.sin(x * 0.11) * 14;
      const y = 120 + ecg * (1 - m) * 0.9 + wave * m;
      d += (x ? "L" : "M") + x + "," + y.toFixed(1);
    }
    path.setAttribute("d", d); glow.setAttribute("d", d);
    const L = path.getTotalLength();
    [path, glow].forEach((p) => { p.style.strokeDasharray = L; });
    const centers = words.map((_, i) => (i + 0.5) / words.length);
    return () => {
      const r = sec.getBoundingClientRect();
      const p = clamp(-r.top / (r.height - innerHeight));
      sec.style.setProperty("--p", p.toFixed(3));
      sec.style.setProperty("--hp", clamp((p - 0.72) / 0.25).toFixed(3));
      const off = L * (1 - clamp(p * 1.15));
      path.style.strokeDashoffset = off; glow.style.strokeDashoffset = off;
      words.forEach((el, i) => {
        let k = (p - centers[i]) / (0.5 / words.length);
        if (i === words.length - 1 && k > 0) k = 0;
        const o = clamp(1 - Math.abs(k) * 0.9);
        el.style.opacity = o;
        el.style.transform = `translateY(${-k * 70}px) scale(${1 - k * 0.12})`;
        el.style.filter = `blur(${Math.abs(k) * 10}px)`;
      });
    };
  }

  /* ---------------- Velocity marquees + poster 3D ---------------- */
  function scrollFx() {
    const bands = [...document.querySelectorAll(".vmarquee")];
    const poster = $(".poster-3d .card");
    let lastY = scrollY, skew = 0;
    return () => {
      const v = scrollY - lastY; lastY = scrollY;
      skew += (clamp(v * 0.25, -14, 14) - skew) * 0.12;
      bands.forEach((b) => b.style.setProperty("--skew", (b.classList.contains("alt") ? skew : -skew).toFixed(2) + "deg"));
      if (poster) {
        const r = poster.getBoundingClientRect();
        const k = clamp((r.top + r.height / 2 - innerHeight / 2) / innerHeight, -1, 1);
        poster.style.setProperty("--ry", (k * -28).toFixed(2) + "deg");
        poster.style.setProperty("--rx", (k * 8).toFixed(2) + "deg");
        poster.style.setProperty("--sheen", (50 + k * 120).toFixed(1) + "%");
      }
    };
  }

  /* ---------------- Cursor hearts ---------------- */
  function cursorHearts() {
    if (!fine || reduce) return;
    let last = 0;
    window.addEventListener("pointermove", (e) => {
      const now = performance.now();
      if (now - last < 70) return; last = now;
      const hEl = document.createElement("span");
      hEl.className = "trail-heart"; hEl.textContent = "♥";
      hEl.style.left = e.clientX + "px"; hEl.style.top = e.clientY + "px";
      hEl.style.setProperty("--dx", (Math.random() * 40 - 20).toFixed(0) + "px");
      hEl.style.setProperty("--rot", (Math.random() * 60 - 30).toFixed(0) + "deg");
      hEl.style.color = ["#ff4fa3", "#c86bff", "#f8dc86"][(Math.random() * 3) | 0];
      document.body.appendChild(hEl);
      setTimeout(() => hEl.remove(), 1100);
    }, { passive: true });
  }

  /* ---------------- Tiers + beatline ---------------- */
  function tiers() {
    const box = $("#tiers"); if (!box || !window.SJZ?.EVENT) return;
    const { EVENT, SEATS, Store, inr } = window.SJZ;
    const status = Store.seatStatus();
    box.className = "tier-list";
    box.innerHTML = EVENT.tiers.map((t, i) => {
      const all = SEATS.filter((s) => s.tier === t.id), left = all.filter((s) => !status[s.id]).length, pct = left / all.length;
      const rows = [...new Set(all.map((s) => s.row))];
      const floor = all[0].section === "balcony" ? "Balcony level" : "Ground floor";
      const label = left === 0 ? "Sold out" : pct < 0.2 ? `Fast filling · ${left} left` : "Available";
      const dot = left === 0 ? "var(--bad)" : pct < 0.2 ? "var(--warn)" : "var(--good)";
      return `<a class="tl-row reveal" href="book.html?tier=${t.id}" style="--d:${i * 0.07}s" aria-label="${t.name}, ${inr(t.price)}, choose seats">
        <span class="tl-name">${t.name}<small>${floor}</small></span>
        <span class="tl-rows">Rows ${rows[0]}–${rows[rows.length - 1]} · ${all.length} seats</span>
        <span class="tl-avail"><i style="background:${dot}"></i>${label}</span>
        <span class="tl-price">${inr(t.price)}</span>
        <span class="tl-go">Select →</span></a>`;
    }).join("");
  }
  function beatlines() {
    const els = document.querySelectorAll(".beatline");
    if (reduce) { els.forEach((e) => e.classList.add("in")); return; }
    const io = new IntersectionObserver((en) => en.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { threshold: 0.5 });
    els.forEach((e) => io.observe(e));
  }

  /* ---------------- Hero: mono countdown, thin waveform, poster parallax ---------------- */
  function heroBits() {
    const cd = $("#hx-cd");
    if (cd && window.SJZ?.EVENT) {
      const target = new Date(window.SJZ.EVENT.date).getTime(), pad = (n) => String(n).padStart(2, "0");
      const tick = () => {
        const d = Math.max(0, target - Date.now());
        cd.innerHTML = `<b>${Math.floor(d / 864e5)}</b>d <b>${pad(Math.floor((d % 864e5) / 36e5))}</b>h <b>${pad(Math.floor((d % 36e5) / 6e4))}</b>m <b>${pad(Math.floor((d % 6e4) / 1e3))}</b>s &nbsp;to showtime`;
      };
      tick(); setInterval(tick, 1000);
      const from = $("#hx-from");
      if (from) from.textContent = "From " + window.SJZ.inr(Math.min(...window.SJZ.EVENT.tiers.map((t) => t.price)));
    }
    const poster = $(".hx-poster img");
    if (poster && fine && !reduce) {
      window.addEventListener("pointermove", (e) => {
        poster.style.setProperty("--px", ((e.clientX / innerWidth - 0.5) * -10).toFixed(1) + "px");
        poster.style.setProperty("--py", ((e.clientY / innerHeight - 0.5) * -10).toFixed(1) + "px");
      }, { passive: true });
    }
    const cv = $("#hx-wave"); if (!cv) return () => {};
    const ctx = cv.getContext("2d");
    let w = 0, h = 0;
    const size = () => { const dpr = Math.min(2, devicePixelRatio || 1); w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
    size(); addEventListener("resize", size);
    return (t) => {
      if (!w) return;
      ctx.clearRect(0, 0, w, h);
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, "rgba(215,181,109,0)"); g.addColorStop(0.2, "rgba(215,181,109,.75)"); g.addColorStop(0.8, "rgba(215,181,109,.75)"); g.addColorStop(1, "rgba(215,181,109,0)");
      ctx.strokeStyle = g; ctx.lineWidth = 1.25; ctx.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const k = Math.floor((x / w) * 40);
        const env = Math.sin((x / w) * Math.PI);
        const a = (2 + spectrum[k] * 9 + beat * 5) * env;
        const y = h / 2 + Math.sin(x * 0.045 + t * 3) * a * Math.sin(x * 0.011 - t * 0.9);
        x ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
      }
      ctx.stroke();
    };
  }

  /* ---------------- Boot ---------------- */
  tiers();
  document.addEventListener("DOMContentLoaded", () => {
    wireSound();
    beatlines();
    const wave = heroBits(), st = story(), sf = scrollFx();
    if (reduce) { root.style.setProperty("--beat", "0"); st(); return; }
    const t0 = performance.now();
    (function loop(now) {
      const t = (now - t0) / 1000;
      updateBeat(t);
      wave(t);
      st(); sf();
      requestAnimationFrame(loop);
    })(t0);
  });
})();

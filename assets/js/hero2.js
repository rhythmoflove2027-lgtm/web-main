/* Home hero: blurred audience, stage bokeh, a few rose petals */
(function () {
  "use strict";
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Seeded random so the audience looks the same on every visit
  let seed = 11;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

  function crowd() {
    const svg = document.getElementById("rl-crowd");
    if (!svg) return;
    let out = "";
    // back row (lit faintly by the stage) and front row (near-black)
    [[140, 0.6, "#2a1610", 30], [200, 1, "#0a0605", 40]].forEach(([y, s, fill, step]) => {
      for (let x = -20; x < 1480; x += step * (0.75 + rnd() * 0.5)) {
        const r = (12 + rnd() * 6) * s * 1.35, yy = y + rnd() * 12;
        out += `<ellipse cx="${x.toFixed(0)}" cy="${(yy - r * 1.15).toFixed(0)}" rx="${(r * 0.8).toFixed(1)}" ry="${r.toFixed(1)}" fill="${fill}"/>`;
        out += `<path d="M${(x - r * 2.1).toFixed(0)} 270 Q${(x - r * 1.9).toFixed(0)} ${(yy + r * 0.25).toFixed(0)} ${x.toFixed(0)} ${(yy - r * 0.05).toFixed(0)} Q${(x + r * 1.9).toFixed(0)} ${(yy + r * 0.25).toFixed(0)} ${(x + r * 2.1).toFixed(0)} 270 Z" fill="${fill}"/>`;
        if (s === 1 && rnd() < 0.08) { // an occasional raised hand with a phone light
          const ax = x + (rnd() < 0.5 ? -1 : 1) * r * 0.9, top = yy - r * 3.6;
          out += `<path d="M${ax.toFixed(0)} ${(yy - r * 0.3).toFixed(0)} L${(ax + 5).toFixed(0)} ${top.toFixed(0)}" stroke="${fill}" stroke-width="${(r * 0.5).toFixed(1)}" stroke-linecap="round"/>`;
          out += `<circle cx="${(ax + 5).toFixed(0)}" cy="${(top - 3).toFixed(0)}" r="2.6" fill="#ffe2b4" opacity=".75"/>`;
        }
      }
    });
    svg.innerHTML = out;
  }

  function bokeh() {
    const cv = document.getElementById("rl-bokeh");
    if (!cv) return;
    const ctx = cv.getContext("2d");
    let w, h, dots = [], visible = true;
    const cols = ["255,196,130", "255,214,165", "214,180,107", "197,30,53"];
    function size() {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = cv.clientWidth; h = cv.clientHeight; cv.width = w * dpr; cv.height = h * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dots = Array.from({ length: Math.round(w / 26) }, () => {
        const low = Math.random() < 0.75; // most lights sit over the audience
        return {
          x: w * (0.25 + Math.random() * 0.75), y: low ? h * (0.68 + Math.random() * 0.24) : h * Math.random() * 0.6,
          r: low ? 3 + Math.random() * 9 : 0.8 + Math.random() * 1.8, vy: low ? 0 : -(0.04 + Math.random() * 0.1),
          c: cols[(Math.random() * (low ? 4 : 3)) | 0], a: low ? 0.12 + Math.random() * 0.3 : 0.08 + Math.random() * 0.2,
          p: Math.random() * 6, s: 0.004 + Math.random() * 0.014,
        };
      });
    }
    function draw() {
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      for (const d of dots) {
        d.p += d.s; d.y += d.vy; if (d.y < -10) d.y = h * 0.6;
        const a = d.a * (0.55 + 0.45 * Math.sin(d.p));
        const g = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r);
        g.addColorStop(0, `rgba(${d.c},${a})`); g.addColorStop(1, `rgba(${d.c},0)`);
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2); ctx.fill();
      }
      if (visible && !reduce) requestAnimationFrame(draw);
    }
    size(); addEventListener("resize", size);
    new IntersectionObserver(([e]) => { const was = visible; visible = e.isIntersecting; if (visible && !was && !reduce) draw(); }).observe(cv);
    draw();
  }

  function petals() {
    const box = document.getElementById("rl-petals");
    if (!box || reduce || innerWidth < 560) return;
    let html = "";
    for (let i = 0; i < 6; i++) { // deliberately few
      const left = (30 + Math.random() * 65).toFixed(1), dur = (16 + Math.random() * 10).toFixed(1), delay = (-Math.random() * 26).toFixed(1);
      const sc = (0.7 + Math.random() * 0.6).toFixed(2), dx = (Math.random() * 120 - 30).toFixed(0), rot = (Math.random() * 600 - 300).toFixed(0);
      html += `<i style="left:${left}%;animation-duration:${dur}s;animation-delay:${delay}s;scale:${sc};--dx:${dx}px;--rot:${rot}deg"></i>`;
    }
    box.innerHTML = html;
  }

  crowd();
  document.addEventListener("DOMContentLoaded", () => { bokeh(); petals(); });
})();

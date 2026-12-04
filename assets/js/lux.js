/* =========================================================
   The Rhythm of Love: "Velvet Noir" playful layer
   Hero spotlights + gold sparkles, nav equalizer, 3D tilt
   with a gold glint on artist cards, a soft cursor spotlight,
   and a gold/ruby confetti burst on the booking buttons.
   Everything switches off for "reduce motion" visitors.
   ========================================================= */
(function () {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  document.addEventListener("DOMContentLoaded", () => {
    // 1. Equalizer next to the nav brand
    const brand = document.querySelector(".lz-nav-brand");
    if (brand && !brand.querySelector(".lx-eq")) {
      const eq = document.createElement("span");
      eq.className = "lx-eq";
      eq.setAttribute("aria-hidden", "true");
      eq.innerHTML = "<i></i>".repeat(11);
      brand.insertBefore(eq, brand.firstChild);
    }

    const stage = document.querySelector(".lz-hero-stage");
    if (stage) {
      // 2. Sweeping stage spotlights
      const beams = document.createElement("div");
      beams.className = "lx-beams";
      beams.setAttribute("aria-hidden", "true");
      beams.innerHTML = "<span></span><span></span><span></span>";
      stage.insertBefore(beams, stage.querySelector(".lz-wrap"));

      // 3. Gold sparkle particles drifting up through the hero
      if (!reduce) heroSparkles(stage);
    }

    // 3b. Concert videos: only play while on screen; respect reduced motion
    setupVideos();

    if (reduce) return;

    // 4. 3D tilt + glint on artist cards
    if (finePointer) {
      document.querySelectorAll(".lz-artist").forEach((card) => {
        const media = card.querySelector(".lz-artist-media");
        card.addEventListener("pointermove", (e) => {
          const r = card.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width;
          const py = (e.clientY - r.top) / r.height;
          card.style.setProperty("--ry", ((px - 0.5) * 10).toFixed(2) + "deg");
          card.style.setProperty("--rx", ((0.5 - py) * 8).toFixed(2) + "deg");
          if (media) {
            const mr = media.getBoundingClientRect();
            media.style.setProperty("--mx", (((e.clientX - mr.left) / mr.width) * 100).toFixed(1) + "%");
            media.style.setProperty("--my", (((e.clientY - mr.top) / mr.height) * 100).toFixed(1) + "%");
          }
        });
        card.addEventListener("pointerleave", () => {
          card.style.removeProperty("--rx");
          card.style.removeProperty("--ry");
        });
      });

      // 5. Soft cursor spotlight
      const glow = document.createElement("div");
      glow.className = "lx-cursor";
      glow.setAttribute("aria-hidden", "true");
      document.body.appendChild(glow);
      let gx = 0, gy = 0, tx = 0, ty = 0, raf = 0;
      const follow = () => {
        gx += (tx - gx) * 0.18;
        gy += (ty - gy) * 0.18;
        glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
        raf = Math.abs(tx - gx) + Math.abs(ty - gy) > 0.5 ? requestAnimationFrame(follow) : 0;
      };
      window.addEventListener("pointermove", (e) => {
        tx = e.clientX;
        ty = e.clientY;
        glow.style.opacity = "1";
        if (!raf) raf = requestAnimationFrame(follow);
      }, { passive: true });
      document.addEventListener("pointerleave", () => { glow.style.opacity = "0"; });
    }

    // 6. Confetti burst on booking buttons
    const burstTargets = document.querySelectorAll(".lz-hero-cta .lz-btn, .lz-btn.pink, .bms-proceed, .lz-poster-split .lz-btn");
    burstTargets.forEach((btn) => {
      btn.addEventListener("click", (e) => {
        const r = btn.getBoundingClientRect();
        const x = e.clientX || r.left + r.width / 2;
        const y = e.clientY || r.top + r.height / 2;
        confetti(x, y);
      });
    });
  });

  function setupVideos() {
    const heroVid = document.querySelector(".lx-hero-video");
    const interVid = document.querySelector(".lx-interlude-video");
    const toggle = document.querySelector(".lx-vid-toggle");
    const cards = Array.from(document.querySelectorAll(".lx-vcard"));
    const bg = [heroVid, interVid].filter(Boolean);

    const tryPlay = (v) => {
      const p = v.play();
      if (p && p.catch) p.catch(() => {});
    };

    if (reduce) {
      bg.forEach((v) => { v.removeAttribute("autoplay"); v.pause(); });
      if (toggle) toggle.hidden = true;
      return;
    }

    let userPaused = false;

    if (toggle && interVid) {
      toggle.addEventListener("click", () => {
        userPaused = !userPaused;
        toggle.setAttribute("aria-pressed", userPaused ? "true" : "false");
        toggle.setAttribute("aria-label", userPaused ? "Play background video" : "Pause background video");
        if (userPaused) interVid.pause();
        else tryPlay(interVid);
      });
    }

    // run-of-show cards: load and play when visible, fade in once frames arrive
    cards.forEach((card) => {
      const v = card.querySelector("video");
      if (!v) return;
      v.addEventListener("playing", () => card.classList.add("is-playing"));
    });

    if (!("IntersectionObserver" in window)) {
      bg.forEach(tryPlay);
      cards.forEach((c) => { const v = c.querySelector("video"); if (v) tryPlay(v); });
      return;
    }

    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const v = en.target.tagName === "VIDEO" ? en.target : en.target.querySelector("video");
        if (!v) return;
        if (en.isIntersecting) {
          if (v === interVid && userPaused) return;
          if (v.preload === "none") v.preload = "auto";
          tryPlay(v);
        } else {
          v.pause();
        }
      });
    }, { threshold: 0.15 });

    bg.forEach((v) => io.observe(v));
    cards.forEach((c) => io.observe(c));
  }

  function confetti(x, y) {
    const colors = ["#e2c078", "#fff1c9", "#e23d74", "#ff6d9c", "#b88a3e"];
    const count = 34;
    for (let i = 0; i < count; i++) {
      const p = document.createElement("span");
      const isHeart = i % 6 === 0;
      p.className = "lx-confetti" + (isHeart ? " heart" : "");
      if (isHeart) {
        p.textContent = "♥";
        p.style.color = Math.random() > 0.5 ? "#ff6d9c" : "#e2c078";
      } else {
        p.style.background = colors[i % colors.length];
      }
      p.style.left = x + "px";
      p.style.top = y + "px";
      document.body.appendChild(p);
      const angle = Math.random() * Math.PI * 2;
      const dist = 60 + Math.random() * 120;
      const dx = Math.cos(angle) * dist;
      const dy = Math.sin(angle) * dist - 70;
      const rot = (Math.random() - 0.5) * 720;
      p.animate(
        [
          { transform: "translate(-50%, -50%) rotate(0deg) scale(1)", opacity: 1 },
          { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) rotate(${rot}deg) scale(1)`, opacity: 1, offset: 0.55 },
          { transform: `translate(calc(-50% + ${dx * 1.1}px), calc(-50% + ${dy + 140}px)) rotate(${rot * 1.4}deg) scale(0.6)`, opacity: 0 }
        ],
        { duration: 1100 + Math.random() * 500, easing: "cubic-bezier(.22,1,.36,1)" }
      ).onfinish = () => p.remove();
    }
  }

  function heroSparkles(stage) {
    const canvas = document.createElement("canvas");
    canvas.className = "lx-sparkles";
    canvas.setAttribute("aria-hidden", "true");
    stage.insertBefore(canvas, stage.querySelector(".lz-wrap"));
    const ctx = canvas.getContext("2d");
    let w = 0, h = 0, dpr = 1, parts = [], running = true, last = 0;

    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = stage.clientWidth;
      h = stage.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(Math.min(90, (w * h) / 14000));
      parts = Array.from({ length: target }, () => spawn(true));
    };

    const spawn = (anywhere) => ({
      x: Math.random() * w,
      y: anywhere ? Math.random() * h : h + 10,
      r: 0.6 + Math.random() * 1.8,
      vy: 0.15 + Math.random() * 0.45,
      vx: (Math.random() - 0.5) * 0.2,
      tw: Math.random() * Math.PI * 2,
      rose: Math.random() < 0.18
    });

    const draw = (t) => {
      if (!running) return;
      const dt = Math.min(3, (t - last) / 16.7 || 1);
      last = t;
      ctx.clearRect(0, 0, w, h);
      for (const p of parts) {
        p.y -= p.vy * dt;
        p.x += p.vx * dt;
        p.tw += 0.05 * dt;
        if (p.y < -10) Object.assign(p, spawn(false));
        const a = 0.35 + Math.sin(p.tw) * 0.35;
        const col = p.rose ? "255,120,170" : "255,226,160";
        ctx.beginPath();
        ctx.fillStyle = `rgba(${col},${Math.max(0, a)})`;
        ctx.shadowColor = `rgba(${col},0.9)`;
        ctx.shadowBlur = 8;
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
        if (p.r > 1.8 && a > 0.55) {
          // four-point twinkle on the brightest specks
          ctx.strokeStyle = `rgba(${col},${a * 0.6})`;
          ctx.lineWidth = 0.6;
          ctx.beginPath();
          ctx.moveTo(p.x - p.r * 3, p.y);
          ctx.lineTo(p.x + p.r * 3, p.y);
          ctx.moveTo(p.x, p.y - p.r * 3);
          ctx.lineTo(p.x, p.y + p.r * 3);
          ctx.stroke();
        }
      }
      ctx.shadowBlur = 0;
      requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    // pause when the hero is off screen or the tab is hidden
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([en]) => {
        const was = running;
        running = en.isIntersecting && !document.hidden;
        if (running && !was) requestAnimationFrame(draw);
      }).observe(stage);
    }
    document.addEventListener("visibilitychange", () => {
      const was = running;
      running = !document.hidden;
      if (running && !was) requestAnimationFrame(draw);
    });
    requestAnimationFrame(draw);
  }
})();

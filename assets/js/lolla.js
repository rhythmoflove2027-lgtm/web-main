/* =========================================================
   The Rhythm of Love — Lollapalooza Dark Purple Interactions
   Scroll progress bar, scroll-linked parallax, choreographed
   scroll reveals, lineup reach filters & active nav tracking.
   ========================================================= */
(function () {
  "use strict";

  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  function smoothScrollTo(targetY, duration) {
    if (reduce) {
      window.scrollTo(0, targetY);
      return;
    }
    const startY = window.scrollY;
    const diff = targetY - startY;
    if (Math.abs(diff) < 2) return;
    const t0 = performance.now();
    function step(now) {
      const p = Math.min(1, (now - t0) / duration);
      window.scrollTo(0, startY + diff * easeOutCubic(p));
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  document.addEventListener("DOMContentLoaded", () => {
    // 1. Lineup reach filter pills
    const pills = Array.from(document.querySelectorAll("[data-lz-filter]"));
    const cards = Array.from(document.querySelectorAll(".lz-artist[data-reach]"));

    if (pills.length && cards.length) {
      pills.forEach((btn) => {
        btn.addEventListener("click", () => {
          const mode = btn.dataset.lzFilter;
          pills.forEach((p) => {
            const active = p === btn;
            p.classList.toggle("active", active);
            p.setAttribute("aria-pressed", active ? "true" : "false");
          });
          cards.forEach((card) => {
            const reach = Number(card.dataset.reach || 0);
            const match =
              mode === "all" ||
              (mode === "headliners" && reach >= 500) ||
              (mode === "rising" && reach < 500);
            card.classList.toggle("is-dimmed", !match);
          });
        });
      });
    }

    // 2. Choreographed scroll-triggered animations for [data-scroll-anim]
    const scrollEls = Array.from(document.querySelectorAll(".lz [data-scroll-anim]"));
    if (scrollEls.length) {
      if (reduce || !("IntersectionObserver" in window)) {
        scrollEls.forEach((el) => el.classList.add("in"));
      } else {
        const ioAnim = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (!entry.isIntersecting) return;
              entry.target.classList.add("in");
              ioAnim.unobserve(entry.target);
            });
          },
          { threshold: 0.14, rootMargin: "0px 0px -60px 0px" }
        );
        scrollEls.forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.top < window.innerHeight * 0.92 && r.bottom > 0) {
            el.classList.add("in");
          } else {
            ioAnim.observe(el);
          }
        });
      }
    }

    // 3. Scroll-linked progress bar, hero parallax, marquee shift & frame depth
    const progressEl = document.querySelector(".lz-scroll-progress");
    const heroEl = document.querySelector(".lz-hero");
    const marquees = Array.from(document.querySelectorAll(".lz-marquee-scroll"));
    const parallaxFrames = Array.from(document.querySelectorAll(".lz-poster-frame, .lz-crowd-frame"));

    if (!reduce) {
      let ticking = false;
      const updateScrollFx = () => {
        ticking = false;
        const y = window.scrollY;
        const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
        if (progressEl) {
          progressEl.style.setProperty("--lz-progress", Math.min(1, Math.max(0, y / maxScroll)).toFixed(4));
        }

        if (heroEl) {
          const h = heroEl.offsetHeight || 720;
          const clamped = Math.min(y, h);
          heroEl.style.setProperty("--lz-hero-y", (clamped * 0.22).toFixed(2));
          heroEl.style.setProperty("--lz-hero-scale", ((clamped / h) * 0.08).toFixed(4));
          heroEl.style.setProperty("--lz-hero-copy-y", (clamped * -0.1).toFixed(2));
        }

        marquees.forEach((m, idx) => {
          const dir = idx % 2 === 0 ? -1 : 1;
          const shift = ((y * 0.14) % 240) * dir;
          m.style.setProperty("--lz-marquee-shift", shift.toFixed(1));
        });

        const vh = window.innerHeight || 800;
        parallaxFrames.forEach((frame) => {
          const r = frame.getBoundingClientRect();
          const centerOffset = (r.top + r.height * 0.5 - vh * 0.5) / vh;
          const clamped = Math.max(-1, Math.min(1, centerOffset));
          frame.style.setProperty("--lz-parallax-y", (clamped * -22).toFixed(2));
        });
      };

      const onScroll = () => {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateScrollFx);
        }
      };

      updateScrollFx();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll, { passive: true });
    }

    // 4. Smooth eased scrolling for all in-page anchor links
    const header = document.querySelector(".lz-header");
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener("click", (e) => {
        const href = link.getAttribute("href");
        if (!href || href === "#") return;
        const target = document.querySelector(href);
        if (!target) return;
        e.preventDefault();
        const navOffset = header ? header.getBoundingClientRect().height + 12 : 76;
        const y = Math.max(0, target.getBoundingClientRect().top + window.scrollY - navOffset);
        smoothScrollTo(y, 720);
        history.replaceState(null, "", href);
      });
    });

    // 5. Highlight active section in festival navigation
    const links = Array.from(document.querySelectorAll(".lz-header .mf-links > a"));
    const sectionIds = links
      .map((a) => a.getAttribute("href"))
      .filter((h) => h && h.startsWith("#"))
      .map((h) => h.slice(1));

    if ("IntersectionObserver" in window && sectionIds.length) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            const id = "#" + entry.target.id;
            links.forEach((a) => a.classList.toggle("active", a.getAttribute("href") === id));
          });
        },
        { rootMargin: "-42% 0px -52% 0px" }
      );
      sectionIds.forEach((id) => {
        const el = document.getElementById(id);
        if (el) io.observe(el);
      });
    }
  });
})();

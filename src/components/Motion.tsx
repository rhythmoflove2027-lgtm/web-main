"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;
export const getLenis = () => lenisInstance;

/** Smooth scrolling + scroll-triggered reveals for every [data-reveal] element. */
export default function Motion() {
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let lenis: Lenis | null = null;
    if (!reduce) {
      lenis = new Lenis({ duration: 1.25, smoothWheel: true });
      lenisInstance = lenis;
      lenis.on("scroll", ScrollTrigger.update);
      const raf = (t: number) => lenis!.raf(t * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);

      // In-page anchor links scroll smoothly.
      const onClick = (e: MouseEvent) => {
        const a = (e.target as HTMLElement).closest("a[href^='#']") as HTMLAnchorElement | null;
        if (!a) return;
        const id = a.getAttribute("href")!;
        if (id.length < 2) return;
        const el = document.querySelector(id);
        if (!el) return;
        e.preventDefault();
        lenis!.scrollTo(el as HTMLElement, { offset: -70, duration: 1.6 });
      };
      document.addEventListener("click", onClick);

      const ctx = setupReveals();
      return () => {
        document.removeEventListener("click", onClick);
        gsap.ticker.remove(raf);
        lenis!.destroy();
        lenisInstance = null;
        ctx.revert();
      };
    }

    document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
      el.style.opacity = "1";
      el.style.transform = "none";
    });
  }, []);

  return null;
}

function setupReveals() {
  return gsap.context(() => {
    gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((el) => {
      const delay = Number(el.dataset.delay || 0);
      gsap.fromTo(el, { opacity: 0, y: 40 }, {
        opacity: 1,
        y: 0,
        duration: 1.4,
        delay,
        ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 88%", once: true },
      });
    });

    // Word-by-word illumination for the statement paragraph.
    const words = gsap.utils.toArray<HTMLElement>(".statement .big .w");
    if (words.length) {
      gsap.to(words, {
        opacity: 1,
        stagger: 0.08,
        ease: "none",
        scrollTrigger: {
          trigger: ".statement .big",
          start: "top 80%",
          end: "bottom 45%",
          scrub: true,
        },
      });
    }
  });
}

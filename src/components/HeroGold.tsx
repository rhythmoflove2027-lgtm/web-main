"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Crowd from "./Crowd";
import { ARTISTS, EVENT } from "@/lib/event";

gsap.registerPlugin(ScrollTrigger);

const bySlug = (s: string) => ARTISTS.find((a) => a.slug === s)!;

// Collage panels: position in % of the collage box, artist, and focal point.
const PANELS = [
  { cls: "p-l1", a: "ajay-krishna", pos: "50% 8%" },
  { cls: "p-l2", a: "priya-jerson", pos: "50% 30%" },
  { cls: "p-c1", a: "priyanka-nk", pos: "50% 12%" },
  { cls: "p-c2", a: "bharath-k-rajesh", pos: "50% 22%" },
  { cls: "p-r1", a: "sridhar-sena", pos: "48% 20%" },
  { cls: "p-r2", a: "srinidhi", pos: "50% 14%" },
];

const Icon = {
  date: (
    <svg viewBox="0 0 24 24" aria-hidden>
      <rect x="3.5" y="5" width="17" height="15" rx="2" />
      <path d="M3.5 9.5h17M8 3v4M16 3v4M7.5 13h2M11 13h2M14.5 13h2M7.5 16.5h2M11 16.5h2" />
    </svg>
  ),
  time: (
    <svg viewBox="0 0 24 24" aria-hidden>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 2" />
    </svg>
  ),
  pin: (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11Z" />
      <circle cx="12" cy="10" r="2.4" />
    </svg>
  ),
  seat: (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path d="M7 11V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v4M5 11h14v4H5zM7 15v4M17 15v4" />
    </svg>
  ),
};

export default function HeroGold() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    const panels = el.querySelectorAll<HTMLElement>(".gt-panel");
    const imgs = el.querySelectorAll<HTMLElement>(".gt-panel img");
    const lines = el.querySelectorAll(".gt-title .ln");
    const items = el.querySelectorAll("[data-hero]");
    const swash = el.querySelector<SVGPathElement>(".gt-swash path");
    const arcs = el.querySelectorAll<SVGPathElement>(".gt-arcs path");
    const crowd = el.querySelector(".crowd");
    const beams = el.querySelectorAll(".gt-beam");

    // Visitors who prefer reduced motion get the finished composition straight away.
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.set(panels, { clipPath: "inset(100% 0% 0% 0%)" });
    gsap.set(imgs, { scale: 1.2 });
    gsap.set(lines, { yPercent: 105 });
    gsap.set(items, { opacity: 0, y: 18 });
    gsap.set(crowd, { yPercent: 30, opacity: 0 });
    gsap.set(beams, { opacity: 0 });
    const prep = (p: SVGPathElement) => {
      const len = p.getTotalLength();
      gsap.set(p, { strokeDasharray: len, strokeDashoffset: len });
    };
    if (swash) prep(swash);
    arcs.forEach(prep);

    const play = () => {
      const tl = gsap.timeline();
      tl.timeScale(1.4);
      tl.to(beams, { opacity: 1, duration: 2.4, stagger: 0.25, ease: "power2.out" }, 0)
        .to(crowd, { yPercent: 0, opacity: 1, duration: 2, ease: "expo.out" }, 0.1)
        .to(panels, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, stagger: 0.1, ease: "expo.inOut" }, 0.2)
        .to(imgs, { scale: 1, duration: 3, stagger: 0.1, ease: "expo.out" }, 0.4)
        .to(arcs, { strokeDashoffset: 0, duration: 2.4, stagger: 0.15, ease: "power2.inOut" }, 0.8)
        .to(lines, { yPercent: 0, duration: 1.5, stagger: 0.1, ease: "expo.out" }, 0.6)
        .to(swash, { strokeDashoffset: 0, duration: 2, ease: "power2.inOut" }, 1.3)
        .to(items, { opacity: 1, y: 0, duration: 1.2, stagger: 0.08, ease: "expo.out" }, 1.1);
    };
    play();

    const ctx = gsap.context(() => {
      gsap.to(el.querySelector(".gt-collage"), {
        yPercent: -8,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
      });
      gsap.to(el.querySelector(".gt-copy"), {
        yPercent: -12,
        opacity: 0.2,
        ease: "none",
        scrollTrigger: { trigger: el, start: "30% top", end: "bottom top", scrub: true },
      });
    }, el);

    return () => {
      ctx.revert();
    };
  }, []);

  return (
    <section className="gt" ref={root} id="top">
      <div className="gt-glow" aria-hidden />
      <div className="gt-beam b1" aria-hidden />
      <div className="gt-beam b2" aria-hidden />
      <div className="gt-beam b3" aria-hidden />
      <div className="gt-beam b4" aria-hidden />

      <div className="gt-inner">
        <div className="gt-copy">
          <div className="gt-presents" data-hero>
            <span>Beyond Box &amp; SJ Studioz</span>
            <span>Jointly presents</span>
          </div>

          <h1 className="gt-title" aria-label="The Rhythm of Love">
            <span className="mask">
              <span className="ln t-the">The</span>
            </span>
            <span className="mask">
              <span className="ln t-rhythm">Rhythm</span>
            </span>
            <span className="mask t-row">
              <span className="ln">
                <span className="t-of">of</span>
                <span className="t-love">Love</span>
              </span>
              <svg className="gt-swash" viewBox="0 0 520 120" aria-hidden>
                <defs>
                  <linearGradient id="swashGold" x1="0" x2="1">
                    <stop offset="0" stopColor="#ff7ac0" />
                    <stop offset="0.5" stopColor="#e8489a" />
                    <stop offset="1" stopColor="#ff9ad2" />
                  </linearGradient>
                </defs>
                <path
                  d="M6 98 C 120 112, 300 104, 420 80 C 452 73, 470 62, 466 46 C 462 30, 440 30, 436 46 C 432 30, 410 30, 406 46 C 402 64, 430 82, 466 102 C 480 92, 500 80, 514 70"
                  fill="none"
                  stroke="url(#swashGold)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>

          <div className="gt-kicker" data-hero>
            Live Musical Concert
          </div>
          <span className="gt-rule" data-hero />
          <p className="gt-tag" data-hero>
            An evening where
            <br />
            music meets love.
          </p>

          <ul className="gt-facts" data-hero>
            <li>
              {Icon.date}
              <div>
                <b>13 Feb 2027</b>
                <small>Saturday</small>
              </div>
            </li>
            <li>
              {Icon.time}
              <div>
                <b>6:00 PM</b>
                <small>Onwards</small>
              </div>
            </li>
            <li>
              {Icon.pin}
              <div>
                <b>Kamarajar Arangam</b>
                <small>{EVENT.city}</small>
              </div>
            </li>
          </ul>

          <div className="gt-ctas" data-hero>
            <a href="/book" className="gt-btn">
              Book your tickets <span aria-hidden>↗</span>
            </a>
            <a href="#tickets" className="gt-alt">
              <span className="ring">{Icon.seat}</span>
              Seats &amp; prices
            </a>
          </div>
        </div>

        <div className="gt-collage" aria-label="The artists">
          <svg className="gt-arcs" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden>
            <path d="M28 100 C 26 50, 40 12, 74 4" />
            <path d="M70 96 C 72 60, 80 30, 100 18" />
            <path d="M2 70 C 6 40, 18 20, 34 12" />
          </svg>
          {PANELS.map(({ cls, a, pos }) => {
            const art = bySlug(a);
            return (
              <figure key={cls} className={`gt-panel ${cls}`}>
                <Image src={art.image} alt={art.name} fill sizes="(max-width: 900px) 45vw, 22vw" style={{ objectPosition: pos }} priority />
                <figcaption>{art.name}</figcaption>
              </figure>
            );
          })}
        </div>
      </div>

      <div className="gt-stagelight" aria-hidden />
      <Crowd />
    </section>
  );
}

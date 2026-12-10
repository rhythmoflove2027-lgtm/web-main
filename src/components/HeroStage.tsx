"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ARTISTS, EVENT } from "@/lib/event";

gsap.registerPlugin(ScrollTrigger);

// Small equaliser mark used either side of the kicker line.
function Wave() {
  const bars = [5, 9, 14, 20, 12, 7, 16, 10, 5];
  return (
    <svg className="hs-eq" viewBox="0 0 44 22" aria-hidden>
      {bars.map((h, i) => (
        <rect key={i} x={i * 5} y={(22 - h) / 2} width="2" height={h} rx="1" />
      ))}
    </svg>
  );
}

// Gold music note used between names in the line-up band.
function Note({ double }: { double: boolean }) {
  return (
    <svg className="hs-note" viewBox="0 0 24 24" aria-hidden>
      {double ? (
        <path d="M9 17.5V6l11-2.5v11.5a3 3 0 1 1-2-2.83V7.2L11 8.8v8.7a3 3 0 1 1-2-2.83Z" />
      ) : (
        <path d="M14 3v11.17A3.5 3.5 0 1 0 16 17.5V8h4V3h-6Z" />
      )}
    </svg>
  );
}

export default function HeroStage() {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current!;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.from(".hs-bgimg", { scale: 1.06, opacity: 0, duration: 2 }, 0)
        .from(".hs-photo", { y: 60, opacity: 0, duration: 1.6 }, 0.3)
        .from("[data-hero]", { y: 24, opacity: 0, duration: 1.1, stagger: 0.08 }, 0.3);

      gsap.to(".hs-group", {
        yPercent: -6,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top top", end: "bottom top", scrub: true },
      });
    }, el);
    return () => ctx.revert();
  }, []);

  return (
    <section className="hs" ref={root} id="top">
      <div className="hs-bg" aria-hidden>
        <Image className="hs-bgimg" src="/images/fx/hero-bg-crowd-4k.webp" alt="" fill priority unoptimized sizes="100vw" />
        <span className="hs-shine" />
        <span className="hs-shine slow" />
      </div>

      <div className="hs-inner">
        <div className="hs-copy">
          <h1 className="hs-logo" data-hero>
            <Image
              src="/images/logo-rhythm-of-love.webp"
              alt="The Rhythm of Love"
              width={1600}
              height={710}
              priority
              sizes="(max-width: 1100px) 80vw, 36vw"
            />
          </h1>

          <p className="hs-kicker" data-hero>
            <Wave />
            <span>A Live Musical Concert</span>
            <Wave />
          </p>

          <div className="hs-facts" data-hero>
            <div>
              <svg viewBox="0 0 24 24" aria-hidden>
                <rect x="3.5" y="5" width="17" height="15" rx="2" />
                <path d="M3.5 9.5h17M8 3v4M16 3v4M7.5 13h2M11 13h2M14.5 13h2M7.5 16.5h2M11 16.5h2" />
              </svg>
              <span>
                <b>13 Feb 2027</b>
                <small>Saturday · {EVENT.timeLabel}</small>
              </span>
            </div>
            <i aria-hidden />
            <div>
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M12 21s-6.5-6.1-6.5-11a6.5 6.5 0 0 1 13 0c0 4.9-6.5 11-6.5 11Z" />
                <circle cx="12" cy="10" r="2.4" />
              </svg>
              <span>
                <b>Kamarajar Arangam</b>
                <small>Teynampet, {EVENT.city}</small>
              </span>
            </div>
          </div>

          <div className="hs-ctas" data-hero>
            <a href="/book" className="hs-btn">
              Book Tickets <span aria-hidden>→</span>
            </a>
            <a href="#artists" className="hs-ghost">
              Meet the Artists
            </a>
          </div>
        </div>

        <div className="hs-stage">
          <div className="hs-group">
            <Image
              className="hs-photo"
              src="/images/cutouts/group-real.webp"
              alt={`The artists: ${ARTISTS.map((a) => a.name).join(", ")}`}
              width={1398}
              height={1325}
              priority
              sizes="(max-width: 1100px) 100vw, 55vw"
            />
          </div>
        </div>
      </div>

      <div className="hs-strip" aria-label="Line-up">
        <div className="track">
          {[0, 1].map((k) => (
            <div className="set" key={k} aria-hidden={k === 1}>
              {ARTISTS.map((a, i) => (
                <span key={a.slug}>
                  {a.name}
                  <Note double={i % 2 === 1} />
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

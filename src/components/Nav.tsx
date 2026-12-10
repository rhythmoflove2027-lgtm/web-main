"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { EVENT, telHref } from "@/lib/event";

const LINKS = [
  ["Home", "#top"],
  ["About", "#about"],
  ["Artists", "#artists"],
  ["Tickets", "#tickets"],
  ["Venue", "#venue"],
  ["FAQs", "#faq"],
] as const;

export default function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#top");

  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 40);
    on();
    window.addEventListener("scroll", on, { passive: true });

    // highlight the section currently in view
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) if (e.isIntersecting) setActive("#" + e.target.id);
      },
      { rootMargin: "-45% 0px -50% 0px" },
    );
    LINKS.forEach(([, href]) => {
      const el = document.querySelector(href);
      if (el) io.observe(el);
    });
    return () => {
      window.removeEventListener("scroll", on);
      io.disconnect();
    };
  }, []);

  return (
    <>
      <header className={`nav nav-gold ${scrolled || open ? "scrolled" : ""}`}>
        <a href="#top" className="nav-logos" aria-label="Beyond Box and SJ Studioz — home" onClick={() => setOpen(false)}>
          <Image src="/images/logo-beyond-box.webp" alt="Beyond Box" width={392} height={343} />
          <span className="bar" />
          <Image src="/images/logo-sj-studioz-white.webp" alt="SJ Studioz" width={600} height={436} />
        </a>
        <nav className="links" aria-label="Main">
          {LINKS.map(([label, href]) => (
            <a key={href} href={href} className={active === href ? "on" : ""}>
              {label}
            </a>
          ))}
        </nav>
        <a href="/book" className="nav-book cta-desktop">
          Book Tickets <span aria-hidden>↗</span>
        </a>
        <button className="burger" aria-label="Menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          <span />
          <span />
        </button>
      </header>

      <div className={`menu ${open ? "open" : ""}`} aria-hidden={!open}>
        {LINKS.map(([label, href], i) => (
          <a key={href} href={href} className="big" onClick={() => setOpen(false)}>
            <span>0{i + 1}</span>
            {label}
          </a>
        ))}
        <div className="menu-foot">
          <a href="/book" className="btn btn-gold" onClick={() => setOpen(false)}>
            Book tickets <span className="arrow">→</span>
          </a>
          <div className="eyebrow muted">
            {EVENT.phones.map((p) => (
              <a key={p} href={telHref(p)} style={{ display: "block", marginTop: 8 }}>
                {p}
              </a>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}

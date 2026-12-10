"use client";

import { useState } from "react";
import Image from "next/image";
import { ARTISTS } from "@/lib/event";
import Equalizer from "./Equalizer";

export default function Artists() {
  const [active, setActive] = useState(0);

  return (
    <section className="section artists" id="artists">
      <div className="container">
        <div className="art-head">
          <div className="eyebrow art-eyebrow" data-reveal>
            <Equalizer />
            <span>The Voices</span>
            <Equalizer />
          </div>
          <h2 className="display art-title" data-reveal>
            Six voices, <span className="italic-serif gold-text">one evening.</span>
          </h2>
          <div className="art-divider" data-reveal aria-hidden>
            <Equalizer className="wide" />
            <svg viewBox="0 0 24 22">
              <path d="M12 20s-8.5-5.2-8.5-11A4.8 4.8 0 0 1 12 6.2 4.8 4.8 0 0 1 20.5 9c0 5.8-8.5 11-8.5 11Z" />
            </svg>
            <Equalizer className="wide" />
          </div>
          <p className="art-sub" data-reveal>
            The voices you love, together on one stage for an evening of romance, sung live.
          </p>
        </div>

        <div className="panels" data-reveal>
          {ARTISTS.map((a, i) => (
            <article
              key={a.slug}
              className={`panel ${i === active ? "active" : ""}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              tabIndex={0}
              aria-label={a.name}
            >
              <Image src={a.image} alt={a.name} fill sizes="(max-width: 900px) 78vw, 50vw" />
              <span className="frame" />
              <span className="vname">{a.name}</span>
              <div className="tag">
                <h3 className="name">{a.name}</h3>
                <span className="idx">0{i + 1}</span>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

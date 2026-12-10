"use client";

import { useState } from "react";
import { EVENT, TIERS, inr, type Tier } from "@/lib/event";
import SectionHead from "./SectionHead";

// Auditorium drawn as curved bands radiating from the stage.
const CX = 300;
const CY = -70;
const SPAN = 34; // degrees either side of centre
const CENTRE = 15; // half-width of the Diamond wedge in rows A–L

function pt(r: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  return `${(CX + r * Math.cos(a)).toFixed(1)} ${(CY + r * Math.sin(a)).toFixed(1)}`;
}
function sector(r1: number, r2: number, d1: number, d2: number) {
  const a1 = 90 + d1;
  const a2 = 90 + d2;
  return `M ${pt(r1, a1)} A ${r1} ${r1} 0 0 1 ${pt(r1, a2)} L ${pt(r2, a2)} A ${r2} ${r2} 0 0 0 ${pt(r2, a1)} Z`;
}

type Zone = { tier: Tier["id"]; d: string; label?: [string, number] };
const G = 1.2; // angular gap (aisles)
const ZONES: Zone[] = [
  { tier: "platinum", d: sector(150, 262, -SPAN, -CENTRE - G) },
  { tier: "diamond", d: sector(150, 262, -CENTRE, CENTRE), label: ["A – L", 206] },
  { tier: "platinum", d: sector(150, 262, CENTRE + G, SPAN) },
  { tier: "gold", d: sector(276, 372, -SPAN, SPAN), label: ["M – U", 324] },
  { tier: "silver", d: sector(386, 446, -SPAN, SPAN), label: ["V – Z", 416] },
  { tier: "classic", d: sector(460, 506, -SPAN, SPAN), label: ["AA – AD", 483] },
];

const colorOf = (id: Tier["id"]) => TIERS.find((t) => t.id === id)!.color;

export default function Tickets() {
  const [focus, setFocus] = useState<Tier["id"] | null>(null);

  return (
    <section className="section" id="tickets">
      <div className="container">
        <SectionHead
          eyebrow="Tickets"
          title="Choose your"
          accent="place in the night."
          sub={`Five categories across ${EVENT.totalSeats.toLocaleString("en-IN")} seats at ${EVENT.venue}. Pick your exact seat on the live seat map.`}
        />

        <div className="tickets-grid">
          <div className={`hall ${focus ? "has-focus" : ""}`} data-reveal>
            <svg viewBox="-70 0 740 470" role="img" aria-label="Seating layout of Kamarajar Arangam by category">
              <defs>
                {TIERS.map((t) => (
                  <pattern key={t.id} id={`dots-${t.id}`} width="8" height="8" patternUnits="userSpaceOnUse">
                    <circle cx="4" cy="4" r="1.5" fill={t.color} opacity="0.85" />
                  </pattern>
                ))}
                <linearGradient id="stage" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0" stopColor="#f4dc9e" />
                  <stop offset="1" stopColor="#9c7a3c" />
                </linearGradient>
                <radialGradient id="glow" cx="0.5" cy="0" r="1">
                  <stop offset="0" stopColor="rgba(244,220,158,0.28)" />
                  <stop offset="1" stopColor="rgba(244,220,158,0)" />
                </radialGradient>
              </defs>

              <ellipse cx="300" cy="10" rx="300" ry="260" fill="url(#glow)" />
              <path d="M 200 22 Q 300 6 400 22 L 400 46 Q 300 32 200 46 Z" fill="url(#stage)" />
              <text x="300" y="70" textAnchor="middle" fill="#d8b36a" fontSize="10" letterSpacing="5">
                STAGE
              </text>

              <g transform="translate(0,20)">
                {ZONES.map((z, i) => (
                  <g key={i} className={`zone ${focus === z.tier ? "on" : ""}`} style={{ color: colorOf(z.tier) }}>
                    <path d={z.d} fill={colorOf(z.tier)} fillOpacity="0.1" />
                    <path d={z.d} fill={`url(#dots-${z.tier})`} />
                    <path d={z.d} fill="none" stroke={colorOf(z.tier)} strokeOpacity="0.6" strokeWidth="1" />
                  </g>
                ))}
                {ZONES.filter((z) => z.label).map((z) => {
                  const [txt, r] = z.label!;
                  const [x, y] = pt(r, 90 + SPAN + 3).split(" ").map(Number);
                  return (
                    <text key={txt} x={x - 4} y={y} textAnchor="end" fill="rgba(242,235,223,0.55)" fontSize="10" letterSpacing="2">
                      {txt}
                    </text>
                  );
                })}
              </g>
            </svg>
            <div className="caption">
              <span>Kamarajar Arangam</span>
              <span>Not to scale</span>
            </div>
          </div>

          <div>
            <ul className="tiers" onMouseLeave={() => setFocus(null)}>
              {TIERS.map((t) => (
                <li
                  key={t.id}
                  className={`tier ${focus === t.id ? "on" : ""}`}
                  onMouseEnter={() => setFocus(t.id)}
                  data-reveal
                >
                  <a href={`/book?category=${t.id}`} onFocus={() => setFocus(t.id)} onBlur={() => setFocus(null)}>
                    <span className="dot" style={{ color: t.color }} />
                    <span>
                      <div className="t-name">{t.name}</div>
                      <div className="t-meta">
                        {t.rows} · {t.detail}
                      </div>
                    </span>
                    <span className="t-price">
                      <div className="p">{inr(t.price)}</div>
                      <div className="g">+ GST</div>
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <div className="tickets-foot" data-reveal>
              <p>
                Prices are per seat. 18% GST is added at checkout. Up to {EVENT.maxSeatsPerBooking} seats per
                booking.
              </p>
              <a href="/book" className="btn btn-gold">
                Select seats <span className="arrow">→</span>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

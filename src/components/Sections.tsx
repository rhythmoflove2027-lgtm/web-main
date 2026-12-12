import Image from "next/image";
import { EVENT, telHref } from "@/lib/event";
import SectionHead from "./SectionHead";

export function Marquee() {
  const row = (
    <div className="item">
      <span>Live in Chennai</span>
      <span className="star">✦</span>
      <span className="outline">{EVENT.dateShort}</span>
      <span className="star">✦</span>
      <span className="italic-serif">{EVENT.venue}</span>
      <span className="star">✦</span>
      <span className="outline">Valentine&rsquo;s Week</span>
      <span className="star">✦</span>
    </div>
  );
  return (
    <div className="marquee" aria-hidden>
      <div className="track">
        {row}
        {row}
      </div>
    </div>
  );
}

export function Statement() {
  const text = "This Valentine’s Week, celebrate your love through music.";
  const accent = new Set(["love", "music."]);
  return (
    <section className="section statement" id="about">
      <div className="eyebrow" data-reveal>
        An evening of love songs, live
      </div>
      <p className="big display">
        {text.split(" ").map((w, i) => (
          <span key={i} className="w">
            {accent.has(w) ? <em>{w}</em> : w}
            {" "}
          </span>
        ))}
      </p>
      <p className="sub" data-reveal>
        Bring the one you love to {EVENT.venue} for a grand live musical concert — six voices, one stage and an
        evening of the songs that say what words alone cannot.
      </p>
    </section>
  );
}

export function Venue() {
  const mapSrc = `https://www.google.com/maps?q=${encodeURIComponent(EVENT.mapsQuery)}&output=embed`;
  const dirHref = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(EVENT.mapsQuery)}`;
  return (
    <section className="section venue" id="venue">
      <div className="container">
        <SectionHead
          eyebrow="The Venue"
          title="Kamarajar"
          accent="Arangam."
          sub="One of Chennai’s landmark auditoriums, on Anna Salai in the heart of the city."
        />

        <div className="venue-grid">
          <div>
            <div className="facts-list" data-reveal>
              <div>
                <div className="k">Date</div>
                <div className="v">13 February 2027</div>
                <div className="s">Saturday</div>
              </div>
              <div>
                <div className="k">Time</div>
                <div className="v">6:00 PM</div>
                <div className="s">Onwards</div>
              </div>
              <div>
                <div className="k">Seating</div>
                <div className="v">{EVENT.totalSeats.toLocaleString("en-IN")} seats</div>
                <div className="s">Five categories</div>
              </div>
              <div>
                <div className="k">Address</div>
                <div className="v">Teynampet</div>
                <div className="s">{EVENT.address}</div>
              </div>
            </div>
            <div style={{ marginTop: 40, display: "flex", gap: 14, flexWrap: "wrap" }} data-reveal>
              <a href={dirHref} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
                Get directions <span className="arrow">↗</span>
              </a>
            </div>
          </div>
          <div className="map" data-reveal>
            <iframe src={mapSrc} title="Map to Kamarajar Arangam" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          </div>
        </div>
      </div>
    </section>
  );
}

const FAQS: [string, string][] = [
  [
    "How will I receive my ticket?",
    "As soon as your payment is confirmed, your e-ticket with a unique QR code is sent to your email. Show the QR code on your phone at the entrance — no printout needed.",
  ],
  [
    "Can I choose my own seat?",
    "Yes. Our live seat map shows every seat in the hall. Pick exactly where you want to sit; your seats are held for 10 minutes while you complete payment.",
  ],
  [
    "How many tickets can I book at once?",
    `Up to ${EVENT.maxSeatsPerBooking} seats in a single booking.`,
  ],
  [
    "Are the prices inclusive of GST?",
    "Ticket prices are shown before tax. 18% GST is added at checkout and shown clearly before you pay.",
  ],
  ["Is there an age restriction?", "No. The concert is open to all ages. Every guest needs a ticket of their own."],
  [
    "Who do I contact for help?",
    `Call us on ${EVENT.phones.join(" or ")} and we will be happy to help with your booking.`,
  ],
];

export function Faq() {
  return (
    <section className="section" id="faq">
      <div className="container">
        <SectionHead eyebrow="Good to know" title="Questions," accent="answered." />
        <div className="faq faq-center" data-reveal>
          {FAQS.map(([q, a]) => (
            <details key={q}>
              <summary>
                {q}
                <span className="plus" aria-hidden />
              </summary>
              <div className="answer">{a}</div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function Finale() {
  return (
    <section className="section finale">
      <div className="eyebrow" data-reveal>
        {EVENT.dateLabel} · {EVENT.venue}
      </div>
      <h2 className="display" data-reveal>
        Be there when
        <br />
        <em className="gold-text">love finds its rhythm.</em>
      </h2>
      <div className="ctas" data-reveal>
        <a href="/book" className="btn btn-gold">
          Reserve your seat <span className="arrow">→</span>
        </a>
      </div>
    </section>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="top">
        <div>
          <div className="eyebrow">Jointly presented by</div>
          <div className="orgs">
            <Image src="/images/logo-sj-studioz.webp" alt="SJ Studioz" width={700} height={515} style={{ width: "auto" }} />
            <span className="x" />
            <Image src="/images/logo-beyond-box.webp" alt="Beyond Box" width={392} height={343} style={{ width: "auto" }} />
          </div>
        </div>
        <div>
          <h4 className="eyebrow">Help &amp; bookings</h4>
          <ul>
            {EVENT.phones.map((p) => (
              <li key={p}>
                <a href={telHref(p)} className="link-line">
                  {p}
                </a>
              </li>
            ))}
            <li>{EVENT.venue}, {EVENT.city}</li>
          </ul>
        </div>
        <div>
          <h4 className="eyebrow">Information</h4>
          <ul>
            <li><a href="/about" className="link-line">About Us</a></li>
            <li><a href="/pricing" className="link-line">Ticket Prices</a></li>
            <li><a href="/terms" className="link-line">Terms &amp; Conditions</a></li>
            <li><a href="/privacy" className="link-line">Privacy Policy</a></li>
            <li><a href="/refunds" className="link-line">Cancellation &amp; Refunds</a></li>
            <li><a href="/delivery" className="link-line">Ticket Delivery</a></li>
            <li><a href="/contact" className="link-line">Contact Us</a></li>
            <li><a href="#faq" className="link-line">FAQ</a></li>
          </ul>
        </div>
      </div>
      <div className="bottom">
        <span>© 2027 The Rhythm of Love. All rights reserved.</span>
        <span>therhythmoflove.in</span>
      </div>
    </footer>
  );
}

import Link from "next/link";
import type { ReactNode } from "react";
import { EVENT } from "@/lib/event";

export type LegalSection = { id: string; title: string; body: ReactNode };

export const LEGAL_LINKS = [
  { href: "/about", label: "About Us" },
  { href: "/pricing", label: "Ticket Prices" },
  { href: "/terms", label: "Terms & Conditions" },
  { href: "/refunds", label: "Cancellation & Refunds" },
  { href: "/delivery", label: "Ticket Delivery" },
  { href: "/privacy", label: "Privacy Policy" },
  { href: "/contact", label: "Contact Us" },
];

export const LEGAL_UPDATED = "11 December 2026";

const tel = (p: string) => `tel:${p.replace(/[^+\d]/g, "")}`;

export default function LegalPage({
  path,
  title,
  intro,
  highlights,
  sections,
}: {
  path: string;
  title: string;
  intro: ReactNode;
  highlights?: string[];
  sections: LegalSection[];
}) {
  return (
    <main className="legal">
      <Link href="/" className="legal-back">← Back to {EVENT.name}</Link>

      <nav className="legal-tabs" aria-label="Policies">
        {LEGAL_LINKS.map((l) => (
          <Link key={l.href} href={l.href} className={l.href === path ? "on" : undefined} aria-current={l.href === path ? "page" : undefined}>
            {l.label}
          </Link>
        ))}
      </nav>

      <h1>{title}</h1>
      <p className="legal-date">Last updated: {LEGAL_UPDATED}</p>
      <div className="legal-intro">{intro}</div>

      {highlights && highlights.length > 0 && (
        <aside className="legal-short">
          <h2>In short</h2>
          <ul>
            {highlights.map((h) => (
              <li key={h}>{h}</li>
            ))}
          </ul>
        </aside>
      )}

      {sections.length > 2 && (
        <nav className="legal-toc" aria-label="On this page">
          <span>On this page</span>
          <ol>
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`}>{s.title}</a>
              </li>
            ))}
          </ol>
        </nav>
      )}

      <div className="legal-body">
        {sections.map((s, i) => (
          <section key={s.id} id={s.id}>
            <h2>
              <span className="legal-num">{i + 1}.</span> {s.title}
            </h2>
            {s.body}
          </section>
        ))}
      </div>

      <div className="legal-contact">
        <strong>Need help?</strong>
        <p>
          Call or WhatsApp{" "}
          {EVENT.phones.map((p, i) => (
            <span key={p}>
              {i > 0 && " or "}
              <a href={tel(p)}>{p}</a>
            </span>
          ))}
          . Please keep your ticket code and booking email handy.
        </p>
        <p className="legal-org">{EVENT.name} is organised and presented by {EVENT.presenters}.</p>
      </div>
    </main>
  );
}

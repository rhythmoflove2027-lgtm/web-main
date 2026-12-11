"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import QRCode from "qrcode";
import { EVENT, TIERS } from "@/lib/event";
import { SEAT_BY_ID } from "@/lib/seating";
import { api } from "@/lib/booking-api";

type Ticket = { name: string; seat_ids: string[]; subtotal: number; gst: number; total: number; ticket_code: string; paid_at: string };
const money = (n: number) => "₹" + Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export default function TicketView({ code }: { code: string }) {
  const [t, setT] = useState<Ticket | null>(null);
  const [qr, setQr] = useState("");
  const [err, setErr] = useState("");

  useEffect(() => {
    fetch(api(`/ticket/${encodeURIComponent(code)}`), { cache: "no-store" })
      .then(async (r) => {
        const d = await r.json();
        if (!r.ok) throw new Error(d.error || "Ticket not found.");
        setT(d);
        setQr(await QRCode.toDataURL(`${location.origin}/ticket/${d.ticket_code}`, { width: 520, margin: 1, color: { dark: "#1a0826", light: "#ffffff" } }));
      })
      .catch((e) => setErr(e.message));
  }, [code]);

  if (err)
    return (
      <main className="tk-page">
        <div className="tk-card tk-msg">
          <h1>Ticket not found</h1>
          <p>Check the link in your email, or call us on {EVENT.phones.join(" · ")}.</p>
          <Link href="/" className="btn btn-ghost">Back to home</Link>
        </div>
      </main>
    );

  if (!t)
    return (
      <main className="tk-page">
        <div className="tk-card tk-msg"><p>Loading your ticket…</p></div>
      </main>
    );

  const groups = TIERS.map((tier) => ({ tier, seats: t.seat_ids.filter((id) => SEAT_BY_ID.get(id)?.tier === tier.id) })).filter((g) => g.seats.length);

  return (
    <main className="tk-page">
      <div className="tk-ok">✓ Booking confirmed · a copy has been emailed to you</div>
      <article className="tk-card">
        <header className="tk-top">
          <Image src="/images/logo-rhythm-of-love.webp" alt={EVENT.name} width={1600} height={710} className="tk-logo" priority />
          <div className="tk-when">
            <b>{EVENT.dateLabel}</b>
            <span>6:00 PM onwards</span>
            <span>{EVENT.venue}, {EVENT.address}</span>
          </div>
        </header>
        <div className="tk-tear" aria-hidden />
        <div className="tk-main">
          <div className="tk-qr">
            {/* eslint-disable-next-line @next/next/no-img-element -- generated data URL */}
            {qr && <img src={qr} alt={`QR code for ticket ${t.ticket_code}`} width={220} height={220} />}
            <code>{t.ticket_code}</code>
          </div>
          <div className="tk-info">
            <div><small>Name</small><b>{t.name}</b></div>
            {groups.map((g) => (
              <div key={g.tier.id} style={{ "--c": g.tier.color } as React.CSSProperties}>
                <small><i /> {g.tier.name} · {g.seats.length} seat{g.seats.length > 1 ? "s" : ""}</small>
                <b>{g.seats.map((id) => id.replace("-", "")).join(", ")}</b>
              </div>
            ))}
            <div><small>Amount paid</small><b>{money(t.total)}</b><span>incl. {money(t.gst)} GST</span></div>
          </div>
        </div>
        <footer className="tk-foot">Show this QR code at the entrance · one entry per seat · Help: {EVENT.phones.join(" · ")}</footer>
      </article>
      <div className="tk-actions">
        <button type="button" className="btn btn-gold" onClick={() => window.print()}>Download / Print</button>
        <Link href="/" className="btn btn-ghost">Back to home</Link>
      </div>
    </main>
  );
}

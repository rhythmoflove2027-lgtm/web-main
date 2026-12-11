"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { EVENT, TIERS, inr } from "@/lib/event";
import { SEAT_BY_ID } from "@/lib/seating";
import { api } from "@/lib/booking-api";

const money = (n: number) =>
  "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const TIER = new Map(TIERS.map((t) => [t.id, t]));

type RazorpayResponse = { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string };
type RazorpayCtor = new (opts: Record<string, unknown>) => { open: () => void; on: (e: string, cb: (r: unknown) => void) => void };
declare global {
  interface Window {
    Razorpay?: RazorpayCtor;
  }
}

function loadRazorpay() {
  return new Promise<RazorpayCtor>((resolve, reject) => {
    if (window.Razorpay) return resolve(window.Razorpay);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => (window.Razorpay ? resolve(window.Razorpay) : reject(new Error("Razorpay failed to load")));
    s.onerror = () => reject(new Error("Could not load the payment window. Check your internet connection."));
    document.body.appendChild(s);
  });
}

export default function Checkout({
  seats,
  holdId,
  heldUntil,
  onClose,
  onExpired,
}: {
  seats: string[];
  holdId: string;
  heldUntil: string;
  onClose: () => void;
  onExpired: () => void;
}) {
  const router = useRouter();
  const [left, setLeft] = useState(() => Math.max(0, Date.parse(heldUntil) - Date.now()));
  const [busy, setBusy] = useState<"" | "order" | "pay" | "verify">("");
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", gender: "", age: "" });
  const [agree, setAgree] = useState(false);
  const expiredRef = useRef(false);

  useEffect(() => {
    const t = setInterval(() => {
      const ms = Math.max(0, Date.parse(heldUntil) - Date.now());
      setLeft(ms);
      if (ms === 0 && !expiredRef.current && !busy) {
        expiredRef.current = true;
        onExpired();
      }
    }, 1000);
    return () => clearInterval(t);
  }, [heldUntil, onExpired, busy]);

  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const chosen = seats.map((id) => SEAT_BY_ID.get(id)!).filter(Boolean);
  const subtotal = chosen.reduce((n, s) => n + TIER.get(s.tier)!.price, 0);
  const gst = Math.round(subtotal * EVENT.gstRate * 100) / 100;
  const total = subtotal + gst;
  const mm = Math.floor(left / 60000);
  const ss = Math.floor((left % 60000) / 1000);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  const pay = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!agree) return setError("Please accept the terms to continue.");
    setBusy("order");
    try {
      const res = await fetch(api("/order"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ holdId, buyer: form }),
      });
      const o = await res.json();
      if (!res.ok) throw new Error(o.error || "Something went wrong.");
      const Razorpay = await loadRazorpay();
      setBusy("pay");
      const rz = new Razorpay({
        key: o.keyId,
        order_id: o.razorpayOrderId,
        amount: o.amount,
        currency: "INR",
        name: EVENT.name,
        description: `${chosen.length} ticket${chosen.length > 1 ? "s" : ""} · ${EVENT.dateLabel}`,
        image: `${location.origin}/icon.png`,
        prefill: o.prefill,
        notes: { order_id: o.orderId },
        theme: { color: "#7a1f8f" },
        modal: { ondismiss: () => setBusy("") },
        handler: async (r: RazorpayResponse) => {
          setBusy("verify");
          const v = await fetch(api("/verify"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(r),
          });
          const d = await v.json();
          if (v.ok && d.code) {
            router.push(`/ticket/${d.code}`);
          } else {
            setBusy("");
            setError(d.error || "Payment received but we could not confirm it yet. Please call us — you will not be charged twice.");
          }
        },
      });
      rz.on("payment.failed", () => {
        setBusy("");
        setError("Payment failed or was cancelled. You can try again while your seats are held.");
      });
      rz.open();
    } catch (err) {
      setBusy("");
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  };

  return (
    <div className="co" role="dialog" aria-modal="true" aria-label="Checkout">
      <div className="co-card">
        <header className="co-head">
          <button type="button" className="co-back" onClick={onClose} disabled={!!busy} aria-label="Back to seats">
            ←
          </button>
          <div>
            <div className="eyebrow">Checkout</div>
            <h2>Your details</h2>
          </div>
          <div className={`co-timer${left < 120000 ? " low" : ""}`} aria-live="polite">
            <small>Seats held for</small>
            <b>
              {String(mm).padStart(2, "0")}:{String(ss).padStart(2, "0")}
            </b>
          </div>
        </header>

        <div className="co-body">
          <form className="co-form" onSubmit={pay}>
            <label>
              <span>Full name</span>
              <input required value={form.name} onChange={set("name")} autoComplete="name" placeholder="As you'd like it on the ticket" />
            </label>
            <label>
              <span>Email</span>
              <input required type="email" value={form.email} onChange={set("email")} autoComplete="email" placeholder="Your ticket will be sent here" />
            </label>
            <label>
              <span>Mobile number</span>
              <input required type="tel" inputMode="numeric" value={form.phone} onChange={set("phone")} autoComplete="tel" placeholder="10-digit mobile" />
            </label>
            <div className="co-two">
              <label>
                <span>Gender</span>
                <select value={form.gender} onChange={set("gender")}>
                  <option value="">Prefer not to say</option>
                  <option>Female</option>
                  <option>Male</option>
                  <option>Other</option>
                </select>
              </label>
              <label>
                <span>Age</span>
                <input type="number" min={1} max={110} value={form.age} onChange={set("age")} placeholder="Optional" />
              </label>
            </div>
            <label className="co-check">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} />
              <span>
                I agree to the <a href="/terms" target="_blank">terms</a> and <a href="/refunds" target="_blank">refund policy</a>. Tickets are
                non-transferable and valid for one person per seat.
              </span>
            </label>
            {error && <p className="co-error" role="alert">{error}</p>}
            <button type="submit" className="co-pay" disabled={!!busy || left === 0}>
              {busy === "order" ? "Preparing payment…" : busy === "pay" ? "Complete payment in the window…" : busy === "verify" ? "Confirming your booking…" : `Pay ${money(total)}`}
            </button>
            <p className="co-secure">
              <svg viewBox="0 0 24 24" aria-hidden><path d="M6 10V8a6 6 0 1 1 12 0v2m-13 0h14v11H5z" /></svg>
              Secure payment by Razorpay · UPI, cards, net banking, wallets
            </p>
          </form>

          <aside className="co-sum">
            <div className="co-event">
              <b>{EVENT.name}</b>
              <span>{EVENT.dateLabel} · 6:00 PM</span>
              <span>{EVENT.venue}, {EVENT.city}</span>
            </div>
            <ul>
              {TIERS.map((t) => {
                const list = chosen.filter((s) => s.tier === t.id);
                if (!list.length) return null;
                return (
                  <li key={t.id} style={{ "--c": t.color } as React.CSSProperties}>
                    <div>
                      <i />
                      {t.name} × {list.length}
                      <span>{inr(t.price * list.length)}</span>
                    </div>
                    <small>{list.map((s) => `${s.row}${s.num}`).join(", ")}</small>
                  </li>
                );
              })}
            </ul>
            <dl>
              <div><dt>Ticket price</dt><dd>{inr(subtotal)}</dd></div>
              <div><dt>GST (18%)</dt><dd>{money(gst)}</dd></div>
              <div className="grand"><dt>Amount payable</dt><dd>{money(total)}</dd></div>
            </dl>
          </aside>
        </div>
      </div>
    </div>
  );
}

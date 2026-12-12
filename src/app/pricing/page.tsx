import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { EVENT, TIERS } from "@/lib/event";

export const metadata = { title: "Ticket Prices — The Rhythm of Love" };

const inr = (n: number) => `₹${n.toLocaleString("en-IN", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}`;
const r2 = (n: number) => Math.round(n * 100) / 100;

export default function Pricing() {
  const ex = TIERS.find((t) => t.id === "gold") ?? TIERS[0];
  const exSub = ex.price * 2;
  const exGst = r2(exSub * EVENT.gstRate);
  return (
    <LegalPage
      path="/pricing"
      title="Ticket Prices"
      intro={
        <p>
          Prices for {EVENT.name}, {EVENT.dateLabel}, at {EVENT.venue}. All prices are per seat, in Indian Rupees.
        </p>
      }
      highlights={[
        `Five seat categories, from ${inr(Math.min(...TIERS.map((t) => t.price)))} to ${inr(Math.max(...TIERS.map((t) => t.price)))} per seat.`,
        "18% GST is added at checkout and shown before you pay.",
        "No booking or convenience fee.",
        `Up to ${EVENT.maxSeatsPerBooking} seats per booking.`,
      ]}
      sections={[
        {
          id: "prices",
          title: "Price list",
          body: (
            <table className="legal-table">
              <thead>
                <tr>
                  <th>Category</th>
                  <th>Seats</th>
                  <th>Ticket price</th>
                  <th>Total incl. 18% GST</th>
                </tr>
              </thead>
              <tbody>
                {TIERS.map((t) => (
                  <tr key={t.id}>
                    <td>
                      <span className="legal-dot" style={{ background: t.color }} /> {t.name}
                    </td>
                    <td>{t.rows}, {t.detail.toLowerCase()}</td>
                    <td>{inr(t.price)}</td>
                    <td>{inr(r2(t.price * (1 + EVENT.gstRate)))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ),
        },
        {
          id: "example",
          title: "Example",
          body: (
            <dl className="legal-facts">
              <dt>2 × {ex.name} seats</dt>
              <dd>{inr(exSub)}</dd>
              <dt>GST (18%)</dt>
              <dd>{inr(exGst)}</dd>
              <dt>You pay</dt>
              <dd><strong>{inr(r2(exSub + exGst))}</strong></dd>
            </dl>
          ),
        },
        {
          id: "notes",
          title: "Good to know",
          body: (
            <ul>
              <li>Every guest, including children, needs their own ticket.</li>
              <li>The exact amount, including GST, is shown on the payment screen before you pay.</li>
              <li>Payment can be made by UPI, debit or credit card, net banking or wallet.</li>
              <li>Your payment confirmation and e-ticket show the amount paid and the GST included.</li>
              <li>See the <Link href="/terms">Terms &amp; Conditions</Link> and <Link href="/refunds">Cancellation &amp; Refund Policy</Link> before booking.</li>
            </ul>
          ),
        },
      ]}
    />
  );
}

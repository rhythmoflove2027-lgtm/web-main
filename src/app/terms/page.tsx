import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { EVENT, TIERS } from "@/lib/event";

export const metadata = { title: "Terms & Conditions — The Rhythm of Love" };

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

export default function Terms() {
  return (
    <LegalPage
      path="/terms"
      title="Terms & Conditions"
      intro={
        <p>
          These terms apply to every ticket bought on <strong>therhythmoflove.in</strong> for <strong>{EVENT.name}</strong>. By booking a
          ticket you agree to them, so please read them before you pay.
        </p>
      }
      highlights={[
        "One ticket admits one person to one numbered seat. Children need their own ticket.",
        `You can book up to ${EVENT.maxSeatsPerBooking} seats per order. Seats are held for 10 minutes while you pay.`,
        "18% GST is added to the ticket price and shown before you pay.",
        "Your e-ticket with a QR code is emailed after payment. Each QR code works once only.",
        "Tickets are not refundable except if the event is cancelled or rescheduled.",
        "Tickets may not be resold.",
      ]}
      sections={[
        {
          id: "organiser",
          title: "About the event and organiser",
          body: (
            <>
              <dl className="legal-facts">
                <dt>Event</dt>
                <dd>{EVENT.name}: {EVENT.tagline}</dd>
                <dt>Date &amp; time</dt>
                <dd>{EVENT.dateLabel}, {EVENT.timeLabel}</dd>
                <dt>Venue</dt>
                <dd>{EVENT.venue}, {EVENT.address}</dd>
                <dt>Organiser</dt>
                <dd>{EVENT.presenters} (“the organisers”, “we”, “us”)</dd>
              </dl>
              <p>This website is run by the organisers to sell tickets for this event only. We do not sell tickets for any other event.</p>
            </>
          ),
        },
        {
          id: "prices",
          title: "Ticket categories and prices",
          body: (
            <>
              <table className="legal-table">
                <thead>
                  <tr>
                    <th>Category</th>
                    <th>Seats</th>
                    <th>Price</th>
                    <th>With 18% GST</th>
                  </tr>
                </thead>
                <tbody>
                  {TIERS.map((t) => (
                    <tr key={t.id}>
                      <td>{t.name}</td>
                      <td>{t.rows}, {t.detail.toLowerCase()}</td>
                      <td>{inr(t.price)}</td>
                      <td>{inr(Math.round(t.price * (1 + EVENT.gstRate) * 100) / 100)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <ul>
                <li>All prices are in Indian Rupees (INR) and are per seat.</li>
                <li>18% GST is added on top of the ticket price. The full amount, including GST, is shown before you pay.</li>
                <li>No extra booking or convenience fee is charged by us.</li>
                <li>Prices may change before booking, but the price shown when you pay is the price you pay.</li>
              </ul>
            </>
          ),
        },
        {
          id: "booking",
          title: "How booking works",
          body: (
            <ol>
              <li>Choose your seats on the seat map. You can pick up to {EVENT.maxSeatsPerBooking} seats in one order.</li>
              <li>When you click <em>Proceed to pay</em>, your seats are held for you for <strong>10 minutes</strong>. No one else can book them in that time.</li>
              <li>Enter your name, email and mobile number, and pay through Razorpay.</li>
              <li>Once payment succeeds, your booking is confirmed and your e-ticket is shown on screen and emailed to you.</li>
              <li>If you do not pay within 10 minutes, or the payment fails, the seats are released and no money is taken.</li>
            </ol>
          ),
        },
        {
          id: "tickets",
          title: "Your ticket",
          body: (
            <ul>
              <li>Each ticket admits <strong>one person</strong> to the seat printed on it. Every guest, including children of any age, needs their own ticket.</li>
              <li>Your e-ticket has a unique <strong>QR code</strong>. It is scanned at the gate and can be used <strong>only once</strong>.</li>
              <li>Keep your QR code private. If it is copied, the first person to show it is admitted, and we cannot admit a second person on the same ticket.</li>
              <li>Please make sure your email and mobile number are correct. We are not responsible if a ticket cannot be delivered because the details given were wrong.</li>
              <li>Seats are numbered. Please sit in the seat shown on your ticket. Staff may ask you to move to your correct seat.</li>
            </ul>
          ),
        },
        {
          id: "resale",
          title: "No resale or transfer for profit",
          body: (
            <p>
              Tickets are for personal use only. They must not be resold, auctioned or used in promotions or contests without our written
              permission. Tickets bought from anyone other than this website or the organisers may be cancelled and refused at the gate
              without a refund.
            </p>
          ),
        },
        {
          id: "venue",
          title: "At the venue",
          body: (
            <ul>
              <li>Doors open before the show. Please arrive early. Late arrivals may be asked to wait for a suitable break before being seated.</li>
              <li>Carry a valid photo ID along with your e-ticket. You may be asked to show it.</li>
              <li>Everyone entering may go through a security check. Items that are unsafe or not allowed by the venue must be left outside.</li>
              <li>Outside food and drinks, smoking, alcohol and illegal substances are not allowed inside the hall.</li>
              <li>Professional cameras, video recording and live streaming of the performance are not allowed without written permission.</li>
              <li>The organisers or venue may refuse entry to, or remove, anyone who is behaving unsafely or disrupting others. No refund is given in that case.</li>
              <li>Please take care of your belongings. The organisers and venue are not responsible for lost or stolen items.</li>
              <li>By attending, you agree that you may appear in photos or video filmed at the event for publicity.</li>
            </ul>
          ),
        },
        {
          id: "changes",
          title: "Changes to the event",
          body: (
            <ul>
              <li>Artists, the running order, timings and the programme may change for reasons beyond our control. Such changes do not entitle you to a refund unless the event is cancelled or rescheduled.</li>
              <li>If the event is <strong>cancelled</strong> or <strong>moved to another date</strong>, the <Link href="/refunds">Cancellation &amp; Refund Policy</Link> applies.</li>
              <li>We will tell you about any major change by email or SMS using the details you gave when booking.</li>
            </ul>
          ),
        },
        {
          id: "payments",
          title: "Payments",
          body: (
            <ul>
              <li>Payments are processed securely by <strong>Razorpay</strong> using UPI, cards, net banking or wallets.</li>
              <li>We never see or store your card, UPI PIN or bank login details.</li>
              <li>If money is debited but your booking is not confirmed, it will be refunded in full. See the <Link href="/refunds">refund policy</Link>.</li>
            </ul>
          ),
        },
        {
          id: "liability",
          title: "Limitation of liability",
          body: (
            <p>
              To the extent allowed by law, the organisers’ total liability to you for anything related to your booking is limited to the
              amount you paid for your tickets. We are not liable for travel, hotel or other costs you incur.
            </p>
          ),
        },
        {
          id: "force-majeure",
          title: "Events beyond our control",
          body: (
            <p>
              We are not responsible for delay or failure to hold the event because of causes beyond our reasonable control, such as
              natural disasters, extreme weather, government orders, epidemics, strikes, civil unrest or loss of the venue. If the event
              is cancelled for such a reason, the refund policy applies.
            </p>
          ),
        },
        {
          id: "law",
          title: "Governing law",
          body: (
            <p>
              These terms are governed by the laws of India. Any dispute will be subject to the courts of Chennai, Tamil Nadu. We may
              update these terms; the version shown on this page when you book applies to your booking.
            </p>
          ),
        },
      ]}
    />
  );
}

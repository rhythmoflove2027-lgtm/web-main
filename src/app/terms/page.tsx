import LegalPage from "@/components/LegalPage";
import { EVENT } from "@/lib/event";

export const metadata = { title: "Terms & Conditions — The Rhythm of Love" };

export default function Terms() {
  return (
    <LegalPage title="Terms & Conditions" updated="11 December 2026">
      <p>These terms apply to tickets bought on therhythmoflove.in for {EVENT.name}, {EVENT.dateLabel}, 6:00 PM, at {EVENT.venue}, {EVENT.address}, presented by {EVENT.presenters} (“the organisers”).</p>
      <h2>Tickets</h2>
      <ul>
        <li>Each ticket admits one person to the seat shown on it. Every guest, including children, needs a ticket.</li>
        <li>Up to {EVENT.maxSeatsPerBooking} seats can be booked in one order. Seats are held for 10 minutes while you pay; if payment is not completed in time the seats are released.</li>
        <li>Prices are shown before tax. 18% GST is added at checkout and shown before you pay.</li>
        <li>Your e-ticket with a QR code is emailed after payment. Each QR code can be used for entry only once. Do not share it; the first person to present it is admitted.</li>
        <li>Tickets may not be resold. Tickets bought from anyone other than this website may be refused at the gate.</li>
      </ul>
      <h2>At the venue</h2>
      <ul>
        <li>Please arrive early; entry may be refused after the performance has begun until a suitable break.</li>
        <li>The organisers and venue may carry out security checks and may refuse entry or remove anyone behaving in an unsafe or disruptive way, without a refund.</li>
        <li>Professional cameras and recording equipment are not allowed unless the organisers agree in writing.</li>
        <li>The line-up and running order may change for reasons beyond the organisers’ control.</li>
      </ul>
      <h2>Payments</h2>
      <p>Payments are processed securely by Razorpay. We never see or store your card or bank details. Refunds are covered in our <a href="/refunds">Cancellation &amp; Refund Policy</a>.</p>
      <h2>Liability</h2>
      <p>To the extent allowed by law, the organisers’ liability is limited to the amount paid for your tickets.</p>
    </LegalPage>
  );
}

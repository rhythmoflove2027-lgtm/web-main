import LegalPage from "@/components/LegalPage";
import { EVENT } from "@/lib/event";

export const metadata = { title: "Cancellation & Refund Policy — The Rhythm of Love" };

export default function Refunds() {
  return (
    <LegalPage title="Cancellation & Refund Policy" updated="11 December 2026">
      <h2>Cancellations by you</h2>
      <p>Tickets cannot be cancelled, exchanged or refunded once booked, except as described below.</p>
      <h2>If the event is cancelled or rescheduled</h2>
      <ul>
        <li>If {EVENT.name} is cancelled, you will receive a full refund of the amount paid, including GST, to your original payment method.</li>
        <li>If the event is moved to a new date, your tickets stay valid for the new date. If you cannot attend the new date, you can ask for a full refund within 7 days of the announcement.</li>
      </ul>
      <h2>Payment problems</h2>
      <ul>
        <li>If money was taken but no ticket was issued, or you were charged twice, the extra amount is refunded in full.</li>
        <li>If a seat you paid for could not be confirmed, you will be refunded in full or offered seats of equal or higher value.</li>
      </ul>
      <h2>How refunds are paid</h2>
      <p>Approved refunds are processed within 5–7 working days to the original payment method through Razorpay. Your bank may take a few more days to show the credit.</p>
      <p>To ask about a refund, call {EVENT.phones.join(" or ")} with your ticket code and the email used for booking.</p>
    </LegalPage>
  );
}

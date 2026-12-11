import LegalPage from "@/components/LegalPage";
import { EVENT } from "@/lib/event";

export const metadata = { title: "Cancellation & Refund Policy — The Rhythm of Love" };

export default function Refunds() {
  return (
    <LegalPage
      path="/refunds"
      title="Cancellation & Refund Policy"
      intro={<p>This policy explains when you can get your money back for tickets to {EVENT.name}, and how refunds are paid.</p>}
      highlights={[
        "Tickets cannot be cancelled by the buyer once booked.",
        "Event cancelled: full refund, including GST, automatically.",
        "Event rescheduled: tickets stay valid, or ask for a full refund within 7 days.",
        "Charged but no ticket, or charged twice: full refund of the extra amount.",
        "Refunds reach your original payment method in 5–7 working days.",
      ]}
      sections={[
        {
          id: "by-you",
          title: "Cancellation by you",
          body: (
            <>
              <p>
                Once a booking is confirmed, tickets <strong>cannot be cancelled, exchanged for other seats or dates, or refunded</strong> at
                the buyer’s request. This is because each seat is taken off sale for everyone else as soon as you book it.
              </p>
              <p>Please check your seats, the date and your details carefully before paying.</p>
            </>
          ),
        },
        {
          id: "cancelled",
          title: "If the event is cancelled",
          body: (
            <ul>
              <li>You will receive a <strong>full refund</strong> of the total amount paid, including GST.</li>
              <li>You do not need to apply. The refund is started automatically to the payment method you used.</li>
              <li>We will email you when the refund has been started.</li>
            </ul>
          ),
        },
        {
          id: "rescheduled",
          title: "If the event is rescheduled or the venue changes",
          body: (
            <ul>
              <li>Your tickets stay valid for the new date or venue. You do not need to do anything.</li>
              <li>If you cannot attend, you can ask for a <strong>full refund within 7 days</strong> of the change being announced. After that, tickets are treated as valid for the new date.</li>
            </ul>
          ),
        },
        {
          id: "payment-issues",
          title: "Failed or duplicate payments",
          body: (
            <ul>
              <li>If money was debited but your booking was not confirmed, the amount is refunded in full, usually automatically.</li>
              <li>If you were charged more than once for the same booking, the extra charge is refunded in full.</li>
              <li>If a seat you paid for could not be confirmed because someone else booked it at the same moment, you will be refunded in full, or offered other seats of equal or higher value if you prefer.</li>
            </ul>
          ),
        },
        {
          id: "not-refundable",
          title: "When refunds are not given",
          body: (
            <ul>
              <li>You cannot attend, arrive late, or change your mind.</li>
              <li>Changes to the artists, programme or running order where the event still goes ahead.</li>
              <li>You are refused entry or removed for breaking the <a href="/terms">Terms &amp; Conditions</a> or venue rules.</li>
              <li>The ticket was bought from someone other than this website or the organisers.</li>
            </ul>
          ),
        },
        {
          id: "how",
          title: "How and when refunds are paid",
          body: (
            <ul>
              <li>Approved refunds are processed through Razorpay to the <strong>original payment method</strong> (UPI, card, net banking or wallet). We cannot refund in cash or to a different account.</li>
              <li>Refunds are started within <strong>5–7 working days</strong> of approval. Your bank may take a few more working days to show the credit.</li>
              <li>Once a refund is made, the ticket and its QR code are cancelled and can no longer be used.</li>
            </ul>
          ),
        },
        {
          id: "request",
          title: "How to ask for a refund",
          body: (
            <p>
              Call or WhatsApp {EVENT.phones.join(" or ")} with your <strong>ticket code</strong>, the <strong>email address</strong> used for
              booking, and the reason for your request. We will reply within 2 working days.
            </p>
          ),
        },
      ]}
    />
  );
}

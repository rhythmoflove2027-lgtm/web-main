import LegalPage from "@/components/LegalPage";

export const metadata = { title: "Privacy Policy — The Rhythm of Love" };

export default function Privacy() {
  return (
    <LegalPage title="Privacy Policy" updated="11 December 2026">
      <h2>What we collect</h2>
      <p>When you book, we collect your name, email address, mobile number and, if you choose to give them, your gender and age. We also keep a record of your seats, the amount paid and the Razorpay payment reference.</p>
      <h2>Why we collect it</h2>
      <ul>
        <li>To issue and email your e-ticket and check you in at the venue.</li>
        <li>To contact you about your booking, for example if the event time changes.</li>
        <li>To meet accounting and tax requirements.</li>
      </ul>
      <p>We do not sell your details. We do not send you marketing messages unless you agree to them.</p>
      <h2>Who we share it with</h2>
      <ul>
        <li>Razorpay, to take your payment. Card and bank details go directly to Razorpay and are never stored by us.</li>
        <li>Our hosting, database and email providers, only so the website and ticket emails work.</li>
        <li>Authorities, if the law requires it.</li>
      </ul>
      <h2>How long we keep it</h2>
      <p>Booking records are kept for as long as needed for the event, refunds and tax records, then deleted.</p>
      <h2>Your choices</h2>
      <p>You can ask to see, correct or delete your details by calling the numbers below. Some records may need to be kept for tax purposes.</p>
    </LegalPage>
  );
}

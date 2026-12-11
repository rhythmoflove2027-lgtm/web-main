import LegalPage from "@/components/LegalPage";
import { EVENT } from "@/lib/event";

export const metadata = { title: "Privacy Policy — The Rhythm of Love" };

export default function Privacy() {
  return (
    <LegalPage
      path="/privacy"
      title="Privacy Policy"
      intro={
        <p>
          This policy explains what personal information {EVENT.presenters} collects when you book tickets for {EVENT.name} on
          therhythmoflove.in, why we collect it, and how we protect it.
        </p>
      }
      highlights={[
        "We only collect what we need to issue your ticket and contact you about the event.",
        "Your card and bank details go straight to Razorpay. We never see or store them.",
        "We do not sell your information or send marketing without your consent.",
        "You can ask us to see, correct or delete your information.",
      ]}
      sections={[
        {
          id: "collect",
          title: "Information we collect",
          body: (
            <ul>
              <li><strong>Booking details:</strong> your name, email address and mobile number.</li>
              <li><strong>Optional details:</strong> gender and age, only if you choose to give them.</li>
              <li><strong>Order details:</strong> the seats you booked, the amount paid, the date and time, and the Razorpay payment reference.</li>
              <li><strong>Technical details:</strong> basic information your browser sends, such as IP address and browser type, used to keep the site secure and working.</li>
            </ul>
          ),
        },
        {
          id: "use",
          title: "How we use it",
          body: (
            <ul>
              <li>To hold your seats, take your payment and issue your e-ticket.</li>
              <li>To email your ticket and check you in at the venue.</li>
              <li>To contact you about your booking, for example if timings change or the event is rescheduled.</li>
              <li>To handle refunds, and to meet accounting and tax (GST) requirements.</li>
              <li>To prevent fraud and misuse of tickets.</li>
            </ul>
          ),
        },
        {
          id: "share",
          title: "Who we share it with",
          body: (
            <>
              <p>We share your information only with the services needed to run your booking:</p>
              <ul>
                <li><strong>Razorpay</strong>: to process your payment.</li>
                <li><strong>Our hosting, database and email providers</strong>: so the website works and your ticket can be emailed.</li>
                <li><strong>Venue and entry staff</strong>: your name and seat, only to check you in.</li>
                <li><strong>Government authorities</strong>: only if required by law.</li>
              </ul>
              <p>We do <strong>not</strong> sell, rent or trade your personal information.</p>
            </>
          ),
        },
        {
          id: "cookies",
          title: "Cookies",
          body: (
            <p>
              The site uses only what is needed for it to work. We do not use advertising or tracking cookies. Razorpay may set its own cookies during payment.
            </p>
          ),
        },
        {
          id: "security",
          title: "How we protect it",
          body: (
            <p>
              All pages are served over encrypted HTTPS. Booking data is stored in a secured database that cannot be read directly from the
              public website, and access is limited to the organisers’ team.
            </p>
          ),
        },
        {
          id: "retention",
          title: "How long we keep it",
          body: (
            <p>
              We keep booking records for as long as needed for the event, refunds and tax records required by Indian law, then delete
              them.
            </p>
          ),
        },
        {
          id: "rights",
          title: "Your rights",
          body: (
            <p>
              You can ask to see the information we hold about you, have it corrected, or have it deleted, by calling or messaging{" "}
              {EVENT.phones.join(" or ")}. Some records may need to be kept for tax purposes even after a deletion request.
            </p>
          ),
        },
        {
          id: "updates",
          title: "Changes to this policy",
          body: <p>We may update this policy. The date at the top of this page shows when it was last changed.</p>,
        },
      ]}
    />
  );
}

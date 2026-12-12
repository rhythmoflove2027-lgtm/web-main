import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { ARTISTS, EVENT } from "@/lib/event";

export const metadata = { title: "About Us — The Rhythm of Love" };

export default function About() {
  return (
    <LegalPage
      path="/about"
      title="About Us"
      intro={
        <p>
          <strong>{EVENT.name}</strong> is a grand live musical concert of love songs, held in Chennai during Valentine’s week. It is
          organised and presented by <strong>{EVENT.presenters}</strong>.
        </p>
      }
      highlights={[
        `One concert: ${EVENT.dateLabel}, ${EVENT.timeLabel}.`,
        `Venue: ${EVENT.venue}, Teynampet, Chennai.`,
        `${ARTISTS.length} singers performing live on one stage.`,
        "Tickets are sold only by the organisers, on this website.",
      ]}
      sections={[
        {
          id: "who",
          title: "Who we are",
          body: (
            <>
              <p>
                {EVENT.name} is organised by <strong>SJ Studioz</strong> together with <strong>Beyond Box</strong>. We plan and produce the
                concert, book the venue and artists, and sell tickets directly to the audience.
              </p>
              <p>
                This website is our official ticketing site. It exists only to sell tickets for this one event. We are not a ticket
                reseller or a ticketing platform for other events.
              </p>
            </>
          ),
        },
        {
          id: "event",
          title: "The event",
          body: (
            <>
              <dl className="legal-facts">
                <dt>Event</dt>
                <dd>{EVENT.name}: {EVENT.tagline}</dd>
                <dt>Date &amp; time</dt>
                <dd>{EVENT.dateLabel}, {EVENT.timeLabel}</dd>
                <dt>Venue</dt>
                <dd>{EVENT.venue}, {EVENT.address}</dd>
                <dt>Seating</dt>
                <dd>Numbered seats in five price categories</dd>
              </dl>
              <p>
                An evening of love songs performed live by {ARTISTS.map((a) => a.name).join(", ").replace(/, ([^,]*)$/, " and $1")}.
              </p>
            </>
          ),
        },
        {
          id: "tickets",
          title: "How tickets are sold",
          body: (
            <ul>
              <li>You choose your exact seat on the seat map. See <Link href="/pricing">ticket prices</Link>.</li>
              <li>Payment is taken securely online, and 18% GST is shown before you pay.</li>
              <li>Your e-ticket with a QR code is shown immediately and emailed to you. See the <Link href="/delivery">Ticket Delivery Policy</Link>.</li>
              <li>Refunds are covered in our <Link href="/refunds">Cancellation &amp; Refund Policy</Link>.</li>
            </ul>
          ),
        },
        {
          id: "contact",
          title: "Get in touch",
          body: (
            <p>
              For questions about the event or your booking, see our <Link href="/contact">Contact Us</Link> page or call{" "}
              {EVENT.phones.join(" or ")}.
            </p>
          ),
        },
      ]}
    />
  );
}

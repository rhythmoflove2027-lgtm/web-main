import LegalPage from "@/components/LegalPage";
import { EVENT } from "@/lib/event";

export const metadata = { title: "Contact Us — The Rhythm of Love" };

const tel = (p: string) => `tel:${p.replace(/[^+\d]/g, "")}`;
const wa = (p: string) => `https://wa.me/${p.replace(/[^\d]/g, "")}`;

export default function Contact() {
  return (
    <LegalPage
      path="/contact"
      title="Contact Us"
      intro={<p>For questions about tickets, payments, refunds or the event, please get in touch with the organisers.</p>}
      sections={[
        {
          id: "phone",
          title: "Phone & WhatsApp",
          body: (
            <ul className="legal-cards">
              {EVENT.phones.map((p) => (
                <li key={p}>
                  <a href={tel(p)} className="legal-big">{p}</a>
                  <a href={wa(p)} target="_blank" rel="noopener noreferrer">Message on WhatsApp →</a>
                </li>
              ))}
            </ul>
          ),
        },
        {
          id: "organiser",
          title: "Organiser",
          body: (
            <dl className="legal-facts">
              <dt>Organised by</dt>
              <dd>{EVENT.presenters}</dd>
              <dt>Event</dt>
              <dd>{EVENT.name}, {EVENT.dateLabel}, {EVENT.timeLabel}</dd>
              <dt>Venue</dt>
              <dd>
                {EVENT.venue}, {EVENT.address}{" "}
                <a href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(EVENT.mapsQuery)}`} target="_blank" rel="noopener noreferrer">
                  (map)
                </a>
              </dd>
              <dt>Website</dt>
              <dd>therhythmoflove.in</dd>
            </dl>
          ),
        },
        {
          id: "booking-help",
          title: "When you contact us about a booking",
          body: (
            <p>
              Please share your <strong>ticket code</strong> (printed on your e-ticket), the <strong>email address</strong> used for booking, and
              the <strong>time of payment</strong>. This helps us find your order quickly. We aim to reply within 2 working days.
            </p>
          ),
        },
      ]}
    />
  );
}

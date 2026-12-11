import LegalPage from "@/components/LegalPage";
import { EVENT } from "@/lib/event";

export const metadata = { title: "Ticket Delivery Policy — The Rhythm of Love" };

export default function Delivery() {
  return (
    <LegalPage
      path="/delivery"
      title="Ticket Delivery Policy"
      intro={
        <p>
          All tickets for {EVENT.name} are <strong>e-tickets</strong>. Nothing is shipped by post or courier. This page explains how and when
          you receive your ticket.
        </p>
      }
      highlights={[
        "E-tickets only. No physical tickets are posted.",
        "Your ticket appears on screen immediately after payment.",
        "It is also emailed to you, usually within a few minutes.",
        "Show the QR code on your phone or a printout at the gate.",
      ]}
      sections={[
        {
          id: "how",
          title: "How you receive your ticket",
          body: (
            <ul>
              <li>As soon as your payment is confirmed, your e-ticket opens on screen with its QR code. You can save or print it from there.</li>
              <li>A copy is emailed to the address you entered at checkout, usually within a few minutes.</li>
              <li>Your e-ticket also has its own link, so you can open it again at any time.</li>
            </ul>
          ),
        },
        {
          id: "missing",
          title: "If you did not get your email",
          body: (
            <ul>
              <li>Check your spam, junk or promotions folder.</li>
              <li>Make sure the email address you typed was correct.</li>
              <li>If you still cannot find it after 1 hour, call or WhatsApp {EVENT.phones.join(" or ")} with your name, mobile number and the time of payment, and we will resend it.</li>
            </ul>
          ),
        },
        {
          id: "entry",
          title: "Using your ticket at the venue",
          body: (
            <ul>
              <li>Show the QR code on your phone, or bring a printout, at the entry gate of {EVENT.venue} on {EVENT.dateLabel}.</li>
              <li>Each QR code is scanned once and then marked as used.</li>
              <li>Keep your phone charged, or carry a printed copy as a backup.</li>
            </ul>
          ),
        },
        {
          id: "cost",
          title: "Delivery charges",
          body: <p>There is no charge for delivering e-tickets.</p>,
        },
      ]}
    />
  );
}

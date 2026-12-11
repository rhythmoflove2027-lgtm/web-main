import Link from "next/link";
import Image from "next/image";
import SeatMap from "@/components/SeatMap";
import { EVENT } from "@/lib/event";

export const metadata = { title: "Book Tickets — The Rhythm of Love" };

export default function Book() {
  return (
    <main className="book-page">
      <header className="book-head">
        <Link href="/" className="book-back" aria-label="Back to home">
          ←
        </Link>
        <Image src="/images/logo-rhythm-of-love.webp" alt="The Rhythm of Love" width={1600} height={710} className="book-logo" priority />
        <div className="book-meta">
          <b>{EVENT.dateLabel} · 6:00 PM</b>
          <span>
            {EVENT.venue}, Teynampet, {EVENT.city}
          </span>
        </div>
      </header>
      <SeatMap />
    </main>
  );
}

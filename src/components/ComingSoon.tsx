import Link from "next/link";
import { EVENT } from "@/lib/event";

export default function ComingSoon({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return (
    <main className="subpage">
      <div className="eyebrow">{eyebrow}</div>
      <h1 className="display">
        <span className="italic-serif gold-text">{title}</span>
      </h1>
      <p>{text}</p>
      <p style={{ fontSize: 13 }}>Need help now? Call {EVENT.phones.join(" · ")}</p>
      <Link href="/" className="btn btn-ghost" style={{ marginTop: 10 }}>
        ← Back to home
      </Link>
    </main>
  );
}

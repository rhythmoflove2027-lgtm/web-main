import Link from "next/link";
import type { ReactNode } from "react";
import { EVENT } from "@/lib/event";

export default function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <main className="legal">
      <Link href="/" className="legal-back">← {EVENT.name}</Link>
      <h1>{title}</h1>
      <p className="legal-date">Last updated: {updated}</p>
      <div className="legal-body">{children}</div>
      <p className="legal-contact">
        Questions? Call {EVENT.phones.join(" or ")}. Presented by {EVENT.presenters}.
      </p>
    </main>
  );
}

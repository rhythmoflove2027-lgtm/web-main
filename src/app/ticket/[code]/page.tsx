import { Suspense } from "react";
import TicketView from "@/components/TicketView";

export const metadata = { title: "Your e-ticket — The Rhythm of Love", robots: { index: false } };

async function Ticket({ params }: { params: PageProps<"/ticket/[code]">["params"] }) {
  const { code } = await params;
  return <TicketView code={code} />;
}

export default function TicketPage({ params }: PageProps<"/ticket/[code]">) {
  return (
    <Suspense fallback={<main className="tk-page" />}>
      <Ticket params={params} />
    </Suspense>
  );
}

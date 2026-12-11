import TicketView from "@/components/TicketView";

export const metadata = { title: "Your e-ticket — The Rhythm of Love", robots: { index: false } };

export default async function TicketPage({ params }: PageProps<"/ticket/[code]">) {
  const { code } = await params;
  return <TicketView code={code} />;
}

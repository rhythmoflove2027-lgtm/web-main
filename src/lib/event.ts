// Single source of truth for event content shown across the site.

export const EVENT = {
  name: "The Rhythm of Love",
  tagline: "A Grand Live Musical Concert",
  presenters: "SJ Studioz × Beyond Box",
  // 13 Feb 2027, 6:00 PM IST
  startsAt: "2027-02-13T18:00:00+05:30",
  dateLabel: "Saturday, 13 February 2027",
  dateShort: "13 · 02 · 2027",
  timeLabel: "6:00 PM onwards",
  venue: "Kamarajar Arangam",
  address: "Anna Salai, Teynampet, Chennai 600 006",
  city: "Chennai",
  mapsQuery: "Kamarajar Arangam, Teynampet, Chennai",
  totalSeats: 1444,
  gstRate: 0.18,
  maxSeatsPerBooking: 10,
  phones: ["+91 70928 85379", "+91 88255 54045"],
} as const;

export type Artist = { slug: string; name: string; image: string };

export const ARTISTS: Artist[] = [
  { slug: "priyanka-nk", name: "Priyanka N.K.", image: "/images/artists/priyanka-nk.webp" },
  { slug: "priya-jerson", name: "Priya Jerson", image: "/images/artists/priya-jerson.webp" },
  { slug: "sridhar-sena", name: "Sridhar Sena", image: "/images/artists/sridhar-sena.webp" },
  { slug: "ajay-krishna", name: "Ajay Krishna", image: "/images/artists/ajay-krishna.webp" },
  { slug: "bharath-k-rajesh", name: "Bharath K. Rajesh", image: "/images/artists/bharath-k-rajesh.webp" },
  { slug: "srinidhi", name: "Srinidhi", image: "/images/artists/srinidhi.webp" },
];

export type Tier = {
  id: "diamond" | "platinum" | "gold" | "silver" | "classic";
  name: string;
  price: number;
  rows: string;
  detail: string;
  color: string;
};

export const TIERS: Tier[] = [
  { id: "diamond", name: "Diamond", price: 2499, rows: "Rows A – L", detail: "Centre block, closest to the stage", color: "#d23c4b" },
  { id: "platinum", name: "Platinum", price: 1999, rows: "Rows A – L", detail: "Side blocks, front of house", color: "#e38a3c" },
  { id: "gold", name: "Gold", price: 1499, rows: "Rows M – U", detail: "Full width, mid hall", color: "#e46fa7" },
  { id: "silver", name: "Silver", price: 999, rows: "Rows V – Z", detail: "Full width, rear hall", color: "#5a86dc" },
  { id: "classic", name: "Classic", price: 499, rows: "Rows AA – AD", detail: "Full width, back rows", color: "#4fb07f" },
];

export const inr = (n: number) =>
  "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });

export const telHref = (p: string) => "tel:" + p.replace(/[^\d+]/g, "");

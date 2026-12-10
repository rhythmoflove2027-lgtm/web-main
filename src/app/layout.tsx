import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import "./globals.css";
import WhatsAppButton from "@/components/WhatsAppButton";

const display = Cormorant_Garamond({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
});

const sans = Manrope({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://therhythmoflove.in"),
  title: "The Rhythm of Love — Live in Chennai · 13 Feb 2027",
  description:
    "This Valentine's Week, celebrate your love through music. A grand live musical concert at Kamarajar Arangam, Chennai — Saturday 13 February 2027, 6 PM onwards. Reserve your seat.",
  openGraph: {
    title: "The Rhythm of Love — Live in Chennai",
    description:
      "A grand live musical concert at Kamarajar Arangam, Chennai. Saturday 13 February 2027, 6 PM onwards.",
    images: ["/images/poster.jpg"],
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#0b0614",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body>
        {children}
        <div className="grain" aria-hidden />
        <WhatsAppButton />
      </body>
    </html>
  );
}

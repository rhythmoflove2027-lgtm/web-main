import type { ReactNode } from "react";
import Motion from "./Motion";
import Nav from "./Nav";
import Artists from "./Artists";
import Tickets from "./Tickets";
import { Statement, Venue, Faq, Finale, Footer } from "./Sections";

export default function HomePage({ hero }: { hero: ReactNode }) {
  return (
    <>
      <Motion />
      <Nav />
      <main>
        {hero}
        <Statement />
        <Artists />
        <Tickets />
        <Venue />
        <Faq />
        <Finale />
      </main>
      <Footer />
    </>
  );
}

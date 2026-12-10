import type { ReactNode } from "react";
import Equalizer from "./Equalizer";

export default function SectionHead({
  eyebrow,
  title,
  accent,
  sub,
}: {
  eyebrow: string;
  title: ReactNode;
  accent: ReactNode;
  sub?: ReactNode;
}) {
  return (
    <div className="art-head">
      <div className="eyebrow art-eyebrow" data-reveal>
        <Equalizer />
        <span>{eyebrow}</span>
        <Equalizer />
      </div>
      <h2 className="display art-title" data-reveal>
        {title} <span className="italic-serif gold-text">{accent}</span>
      </h2>
      <div className="art-divider" data-reveal aria-hidden>
        <Equalizer className="wide" />
        <svg viewBox="0 0 24 22">
          <path d="M12 20s-8.5-5.2-8.5-11A4.8 4.8 0 0 1 12 6.2 4.8 4.8 0 0 1 20.5 9c0 5.8-8.5 11-8.5 11Z" />
        </svg>
        <Equalizer className="wide" />
      </div>
      {sub && (
        <p className="art-sub" data-reveal>
          {sub}
        </p>
      )}
    </div>
  );
}

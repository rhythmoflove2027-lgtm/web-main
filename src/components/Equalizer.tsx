// Animated gold equaliser bars (styles: .hs-eq in globals.css).
export default function Equalizer({ className = "" }: { className?: string }) {
  const bars = [5, 9, 14, 20, 12, 7, 16, 10, 5];
  return (
    <svg className={`hs-eq ${className}`} viewBox="0 0 44 22" aria-hidden>
      {bars.map((h, i) => (
        <rect key={i} x={i * 5} y={(22 - h) / 2} width="2" height={h} rx="1" />
      ))}
    </svg>
  );
}

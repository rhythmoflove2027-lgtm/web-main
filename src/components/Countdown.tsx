"use client";

import { useEffect, useState } from "react";
import { EVENT } from "@/lib/event";

const target = new Date(EVENT.startsAt).getTime();

function parts(ms: number) {
  const s = Math.max(0, Math.floor(ms / 1000));
  return {
    days: Math.floor(s / 86400),
    hours: Math.floor((s % 86400) / 3600),
    mins: Math.floor((s % 3600) / 60),
    secs: s % 60,
  };
}

export default function Countdown() {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    const first = setTimeout(tick, 0);
    const id = setInterval(tick, 1000);
    return () => {
      clearTimeout(first);
      clearInterval(id);
    };
  }, []);

  const p = now === null ? null : parts(target - now);
  const pad = (n: number) => String(n).padStart(2, "0");
  const units: [string, number | undefined][] = [
    ["Days", p?.days],
    ["Hours", p?.hours],
    ["Minutes", p?.mins],
    ["Seconds", p?.secs],
  ];

  return (
    <div className="countdown" aria-label="Time until the concert">
      {units.map(([label, v], i) => (
        <div key={label} style={{ display: "contents" }}>
          {i > 0 && <span className="sep" aria-hidden />}
          <div className="unit">
            <span className="num">{v === undefined ? "--" : pad(v)}</span>
            <span className="lbl">{label}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

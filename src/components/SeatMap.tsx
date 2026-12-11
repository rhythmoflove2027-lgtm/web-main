"use client";

import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Checkout from "./Checkout";
import { api, bookingConfigured } from "@/lib/booking-api";
import { EVENT, TIERS, inr, type Tier } from "@/lib/event";
import {
  ROWS,
  VIP,
  ALL_SEATS,
  SEAT_BY_ID,
  MAX_LEFT,
  MAX_CENTRE,
  MAX_RIGHT,
  blockSeats,
  tierOf,
  type RowDef,
  type Seat,
} from "@/lib/seating";

const money = (n: number) =>
  "₹" + n.toLocaleString("en-IN", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const TIER = new Map(TIERS.map((t) => [t.id, t]));

const LABEL = 1.6; // row-letter column, in seat widths
const AISLE = 1.4;
const COLS = MAX_LEFT + MAX_CENTRE + MAX_RIGHT + 2 * AISLE + 2 * LABEL;
const MIN_TAP = 26; // comfortable seat size in px

// Price sections, from the back of the hall to the stage (as on the venue plan).
const SECTIONS = [
  { key: "classic", rows: ["AD", "AC", "AB", "AA"] },
  { key: "silver", rows: ["Z", "Y", "X", "W", "V"] },
  { key: "gold", rows: ["U", "T", "S", "R", "Q", "P", "O", "N", "M"] },
  { key: "front", rows: ["L", "K", "J", "I", "H", "G", "F", "E", "D", "C", "B", "A"] },
] as const;
const ROW_DEF = new Map(ROWS.map((r) => [r.row, r]));

type Props = {
  /** Seat ids that are already sold or held by someone else. */
  unavailable?: ReadonlySet<string>;
};

const NONE: ReadonlySet<string> = new Set();
const SeatView3D = dynamic(() => import("./SeatView3D"), {
  ssr: false,
  loading: () => <div className="sv3d sv3d-loading">Setting the stage…</div>,
});

export default function SeatMap({ unavailable: fixed = NONE }: Props) {
  const [selected, setSelected] = useState<string[]>([]);
  const [filter, setFilter] = useState<Tier["id"] | null>(null);
  const [fit, setFit] = useState(16);
  const [pitch, setPitch] = useState<number | null>(null); // null = comfortable default
  const [notice, setNotice] = useState("");
  const [view, setView] = useState<string | null>(null);
  const wrap = useRef<HTMLDivElement>(null);
  const [taken, setTaken] = useState<ReadonlySet<string>>(NONE);
  const [enabled, setEnabled] = useState(false);
  const [hold, setHold] = useState<{ id: string; until: string } | null>(null);
  const [holding, setHolding] = useState(false);

  // Live availability from the box office, refreshed every 20 seconds.
  const refresh = useCallback(async () => {
    if (!bookingConfigured) return;
    try {
      const r = await fetch(api("/seats"), { cache: "no-store" });
      const d = await r.json();
      setEnabled(!!d.enabled);
      setTaken(new Set<string>(d.taken ?? []));
    } catch {
      /* keep the last known state */
    }
  }, []);
  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
    const t = setInterval(refresh, 20000);
    return () => clearInterval(t);
  }, [refresh]);

  // Seats someone else has taken (our own held seats stay selectable).
  const unavailable = useMemo(() => {
    const u = new Set(fixed);
    for (const id of taken) if (!(hold && selected.includes(id))) u.add(id);
    return u;
  }, [fixed, taken, hold, selected]);

  // If a selected seat was taken by someone else, drop it.
  useEffect(() => {
    if (hold) return;
    const lost = selected.filter((id) => taken.has(id));
    if (!lost.length) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelected((cur) => cur.filter((id) => !taken.has(id)));
    setNotice(`Seat ${lost.map((id) => id.replace("-", "")).join(", ")} was just booked by someone else.`);
  }, [taken, hold, selected]);

  const proceed = async () => {
    if (!selected.length || holding) return;
    setHolding(true);
    try {
      const r = await fetch(api("/hold"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ seats: selected }),
      });
      const d = await r.json();
      if (!r.ok) {
        setNotice(d.error || "Could not hold your seats.");
        refresh();
        return;
      }
      setHold({ id: d.holdId, until: d.heldUntil });
    } catch {
      setNotice("Network problem. Please try again.");
    } finally {
      setHolding(false);
    }
  };

  const releaseHold = useCallback(
    (msg?: string) => {
      setHold((h) => {
        if (h) fetch(api("/hold"), { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ holdId: h.id }), keepalive: true });
        return null;
      });
      if (msg) setNotice(msg);
      refresh();
    },
    [refresh],
  );

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setFit(Math.max(8, (e.contentRect.width - 4) / COLS)));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const p = Math.round((pitch ?? Math.max(MIN_TAP, Math.min(34, fit))) * 10) / 10;

  // Keep the middle of the hall in view when the size changes.
  useEffect(() => {
    const el = wrap.current;
    if (el) requestAnimationFrame(() => (el.scrollLeft = (el.scrollWidth - el.clientWidth) / 2));
  }, [p]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(""), 2600);
    return () => clearTimeout(t);
  }, [notice]);

  useEffect(() => {
    if (!view) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && setView(null);
    window.addEventListener("keydown", k);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", k);
      document.body.style.overflow = "";
    };
  }, [view]);

  const max = EVENT.maxSeatsPerBooking;
  const sel = useMemo(() => new Set(selected), [selected]);

  const toggle = (s: Seat) => {
    if (unavailable.has(s.id)) return;
    setSelected((cur) => {
      if (cur.includes(s.id)) return cur.filter((x) => x !== s.id);
      if (cur.length >= max) {
        setNotice(`You can book up to ${max} seats at a time.`);
        return cur;
      }
      return [...cur, s.id];
    });
  };

  const left = useMemo(() => {
    const m = new Map<Tier["id"], number>();
    for (const s of ALL_SEATS) if (!unavailable.has(s.id)) m.set(s.tier, (m.get(s.tier) ?? 0) + 1);
    return m;
  }, [unavailable]);

  const chosen = selected.map((id) => SEAT_BY_ID.get(id)!);
  const subtotal = chosen.reduce((n, s) => n + TIER.get(s.tier)!.price, 0);
  const gst = Math.round(subtotal * EVENT.gstRate * 100) / 100;
  const total = subtotal + gst;

  const seatEl = (s: Seat) => {
    const t = TIER.get(s.tier)!;
    const isSel = sel.has(s.id);
    const taken = unavailable.has(s.id);
    const dim = filter && filter !== s.tier;
    return (
      <button
        key={s.id}
        type="button"
        className={`st${isSel ? " sel" : ""}${taken ? " sold" : ""}${dim ? " dim" : ""}`}
        style={{ "--c": t.color } as React.CSSProperties}
        onClick={() => toggle(s)}
        disabled={taken}
        aria-pressed={isSel}
        aria-label={`Row ${s.row}, seat ${s.num}, ${t.name}, ${inr(t.price)}${taken ? ", sold" : ""}`}
        title={`${s.row}${s.num} · ${t.name} · ${inr(t.price)}`}
      >
        {s.num}
      </button>
    );
  };

  const W = (n: number) => ({ width: `calc(var(--p) * ${n})` });

  const row = (r: RowDef) => (
    <div className="sr" key={r.row}>
      <span className="sr-l" style={W(LABEL)}>{r.row}</span>
      <div className="sr-b end" style={W(MAX_LEFT)}>{blockSeats(r, "left").map(seatEl)}</div>
      <span style={W(AISLE)} />
      <div className="sr-b mid" style={W(MAX_CENTRE)}>
        {r.reserved ? (
          <span className="sr-res" style={W(r.reserved)}>
            Auditorium use
          </span>
        ) : null}
        {blockSeats(r, "centre").map(seatEl)}
      </div>
      <span style={W(AISLE)} />
      <div className="sr-b start" style={W(MAX_RIGHT)}>{blockSeats(r, "right").map(seatEl)}</div>
      <span className="sr-l" style={W(LABEL)}>{r.row}</span>
    </div>
  );

  const head = (id: Tier["id"]) => {
    const t = TIER.get(id)!;
    return (
      <span className="sh-t" style={{ "--c": t.color } as React.CSSProperties}>
        <b>{inr(t.price)}</b> {t.name}
      </span>
    );
  };

  return (
    <div className="bk">
      <div className="bk-cats" role="group" aria-label="Filter by price">
        {TIERS.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`bk-cat${filter === t.id ? " on" : ""}`}
            style={{ "--c": t.color } as React.CSSProperties}
            onClick={() => setFilter((f) => (f === t.id ? null : t.id))}
            aria-pressed={filter === t.id}
          >
            <b>{inr(t.price)}</b>
            <span>{t.name}</span>
            <small>{left.get(t.id) ?? 0} available</small>
          </button>
        ))}
      </div>

      <div className="bk-bar">
        <div className="bk-legend">
          <span><i className="st-k" /> Available</span>
          <span><i className="st-k sel" /> Selected</span>
          <span><i className="st-k sold" /> Sold</span>
          <span><i className="st-k vip" /> Not for sale</span>
        </div>
        <div className="bk-zoom">
          <button type="button" aria-label="Zoom out" onClick={() => setPitch(Math.max(fit, p - 4))} disabled={p <= fit + 0.5}>−</button>
          <button type="button" aria-label="Zoom in" onClick={() => setPitch(Math.min(44, p + 4))} disabled={p >= 44}>+</button>
        </div>
      </div>

      <div className="bk-scroll" ref={wrap}>
        <div className="bk-hall" style={{ "--p": `${p}px` } as React.CSSProperties}>
          {SECTIONS.map((sec, i) => (
            <Fragment key={sec.key}>
              {i > 0 && i !== 1 && <div className="sh-pass">Passage</div>}
              {sec.key === "front" ? (
                <div className="sh split">
                  <span style={W(LABEL)} />
                  <div style={W(MAX_LEFT)}>{head("platinum")}</div>
                  <span style={W(AISLE)} />
                  <div style={W(MAX_CENTRE)}>{head("diamond")}</div>
                  <span style={W(AISLE)} />
                  <div style={W(MAX_RIGHT)}>{head("platinum")}</div>
                  <span style={W(LABEL)} />
                </div>
              ) : (
                <div className="sh">{head(tierOf(sec.rows[0], "centre"))}</div>
              )}
              {sec.rows.map((r) => row(ROW_DEF.get(r)!))}
            </Fragment>
          ))}

          <div className="sr vip">
            <span className="sr-l" style={W(LABEL)}>VIP</span>
            <div className="sr-b mid" style={{ flex: 1 }}>
              {Array.from({ length: VIP[1] - VIP[0] + 1 }, (_, i) => (
                <span key={i} className="st vipst" aria-hidden>
                  {VIP[1] - i}
                </span>
              ))}
            </div>
            <span className="sr-l" style={W(LABEL)}>VIP</span>
          </div>

          <div className="bk-stage">
            <div className="bk-screen" />
            <span>All eyes this way please!</span>
          </div>
        </div>
      </div>
      <p className="bk-note">Seat 1 is on the right-hand side of every row. The VIP row is reserved and not sold online.</p>

      <div className={`bk-pay${chosen.length ? " on" : ""}`} aria-live="polite">
        <div className="bk-pay-in">
          <div className="bk-pay-seats">
            {chosen.length ? (
              <>
                <b>
                  {chosen.length} {chosen.length === 1 ? "Ticket" : "Tickets"}
                </b>
                <div className="chips">
                  {chosen.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => toggle(s)}
                      style={{ "--c": TIER.get(s.tier)!.color } as React.CSSProperties}
                      aria-label={`Remove ${s.row}${s.num}`}
                    >
                      {s.row}
                      {s.num} <i>×</i>
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <span className="bk-hint">Tap a seat to select · up to {max} seats</span>
            )}
          </div>
          {chosen.length > 0 && (
            <button type="button" className="bk-3d" onClick={() => setView(selected[selected.length - 1])}>
              <svg viewBox="0 0 24 24" aria-hidden>
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
              View from seat
            </button>
          )}
          <div className="bk-total">
            <b>{chosen.length ? money(total) : "₹0"}</b>
            <small>{chosen.length ? `${inr(subtotal)} + ${money(gst)} GST` : "incl. 18% GST"}</small>
          </div>
          <button type="button" className="bk-go" disabled={!enabled || !chosen.length || holding} onClick={proceed}>
            {holding ? "Holding seats…" : chosen.length ? "Proceed to pay" : "Select seats"}
          </button>
        </div>
        <p className="bk-soon">
          {enabled ? "Seats are held for 10 minutes once you proceed" : "Online payment opens soon"} · Help: {EVENT.phones.join(" · ")}
        </p>
      </div>

      {notice && <div className="sm-toast" role="status">{notice}</div>}

      {hold && (
        <Checkout
          seats={selected}
          holdId={hold.id}
          heldUntil={hold.until}
          onClose={() => releaseHold()}
          onExpired={() => releaseHold("Your 10-minute hold ran out. Please select your seats again.")}
        />
      )}

      {view && SEAT_BY_ID.get(view) && (
        <div className="sv-modal" role="dialog" aria-modal="true" aria-label={`View from seat ${view}`}>
          <div className="sv-top">
            <div>
              <div className="eyebrow">View from seat</div>
              <b>
                Row {SEAT_BY_ID.get(view)!.row} · Seat {SEAT_BY_ID.get(view)!.num}
                <em> · {TIER.get(SEAT_BY_ID.get(view)!.tier)!.name}</em>
              </b>
            </div>
            <button type="button" className="sv-close" onClick={() => setView(null)} aria-label="Close 3D view">
              ×
            </button>
          </div>
          <SeatView3D seatId={view} selected={selected} />
          <div className="sv-bottom">
            {selected.length > 1 && (
              <div className="chips">
                {chosen.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className={s.id === view ? "on" : ""}
                    style={{ "--c": TIER.get(s.tier)!.color } as React.CSSProperties}
                    onClick={() => setView(s.id)}
                  >
                    {s.row}
                    {s.num}
                  </button>
                ))}
              </div>
            )}
            <p>Drag to look around 360° · scroll or pinch to zoom. Rendered view from a nearby seat; actual view may vary slightly.</p>
          </div>
        </div>
      )}
    </div>
  );
}

// Kamarajar Arangam seating, transcribed from the venue's printed plan.
// Seat numbers run right-to-left as seen from the stage: seat 1 is at the right-hand end of every row,
// numbering continues through the centre block and ends at the far left.
import type { Tier } from "./event";

export type Range = [from: number, to: number];

export type RowDef = {
  row: string;
  right: Range; // lowest numbers
  centre: Range;
  left: Range; // highest numbers
  /** Non-seat cells inside the centre block, on its left side ("Auditorium use"). */
  reserved?: number;
};

// Listed from the back of the hall to the stage.
export const ROWS: RowDef[] = [
  { row: "AD", right: [1, 1], centre: [2, 18], left: [19, 19] },
  { row: "AC", right: [1, 3], centre: [4, 19], left: [20, 22] },
  { row: "AB", right: [1, 7], centre: [8, 24], left: [25, 31] },
  { row: "AA", right: [1, 9], centre: [10, 25], left: [26, 35] },
  { row: "Z", right: [1, 12], centre: [13, 29], left: [30, 42] },
  { row: "Y", right: [1, 15], centre: [16, 33], left: [34, 48] },
  { row: "X", right: [1, 18], centre: [19, 35], left: [36, 53] },
  { row: "W", right: [1, 20], centre: [21, 38], left: [39, 59] },
  { row: "V", right: [1, 23], centre: [24, 42], left: [43, 64] },
  { row: "U", right: [1, 24], centre: [25, 42], left: [43, 64] },
  { row: "T", right: [1, 24], centre: [25, 43], left: [44, 66] },
  { row: "S", right: [1, 23], centre: [24, 41], left: [42, 64] },
  { row: "R", right: [1, 23], centre: [24, 42], left: [43, 65] },
  { row: "Q", right: [1, 22], centre: [23, 40], left: [41, 62] },
  { row: "P", right: [1, 21], centre: [22, 40], left: [41, 61] },
  { row: "O", right: [1, 20], centre: [21, 38], left: [39, 58] },
  { row: "N", right: [1, 19], centre: [20, 38], left: [39, 57] },
  { row: "M", right: [1, 18], centre: [19, 36], left: [37, 54] },
  { row: "L", right: [1, 18], centre: [19, 37], left: [38, 55] },
  { row: "K", right: [1, 17], centre: [18, 35], left: [36, 52] },
  { row: "J", right: [1, 17], centre: [18, 36], left: [37, 53] },
  { row: "I", right: [1, 16], centre: [17, 34], left: [35, 50] },
  { row: "H", right: [1, 15], centre: [16, 22], left: [23, 37], reserved: 12 },
  { row: "G", right: [1, 14], centre: [15, 32], left: [33, 46] },
  { row: "F", right: [1, 14], centre: [15, 33], left: [34, 47] },
  { row: "E", right: [1, 13], centre: [14, 18], left: [19, 31], reserved: 13 },
  { row: "D", right: [1, 12], centre: [13, 31], left: [32, 43] },
  { row: "C", right: [1, 11], centre: [12, 29], left: [30, 40] },
  { row: "B", right: [1, 8], centre: [9, 27], left: [28, 35] },
  { row: "A", right: [1, 6], centre: [7, 24], left: [25, 30] },
];

/** The VIP row in front of row A. Shown on the map, never sold online. */
export const VIP: Range = [1, 16];

/** Rows after which a cross passage runs. */
export const PASSAGE_AFTER = new Set(["V", "M"]);

export type Block = "left" | "centre" | "right";

export function tierOf(row: string, block: Block): Tier["id"] {
  const front = "ABCDEFGHIJKL";
  const mid = "MNOPQRSTU";
  if (row.length === 1 && front.includes(row)) return block === "centre" ? "diamond" : "platinum";
  if (row.length === 1 && mid.includes(row)) return "gold";
  if (row.length === 1) return "silver"; // V–Z
  return "classic"; // AA–AD
}

export type Seat = { id: string; row: string; num: number; tier: Tier["id"]; block: Block };

export const seatId = (row: string, num: number) => `${row}-${num}`;

const span = ([a, b]: Range) => Array.from({ length: b - a + 1 }, (_, i) => b - i); // high → low (left → right)

/** Seats of one block, ordered left to right as drawn. */
export function blockSeats(r: RowDef, block: Block): Seat[] {
  return span(r[block]).map((num) => ({ id: seatId(r.row, num), row: r.row, num, tier: tierOf(r.row, block), block }));
}

export const ALL_SEATS: Seat[] = ROWS.flatMap((r) => [
  ...blockSeats(r, "left"),
  ...blockSeats(r, "centre"),
  ...blockSeats(r, "right"),
]);

export const SEAT_BY_ID = new Map(ALL_SEATS.map((s) => [s.id, s]));

export const MAX_LEFT = Math.max(...ROWS.map((r) => r.left[1] - r.left[0] + 1));
export const MAX_CENTRE = Math.max(...ROWS.map((r) => r.centre[1] - r.centre[0] + 1 + (r.reserved ?? 0)));
export const MAX_RIGHT = Math.max(...ROWS.map((r) => r.right[1] - r.right[0] + 1));

// ---- Geometry shared by the flat map and the 3D view (units: one seat width) ----
export const LABEL_W = 1.8;
export const AISLE_W = 1.6;
const HALL_W = MAX_LEFT + MAX_CENTRE + MAX_RIGHT + 2 * AISLE_W;

/** Horizontal centre of every seat as drawn on the map, measured from the hall's centre line (left negative). */
export const SEAT_X: Map<string, number> = (() => {
  const m = new Map<string, number>();
  const x0 = -HALL_W / 2;
  for (const r of ROWS) {
    const L = blockSeats(r, "left");
    const C = blockSeats(r, "centre");
    const R = blockSeats(r, "right");
    // left block hugs the left aisle
    let start = x0 + MAX_LEFT - L.length;
    L.forEach((s, i) => m.set(s.id, start + i + 0.5));
    // centre block is centred; reserved cells sit before its seats
    const cw = C.length + (r.reserved ?? 0);
    start = x0 + MAX_LEFT + AISLE_W + (MAX_CENTRE - cw) / 2 + (r.reserved ?? 0);
    C.forEach((s, i) => m.set(s.id, start + i + 0.5));
    // right block hugs the right aisle
    start = x0 + MAX_LEFT + AISLE_W + MAX_CENTRE + AISLE_W;
    R.forEach((s, i) => m.set(s.id, start + i + 0.5));
  }
  return m;
})();

/** Row order from the stage: A = 0 … AD = 29. */
export const ROW_INDEX = new Map([...ROWS].reverse().map((r, i) => [r.row, i]));

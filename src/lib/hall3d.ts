// Real-world layout of the hall in metres, shared by the 360° renders and the website.
// Axes (three.js style): x to the audience's right… mirrored from the map, y up, z from the stage towards the back.
import { ROWS, SEAT_X, ROW_INDEX, SEAT_BY_ID, ALL_SEATS, type Block } from "./seating";

export const SEAT_W = 0.56;
export const ROW_D = 0.95;
export const RAKE = 0.14;
export const FRONT = 2.8; // stage edge to the VIP row
export const PASSAGE = 1.5;
export const STAGE_W = 22.8; // 75 ft
export const STAGE_D = 13.7; // 45 ft
export const STAGE_H = 1.05;
export const EYE = 1.2;

export function rowZ(row: string) {
  const i = ROW_INDEX.get(row) ?? 0;
  const extra = (i >= ROW_INDEX.get("M")! ? PASSAGE : 0) + (i >= ROW_INDEX.get("V")! ? PASSAGE : 0);
  return FRONT + 1.2 + i * ROW_D + extra;
}
/** Stadium-style rake: rows rise more steeply towards the back. */
export function rowY(row: string) {
  const i = ROW_INDEX.get(row) ?? 0;
  return i * RAKE + i * i * 0.0065;
}
// Standing in the hall facing the stage, the map's right-hand side is on your left.
export const seatX = (id: string) => -(SEAT_X.get(id) ?? 0) * SEAT_W;

export type Viewpoint = { id: string; row: string; block: Block; x: number; y: number; z: number };

const VIEW_ROWS = ["A", "D", "G", "K", "M", "P", "S", "V", "X", "Z", "AA", "AC"];

/** Positions the 360° photos were taken from: the middle of each block in a spread of rows. */
export const VIEWPOINTS: Viewpoint[] = VIEW_ROWS.flatMap((row) =>
  (["left", "centre", "right"] as Block[]).map((block) => {
    const seats = ALL_SEATS.filter((s) => s.row === row && s.block === block);
    const mid = seats[Math.floor(seats.length / 2)];
    return { id: `${row}-${block}`.toLowerCase(), row, block, x: seatX(mid.id), y: rowY(row) + EYE, z: rowZ(row) };
  }),
);

/** The rendered view closest to a seat. */
export function nearestView(seatId: string): Viewpoint {
  const s = SEAT_BY_ID.get(seatId)!;
  const x = seatX(seatId);
  const z = rowZ(s.row);
  let best = VIEWPOINTS[0];
  let bd = Infinity;
  for (const v of VIEWPOINTS) {
    const d = (v.x - x) ** 2 + ((v.z - z) * 1.4) ** 2 + (v.block === s.block ? 0 : 4);
    if (d < bd) {
      bd = d;
      best = v;
    }
  }
  return best;
}

/** Everything Blender needs to build the hall. */
export function exportHall() {
  return {
    seats: ALL_SEATS.map((s) => ({ id: s.id, row: s.row, x: seatX(s.id), y: rowY(s.row), z: rowZ(s.row) })),
    rows: ROWS.map((r) => ({ row: r.row, y: rowY(r.row), z: rowZ(r.row) })),
    viewpoints: VIEWPOINTS,
    consts: { SEAT_W, ROW_D, FRONT, STAGE_W, STAGE_D, STAGE_H },
  };
}

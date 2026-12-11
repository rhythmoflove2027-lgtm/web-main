// Supabase Edge Function: "booking" — seat holds, Razorpay orders, payment verification, webhook and e-tickets.
//
// Deploy:   supabase functions deploy booking --no-verify-jwt
// Secrets:  supabase secrets set RAZORPAY_KEY_ID=… RAZORPAY_KEY_SECRET=… RAZORPAY_WEBHOOK_SECRET=…
//           RESEND_API_KEY=… TICKET_FROM_EMAIL="The Rhythm of Love <tickets@therhythmoflove.in>" SITE_URL=https://therhythmoflove.in
// SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are provided automatically by Supabase.
//
// Routes (all under /functions/v1/booking):
//   GET  /seats             seats that can't be selected right now
//   POST /hold              { seats: string[], previousHold? }      → { holdId, heldUntil }
//   DELETE /hold            { holdId }
//   POST /order             { holdId, buyer: { name, email, phone, gender?, age? } } → Razorpay order
//   POST /verify            Razorpay checkout response → { code }
//   POST /webhook           Razorpay webhook (payment.captured, order.paid)
//   GET  /ticket/:code      e-ticket details

import "jsr:@supabase/functions-js@2/edge-runtime.d.ts";
import { createClient } from "npm:@supabase/supabase-js@2";
import QRCode from "npm:qrcode@1.5.4";

const env = (k: string) => Deno.env.get(k)?.trim() ?? "";
const cfg = {
  razorpayKeyId: env("RAZORPAY_KEY_ID"),
  razorpaySecret: env("RAZORPAY_KEY_SECRET"),
  webhookSecret: env("RAZORPAY_WEBHOOK_SECRET"),
  resendKey: env("RESEND_API_KEY"),
  fromEmail: env("TICKET_FROM_EMAIL") || "The Rhythm of Love <tickets@therhythmoflove.in>",
  siteUrl: env("SITE_URL") || "https://therhythmoflove.in",
};
const enabled = () => !!(cfg.razorpayKeyId && cfg.razorpaySecret);
const db = createClient(env("SUPABASE_URL"), env("SUPABASE_SERVICE_ROLE_KEY"), { auth: { persistSession: false } });

const EVENT = {
  name: "The Rhythm of Love",
  date: "Saturday, 13 February 2027",
  venue: "Kamarajar Arangam, Anna Salai, Teynampet, Chennai 600 006",
  phones: "+91 70928 85379 · +91 88255 54045",
};
const TIER_NAME: Record<string, string> = { diamond: "Diamond", platinum: "Platinum", gold: "Gold", silver: "Silver", classic: "Classic" };
const HOLD_MINUTES = 10;
const MAX_SEATS = 10;
const GST_RATE = 0.18;
const round2 = (n: number) => Math.round(n * 100) / 100;

// ---------------------------------------------------------------- HTTP helpers
const ALLOWED = [cfg.siteUrl, "https://www.therhythmoflove.in", "http://localhost:3210", "http://localhost:3000"];
function cors(req: Request) {
  const origin = req.headers.get("origin") ?? "";
  return {
    "Access-Control-Allow-Origin": ALLOWED.includes(origin) || origin.endsWith(".vercel.app") ? origin : cfg.siteUrl,
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Cache-Control": "no-store",
    Vary: "Origin",
  };
}
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json" } });

// ---------------------------------------------------------------- crypto helpers
const enc = new TextEncoder();
async function hmacHex(secret: string, msg: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = new Uint8Array(await crypto.subtle.sign("HMAC", key, enc.encode(msg)));
  return Array.from(sig, (b) => b.toString(16).padStart(2, "0")).join("");
}
function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}
function ticketCode() {
  const abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return "R" + Array.from(crypto.getRandomValues(new Uint8Array(11)), (b) => abc[b % abc.length]).join("");
}

async function razorpay<T>(path: string, body?: unknown): Promise<T> {
  const res = await fetch(`https://api.razorpay.com/v1${path}`, {
    method: body ? "POST" : "GET",
    headers: { Authorization: "Basic " + btoa(`${cfg.razorpayKeyId}:${cfg.razorpaySecret}`), "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data?.error?.description || `Razorpay error ${res.status}`);
  return data as T;
}

// ---------------------------------------------------------------- order completion + email
type Order = {
  id: string; hold_id: string; seat_ids: string[]; name: string; email: string; phone: string;
  subtotal: number; gst: number; total: number; status: string; ticket_code: string | null; emailed_at: string | null;
};

async function completeOrder(orderId: string, paymentId: string) {
  const { data: status, error } = await db.rpc("confirm_order", { p_order: orderId, p_payment: paymentId, p_code: ticketCode() });
  if (error) throw new Error(error.message);
  const { data: order } = await db.from("orders").select("*").eq("id", orderId).single<Order>();
  if (order && status === "paid" && !order.emailed_at) {
    try {
      if (await sendTicketEmail(order)) await db.from("orders").update({ emailed_at: new Date().toISOString() }).eq("id", orderId);
    } catch (e) {
      console.error("ticket email failed", e);
    }
  }
  return order;
}

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
const money = (n: number) => "₹" + Number(n).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

async function seatSummary(ids: string[]) {
  const { data } = await db.from("seats").select("id, tier").in("id", ids);
  const groups = new Map<string, string[]>();
  for (const s of data ?? []) {
    const t = TIER_NAME[s.tier] ?? "Seat";
    groups.set(t, [...(groups.get(t) ?? []), s.id.replace("-", "")]);
  }
  return [...groups].map(([t, seats]) => `${t}: ${seats.join(", ")}`).join(" · ");
}

async function sendTicketEmail(o: Order) {
  if (!cfg.resendKey || !o.ticket_code) return false;
  const url = `${cfg.siteUrl}/ticket/${o.ticket_code}`;
  const qr = (await QRCode.toDataURL(url, { width: 480, margin: 1, color: { dark: "#1a0826", light: "#ffffff" } })).split(",")[1];
  const seats = await seatSummary(o.seat_ids);
  const html = `<!doctype html><html><body style="margin:0;background:#12061c;font-family:Arial,Helvetica,sans-serif;color:#f5ecff">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#12061c;padding:24px 0"><tr><td align="center">
<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#1e0b2e;border:1px solid #5a3a20;border-radius:16px">
<tr><td style="padding:28px 28px 8px;text-align:center">
<div style="font-size:12px;letter-spacing:4px;color:#f6c25a;text-transform:uppercase">Your e-ticket</div>
<h1 style="margin:10px 0 4px;font-family:Georgia,serif;font-weight:normal;font-size:30px;color:#fff">${EVENT.name}</h1>
<div style="font-size:14px;color:#d9c7ea">${EVENT.date} · 6:00 PM onwards</div>
<div style="font-size:14px;color:#d9c7ea">${EVENT.venue}</div></td></tr>
<tr><td align="center" style="padding:20px"><img src="cid:ticket-qr" width="220" height="220" alt="Ticket QR code" style="display:block;border-radius:12px;background:#fff;padding:8px"/>
<div style="margin-top:10px;font-size:13px;letter-spacing:3px;color:#f6c25a">${o.ticket_code}</div></td></tr>
<tr><td style="padding:0 28px 8px"><table role="presentation" width="100%" style="font-size:14px;color:#f5ecff;border-top:1px solid #3a2550">
<tr><td style="padding:10px 0;color:#bba6cf">Name</td><td align="right" style="padding:10px 0">${esc(o.name)}</td></tr>
<tr><td style="padding:10px 0;color:#bba6cf">Seats (${o.seat_ids.length})</td><td align="right" style="padding:10px 0">${esc(seats)}</td></tr>
<tr><td style="padding:10px 0;color:#bba6cf">Amount paid</td><td align="right" style="padding:10px 0">${money(o.total)} <span style="color:#bba6cf;font-size:12px">(incl. ${money(o.gst)} GST)</span></td></tr>
</table></td></tr>
<tr><td align="center" style="padding:10px 28px 28px"><a href="${url}" style="display:inline-block;background:#f6c25a;color:#2a1405;text-decoration:none;font-weight:bold;padding:13px 26px;border-radius:999px">View ticket online</a>
<p style="font-size:12px;color:#a893bd;line-height:1.6;margin:18px 0 0">Show this QR code at the entrance. Each seat admits one person.<br/>Help: ${EVENT.phones}</p></td></tr>
</table></td></tr></table></body></html>`;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${cfg.resendKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: cfg.fromEmail,
      to: [o.email],
      subject: `Your tickets: ${EVENT.name} · ${EVENT.date}`,
      html,
      attachments: [{ filename: "ticket-qr.png", content: qr, content_id: "ticket-qr" }],
    }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${await res.text()}`);
  return true;
}

// ---------------------------------------------------------------- routes
const clean = (v: unknown, max = 120) => (typeof v === "string" ? v.trim().slice(0, max) : "");

async function seats() {
  if (!enabled()) return json({ enabled: false, taken: [] });
  const now = new Date().toISOString();
  const { data, error } = await db
    .from("seats")
    .select("id")
    .or(`status.eq.booked,status.eq.blocked,and(status.eq.held,held_until.gt.${now})`)
    .limit(5000);
  if (error) return json({ enabled: true, taken: [], error: "Could not load seats" }, 500);
  return json({ enabled: true, taken: data.map((s) => s.id) });
}

async function hold(req: Request) {
  if (!enabled()) return json({ error: "Booking is not open yet." }, 503);
  const body = await req.json().catch(() => null);
  const ids: unknown = body?.seats;
  if (!Array.isArray(ids) || !ids.length || ids.length > MAX_SEATS || new Set(ids).size !== ids.length ||
      !ids.every((s) => typeof s === "string" && /^[A-Z]{1,2}-\d{1,2}$/.test(s)))
    return json({ error: `Choose between 1 and ${MAX_SEATS} seats.` }, 400);
  if (typeof body?.previousHold === "string") await db.rpc("release_hold", { p_hold: body.previousHold });
  const { data, error } = await db.rpc("hold_seats", { p_seat_ids: ids, p_minutes: HOLD_MINUTES });
  if (error) {
    if (error.message.includes("SEATS_TAKEN")) return json({ error: "Sorry, one or more of those seats was just taken. Please choose again." }, 409);
    return json({ error: "Could not hold the seats. Please try again." }, 500);
  }
  const row = Array.isArray(data) ? data[0] : data;
  return json({ holdId: row.hold_id, heldUntil: row.held_until });
}

async function release(req: Request) {
  const body = await req.json().catch(() => null);
  if (typeof body?.holdId === "string") await db.rpc("release_hold", { p_hold: body.holdId });
  return json({ ok: true });
}

async function order(req: Request) {
  if (!enabled()) return json({ error: "Booking is not open yet." }, 503);
  const body = await req.json().catch(() => null);
  const holdId = clean(body?.holdId, 64);
  const name = clean(body?.buyer?.name, 80);
  const email = clean(body?.buyer?.email, 120).toLowerCase();
  const phone = clean(body?.buyer?.phone, 20).replace(/[^\d+]/g, "");
  const gender = clean(body?.buyer?.gender, 20) || null;
  const ageNum = Number(body?.buyer?.age);
  const age = Number.isFinite(ageNum) && ageNum > 0 && ageNum < 120 ? Math.round(ageNum) : null;

  if (!holdId) return json({ error: "Your seat hold is missing. Please select seats again." }, 400);
  if (name.length < 2) return json({ error: "Please enter your full name." }, 400);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: "Please enter a valid email address." }, 400);
  if (!/^(\+?91)?[6-9]\d{9}$/.test(phone)) return json({ error: "Please enter a valid 10-digit mobile number." }, 400);

  const { data: held, error } = await db.from("seats").select("id, price")
    .eq("hold_id", holdId).eq("status", "held").gt("held_until", new Date().toISOString());
  if (error) return json({ error: "Could not check your seats. Please try again." }, 500);
  if (!held?.length) return json({ error: "Your 10-minute hold has expired. Please select seats again." }, 410);

  const subtotal = held.reduce((n, s) => n + s.price, 0);
  const gst = round2(subtotal * GST_RATE);
  const total = round2(subtotal + gst);
  const seatIds = held.map((s) => s.id);

  const { data: o, error: oerr } = await db.from("orders")
    .insert({ hold_id: holdId, seat_ids: seatIds, name, email, phone, gender, age, subtotal, gst, total })
    .select("id").single();
  if (oerr || !o) return json({ error: "Could not create your order. Please try again." }, 500);

  let rz: { id: string; amount: number };
  try {
    rz = await razorpay("/orders", {
      amount: Math.round(total * 100),
      currency: "INR",
      receipt: o.id.slice(0, 40),
      notes: { order_id: o.id, seats: seatIds.join(" ") },
    });
  } catch (e) {
    console.error(e);
    await db.from("orders").update({ status: "failed" }).eq("id", o.id);
    return json({ error: "Payment could not be started. Please try again." }, 502);
  }
  await db.from("orders").update({ razorpay_order_id: rz.id }).eq("id", o.id);
  await db.rpc("extend_hold", { p_hold: holdId, p_minutes: 15 });

  return json({
    orderId: o.id, razorpayOrderId: rz.id, amount: rz.amount, keyId: cfg.razorpayKeyId,
    subtotal, gst, total, prefill: { name, email, contact: phone },
  });
}

async function verify(req: Request) {
  if (!enabled()) return json({ error: "Booking is not open yet." }, 503);
  const b = await req.json().catch(() => null);
  const orderId = String(b?.razorpay_order_id ?? "");
  const paymentId = String(b?.razorpay_payment_id ?? "");
  const signature = String(b?.razorpay_signature ?? "");
  if (!orderId || !paymentId || !signature) return json({ error: "Missing payment details." }, 400);
  if (!safeEqual(await hmacHex(cfg.razorpaySecret, `${orderId}|${paymentId}`), signature))
    return json({ error: "Payment could not be verified." }, 400);

  const { data: o } = await db.from("orders").select("id").eq("razorpay_order_id", orderId).single();
  if (!o) return json({ error: "Order not found." }, 404);
  const done = await completeOrder(o.id, paymentId);
  if (!done) return json({ error: "Order not found." }, 404);
  if (done.status === "conflict")
    return json({ status: "conflict", error: "Payment received, but a seat was no longer available. We will refund you in full or call you to arrange seats." }, 409);
  return json({ status: done.status, code: done.ticket_code });
}

async function webhook(req: Request) {
  if (!enabled() || !cfg.webhookSecret) return json({ ok: false }, 503);
  const raw = await req.text();
  const sig = req.headers.get("x-razorpay-signature") ?? "";
  if (!safeEqual(await hmacHex(cfg.webhookSecret, raw), sig)) return json({ ok: false }, 400);
  const evt = JSON.parse(raw);
  const pay = evt?.payload?.payment?.entity;
  if (!["payment.captured", "order.paid"].includes(evt?.event) || !pay?.order_id) return json({ ok: true });
  const { data: o } = await db.from("orders").select("id").eq("razorpay_order_id", pay.order_id).single();
  if (o) await completeOrder(o.id, pay.id);
  return json({ ok: true });
}

async function ticket(code: string) {
  if (!/^R[A-Z0-9]{11}$/.test(code)) return json({ error: "Ticket not found." }, 404);
  const { data } = await db.from("orders")
    .select("name, seat_ids, subtotal, gst, total, status, ticket_code, paid_at, checked_in_at")
    .eq("ticket_code", code).single();
  if (!data || data.status !== "paid") return json({ error: "Ticket not found." }, 404);
  return json(data);
}

async function route(req: Request): Promise<Response> {
  const path = new URL(req.url).pathname.replace(/^.*\/booking/, "") || "/";
  try {
    if (req.method === "GET" && path === "/seats") return await seats();
    if (req.method === "POST" && path === "/hold") return await hold(req);
    if (req.method === "DELETE" && path === "/hold") return await release(req);
    if (req.method === "POST" && path === "/order") return await order(req);
    if (req.method === "POST" && path === "/verify") return await verify(req);
    if (req.method === "POST" && path === "/webhook") return await webhook(req);
    const t = path.match(/^\/ticket\/([A-Za-z0-9]+)$/);
    if (req.method === "GET" && t) return await ticket(t[1]);
    return json({ error: "Not found" }, 404);
  } catch (e) {
    console.error(e);
    return json({ error: "Something went wrong. Please try again." }, 500);
  }
}

Deno.serve(async (req) => {
  const headers = cors(req);
  if (req.method === "OPTIONS") return new Response("ok", { headers });
  const res = await route(req);
  for (const [k, v] of Object.entries(headers)) res.headers.set(k, v);
  return res;
});

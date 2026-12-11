-- The Rhythm of Love — ticketing schema (run once in Supabase → SQL Editor, then run seed.sql)

create extension if not exists pgcrypto;

create table if not exists seats (
  id          text primary key,              -- e.g. "L-25"
  row         text not null,
  num         int  not null,
  tier        text not null,                 -- diamond | platinum | gold | silver | classic
  price       int  not null,                 -- rupees, before GST
  status      text not null default 'available'
              check (status in ('available', 'held', 'booked', 'blocked')),
  hold_id     uuid,
  held_until  timestamptz,
  order_id    uuid
);
create index if not exists seats_hold_idx on seats (hold_id);
create index if not exists seats_status_idx on seats (status);

create table if not exists orders (
  id                   uuid primary key default gen_random_uuid(),
  hold_id              uuid not null,
  seat_ids             text[] not null,
  name                 text not null,
  email                text not null,
  phone                text not null,
  gender               text,
  age                  int,
  subtotal             numeric(10,2) not null,
  gst                  numeric(10,2) not null,
  total                numeric(10,2) not null,
  status               text not null default 'pending'
                       check (status in ('pending', 'paid', 'conflict', 'failed', 'refunded')),
  razorpay_order_id    text unique,
  razorpay_payment_id  text,
  ticket_code          text unique,
  created_at           timestamptz not null default now(),
  paid_at              timestamptz,
  emailed_at           timestamptz,
  checked_in_at        timestamptz
);
create index if not exists orders_status_idx on orders (status);

-- Only the website's server (service-role key) may read or write. No public policies.
alter table seats  enable row level security;
alter table orders enable row level security;

-- Hold seats for a few minutes. All-or-nothing: if any seat is taken, nothing is held.
create or replace function hold_seats(p_seat_ids text[], p_minutes int default 10)
returns table (hold_id uuid, held_until timestamptz)
language plpgsql security definer set search_path = public as $$
declare
  h uuid := gen_random_uuid();
  u timestamptz := now() + make_interval(mins => p_minutes);
  want int := coalesce(array_length(p_seat_ids, 1), 0);
  got int;
begin
  if want = 0 or want > 10 then
    raise exception 'INVALID_COUNT';
  end if;
  update seats s set status = 'held', hold_id = h, held_until = u
   where s.id = any (p_seat_ids)
     and (s.status = 'available' or (s.status = 'held' and s.held_until < now()));
  get diagnostics got = row_count;
  if got <> want then
    raise exception 'SEATS_TAKEN';
  end if;
  return query select h, u;
end $$;

create or replace function release_hold(p_hold uuid)
returns void language sql security definer set search_path = public as $$
  update seats set status = 'available', hold_id = null, held_until = null
   where hold_id = p_hold and status = 'held';
$$;

-- Keep a hold alive while the buyer is paying.
create or replace function extend_hold(p_hold uuid, p_minutes int)
returns int language plpgsql security definer set search_path = public as $$
declare n int;
begin
  update seats set held_until = greatest(held_until, now() + make_interval(mins => p_minutes))
   where hold_id = p_hold and status = 'held' and held_until > now();
  get diagnostics n = row_count;
  return n;
end $$;

-- Mark an order paid and its seats booked. Safe to call more than once.
-- Returns the order's final status: 'paid', or 'conflict' if a seat was lost (needs a refund).
create or replace function confirm_order(p_order uuid, p_payment text, p_code text)
returns text language plpgsql security definer set search_path = public as $$
declare
  o orders%rowtype;
  n int;
begin
  select * into o from orders where id = p_order for update;
  if not found then raise exception 'NO_ORDER'; end if;
  if o.status in ('paid', 'conflict') then return o.status; end if;

  update seats s set status = 'booked', order_id = o.id, held_until = null
   where s.id = any (o.seat_ids)
     and (s.hold_id = o.hold_id or s.status = 'available' or (s.status = 'held' and s.held_until < now()));
  get diagnostics n = row_count;

  update orders set
    status = case when n = array_length(o.seat_ids, 1) then 'paid' else 'conflict' end,
    razorpay_payment_id = p_payment,
    paid_at = now(),
    ticket_code = coalesce(ticket_code, p_code)
  where id = o.id;

  return case when n = array_length(o.seat_ids, 1) then 'paid' else 'conflict' end;
end $$;

revoke all on function hold_seats(text[], int), release_hold(uuid), extend_hold(uuid, int), confirm_order(uuid, text, text) from public, anon, authenticated;

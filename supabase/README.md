# Booking backend (Supabase)

Everything that touches money or secrets runs here. The website only calls the `booking` Edge Function.

## 1. Database
Supabase Dashboard → **SQL Editor**: run `schema.sql`, then `seed.sql` (1,443 seats + 16 blocked VIP seats).

## 2. Secrets
Dashboard → **Edge Functions → Secrets** (or `supabase secrets set NAME=value`):

| Name | Value |
| --- | --- |
| `RAZORPAY_KEY_ID` | `rzp_test_…` (then `rzp_live_…` when live) |
| `RAZORPAY_KEY_SECRET` | from Razorpay → API Keys |
| `RAZORPAY_WEBHOOK_SECRET` | the secret you type when creating the webhook |
| `RESEND_API_KEY` | from resend.com (ticket emails) |
| `TICKET_FROM_EMAIL` | `The Rhythm of Love <tickets@therhythmoflove.in>` |
| `SITE_URL` | `https://therhythmoflove.in` |

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are provided automatically.

## 3. Deploy the function
```
npx supabase login
npx supabase link --project-ref <project-ref>
npx supabase functions deploy booking --no-verify-jwt
```
(Or Dashboard → Edge Functions → Deploy new function → name `booking`, paste `functions/booking/index.ts`, and turn **Verify JWT** off.)

## 4. Point the website at it
Set `SUPABASE_PROJECT_URL` in `src/lib/booking-api.ts` to `https://<project-ref>.supabase.co`.

## 5. Razorpay webhook
Razorpay → Settings → Webhooks → Add: URL `https://<project-ref>.supabase.co/functions/v1/booking/webhook`,
events `payment.captured` and `order.paid`, and the same secret as `RAZORPAY_WEBHOOK_SECRET`.

// Address of the Supabase Edge Function that runs bookings and payments.
// It is public (not a secret). All secret keys live in Supabase → Edge Functions → Secrets.
export const SUPABASE_PROJECT_URL = "https://vfbdjcajdyfesjfiyqyb.supabase.co";

export const BOOKING_API = (process.env.NEXT_PUBLIC_BOOKING_API || `${SUPABASE_PROJECT_URL}/functions/v1/booking`).replace(/\/$/, "");
export const bookingConfigured = !BOOKING_API.includes("YOUR-PROJECT-REF");

export const api = (path: string) => `${BOOKING_API}${path}`;

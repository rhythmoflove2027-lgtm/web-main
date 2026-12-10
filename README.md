<p align="center">
  <img src="public/images/logo-rhythm-of-love.webp" alt="The Rhythm of Love" width="420" />
</p>

<h3 align="center">A Grand Live Musical Concert</h3>

<p align="center">
  <b>Saturday, 13 February 2027 · 6:00 PM onwards</b><br />
  Kamarajar Arangam, Teynampet, Chennai<br />
  Presented by <b>SJ Studioz × Beyond Box</b>
</p>

<p align="center">
  <a href="https://therhythmoflove.in"><b>therhythmoflove.in</b></a>
</p>

---

The official website and ticketing platform for **The Rhythm of Love**, a Valentine's Week concert featuring
Priyanka N.K., Priya Jerson, Sridhar Sena, Ajay Krishna, Bharath K. Rajesh and Srinidhi.

## Features

**Live now**

- Animated hero with the lineup, event facts and a scrolling artist strip
- Artists gallery, venue section with map and directions, and FAQ
- Seating overview of the hall with all five ticket categories and prices
- WhatsApp chat button and click-to-call help numbers
- Fully responsive (phone, tablet, desktop) with reduced-motion support

**In progress**

- Interactive seat map for all 1,444 seats with a 10-minute seat hold
- Up to 10 seats per booking
- Razorpay checkout with 18% GST shown before payment
- E-ticket with QR code sent by email (WhatsApp planned)
- Admin dashboard for bookings and entry check-in

## Ticket categories

| Category | Price (+ GST) | Seats |
| --- | --- | --- |
| Diamond | ₹2,499 | Rows A – L, centre block |
| Platinum | ₹1,999 | Rows A – L, side blocks |
| Gold | ₹1,499 | Rows M – U |
| Silver | ₹999 | Rows V – Z |
| Classic | ₹499 | Rows AA – AD |

The 16-seat VIP row is not sold online.

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router) with React 19 and TypeScript
- Tailwind CSS 4 plus custom CSS
- GSAP + ScrollTrigger and Lenis for animation and smooth scrolling
- Hosted on [Vercel](https://vercel.com); Supabase and Razorpay are planned for booking and payments

## Getting started

Requires Node.js 20 or later.

```bash
npm install
npm run dev
```

Then open [http://localhost:3000](http://localhost:3000).

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the local development server |
| `npm run build` | Build for production |
| `npm run start` | Run the production build locally |
| `npm run lint` | Check the code with ESLint |

## Project structure

```
src/
  app/
    page.tsx          Home page
    book/             Booking page (seat map coming soon)
    layout.tsx        Fonts, metadata, navigation, WhatsApp button
    globals.css       Site styles
    icon.png          Browser tab icon
  components/         Hero, Artists, Tickets, Venue, FAQ, footer and shared UI
  lib/event.ts        Event details, artists and ticket prices (edit here)
public/images/        Logos, artist photos and background artwork
scripts/              Image-processing helpers (sharp)
```

Event details such as the date, venue, phone numbers, artists and prices live in one place:
[`src/lib/event.ts`](src/lib/event.ts). Change them there and the whole site updates.

## Deployment

The site deploys automatically to Vercel. Every push to `main` goes live on
[therhythmoflove.in](https://therhythmoflove.in) within a couple of minutes.

Secrets such as Razorpay and Supabase keys belong in Vercel's **Environment Variables**, never in this
repository. `.env*` files are already ignored by git.

## Contact

For tickets and help: **+91 70928 85379** · **+91 88255 54045**

---

<p align="center">© 2027 The Rhythm of Love. All rights reserved.</p>

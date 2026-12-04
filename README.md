# SJ STUDIOZ: website and ticketing platform (prototype)

A working front-end prototype covering all seven requirements in the SJ STUDIOZ brief. **THE RHYTHM OF LOVE** (13 Feb 2027, Kamarajar Arangam, Chennai) is the first event set up on it.

## Run it

Open `index.html` in Chrome or Edge. Nothing needs installing.
For phone testing on the same Wi-Fi, serve the folder with `npx serve .` and open the network URL it prints.

| Page | What it is |
|---|---|
| `index.html` | Corporate site: animated logo intro, hero, studio, services, featured event, partners, enquiry form |
| `event-rhythm-of-love.html` | Event landing page: countdown, co-presenter, ticket tiers, venue map, FAQ, SEO event schema |
| `book.html` | Seat map, then customer details, then payment, then QR e-tickets |
| `ticket.html` | "Find my ticket" by booking ID or mobile number |
| `admin.html` | Organiser dashboard: live sales, bookings, gate check-in scanner, customer database with CSV export. Prototype passcode: `sjstudioz` |

To demo the dashboard, click **Load sample data**. It adds about 140 bookings, all labelled "(sample)". **Reset** clears them.

## Requirement coverage

1. **Corporate website:** `index.html`
2. **Event and promo landing pages:** `event-rhythm-of-love.html`. Copy it to add a new event, and track campaigns with `?utm_source=instagram` links (the dashboard reports by channel).
3. **Online booking and seat selection:** `book.html`. Seats are held for 10 minutes, with a maximum of 10 per order, and the map updates live.
4. **Payment gateway:** a test-mode placeholder modal in `assets/js/booking.js` (`openPay`). The real gateway goes there.
5. **QR tickets and entry:** one QR per seat. `admin.html → Gate check-in` uses the phone camera, a USB scanner gun or manual code entry, and flags valid, already-used and invalid tickets.
6. **Admin dashboard and real-time reports:** KPIs, revenue per day, sales by tier, sales by channel, and a live booking feed.
7. **Customer database and marketing:** de-duplicated customers, a marketing opt-in captured at checkout, and CSV export for WhatsApp/email tools.

## Design system: Luxury Editorial + Cinematic Concert

- **Colours** (in `assets/css/style.css` `:root`): background charcoal `#0e0d0c`, champagne gold `#c8a96a`, warm cream `#f3ece0`, ink `#191512`.
- **Fonts:** Cormorant Garamond for headings (italic for emphasis), Inter for body text, IBM Plex Mono for small data such as the countdown.
- **Section rhythm (all dark):** add `sec-dark` (charcoal `#0e0d0c`) or `sec-cream` (lifted charcoal `#161412`, the alternate dark tone; the class name is kept for compatibility) to a `<section>`, so neighbouring sections read as separate while the whole site stays in dark mode.
- **Heartbeat:** the title "The Rhythm of Love" has a champagne heart (`.hb`) that beats with a "lub-dub" pulse at 76 BPM, the same tempo as the music loop, plus an ECG trace line (`.hb-ecg`) beneath it. Both are on the home hero, the event page and the intro.
- **Motion:** slow fades, gentle slide-ins and slow image zooms, with quiet hover transitions (underlines, fills, slight shifts). No glows or neon.
- **Theme layer:** `assets/css/theme.css` loads last on every page and holds the overrides.

## Home hero

The first screen (`assets/css/hero2.css`) is an editorial layout on a restrained dark background, with one soft static light. There is no invented imagery. The headline, event details and the original poster (unaltered, in a thin champagne frame) carry the page. The small red heart and a short heartbeat line are the only decorative elements.

**Current photo:** `assets/img/hero-stage.jpg` / `.webp` is ["Singer Singing on Stage Beside Guitar Player and Bass Player"](https://www.pexels.com/photo/singer-singing-on-stage-beside-guitar-player-and-bass-player-167636/) by Thibault Trillet on Pexels (free Pexels licence). Real concert photograph; cool stage light regraded to gold in CSS. The band is not performing at this concert, so replace it with an SJ STUDIOZ or Beyond Box show photo before launch.

**To change the photograph:** save a genuine stage photo you have rights to as `assets/img/hero-stage.jpg`, then change the hero line in `index.html` to `<section class="rl-hero has-photo" id="top">`. The photo is darkened automatically so the text and poster stay readable.
## Home page: THE RHYTHM OF LOVE × SJ STUDIOZ

`index.html` leads with the concert, and the SJ STUDIOZ studio sections follow below it. The motion engine is `assets/js/love.js`:

- **Intro:** SJ STUDIOZ logo, then "presents", then a heartbeat, then the "The Rhythm of Love" title, then the curtains open.
- **Hero visualizer** (canvas): a ring of sound bars, pulse rings, stage beams, flowing waves and rising hearts, all driven by a 76 BPM beat. The title letters bounce on the beat and the heart that replaces the "O" in LOVE pulses with it.
- **"Feel the rhythm" button:** plays a romantic loop (Cmaj7 – Am7 – Fmaj7 – G6, with kick, snaps and bell melody) generated live with WebAudio, so there are no audio files. The visualizer then follows the real audio. It is off by default and pauses when the tab is hidden.
- **Scroll story:** a pinned section where a heartbeat line draws itself and morphs into a music wave while four lines of text change as you scroll.
- **Other effects:** marquees that skew with scroll speed, a 3D poster that rotates with scroll, animated ticket cards, heartbeat-line section dividers, and a trail of hearts behind the cursor.

## Motion graphics (shared)

All motion is plain CSS and canvas, with no libraries. It switches off automatically for visitors who set "reduce motion" on their device.

- Cinematic logo intro: curtain split, light beam, flare. Plays once per visit and can be skipped.
- Sweeping stage spotlights, a perspective stage floor, and gold dust particles that move away from the cursor.
- Floating hearts and sparkles, light rays, a heartbeat icon, an equalizer, and a shimmering gradient title on the event page.
- Character-by-character headline reveal, scroll reveals, parallax, 3D tilt cards and magnetic buttons.
- Flip-card countdown, seats animating in row by row, a confetti burst and drawn check mark on booking, and shimmering e-tickets.
- Dashboard: bars that grow in, KPI flash on each new sale, and a scanner laser line.

## Before tickets go on sale (must change)

The prototype keeps all data **in the browser (localStorage)**. That is fine for demos and sign-off, but not for real sales. Going live needs:

| Item | Where | What to do |
|---|---|---|
| Backend and database | `assets/js/platform.js` → `Store` | Replace each `Store` method with an API call to a server (for example Node.js with PostgreSQL). Seat holds must be atomic on the server so two people can't buy the same seat. |
| Payment gateway | `booking.js → openPay / pay-go` | Use Razorpay, Cashfree or PhonePe PG. Create the order on the server, verify the payment signature and webhook on the server, and only then issue tickets. |
| Ticket security | `platform.js → makeTicketCode` | Sign the QR payload on the server (HMAC-SHA256). The scanner verifies it and marks the ticket used in a single transaction. |
| Staff login | `admin.js → PASS` | Replace with real staff accounts (roles such as owner, box office and gate staff), server-side sessions and 2FA. |
| Seat layout | `platform.js → EVENT.layout` | Enter Kamarajar Arangam's actual seating chart. The current layout of about 950 seats is a placeholder. |
| Prices and show time | `platform.js → EVENT.tiers / date` | Prices are samples. The countdown targets 6:00 PM IST, which is a placeholder until the time is confirmed. |
| Ticket delivery | new | SMS or WhatsApp (for example Gupshup or Interakt) and email (for example Amazon SES) after payment. |
| Legal pages | footer | Terms, privacy policy (DPDP Act 2023), and refund policy. Also add GST invoicing. |
| Hosting | n/a | Static pages on a CDN, the API on a managed server, a domain with HTTPS, and load testing before the on-sale date. |

## Files

```
index.html  event-rhythm-of-love.html  book.html  ticket.html  admin.html
assets/css/  style.css (global + motion) · event.css · booking.css · admin.css
assets/js/   main.js (UI + motion) · platform.js (event config + data store)
             booking.js · tickets.js · admin.js
assets/img/  SJ STUDIOZ logos (gold / colour / white / red), Beyond Box logo, event poster
```

External resources: Google Fonts (Bebas Neue, Inter, Great Vibes), `qrcode-generator` from jsDelivr for QR images, and a Google Maps embed.

## Editorial redesign (home page body)

Below the hero, the home page uses `assets/css/editorial.css` (loaded on every page): numbered chapters (01 The concert, 02 Tickets, 03 How it works, 04 The studio, 05 Contact), ruled programme lists, a full-width photo interlude and a services index. Type: Clash Display for headlines, Cormorant Garamond italic for accents, IBM Plex Mono for labels, Inter for body. The hero title artwork (`.rl-title.gig`) is not affected.

Interlude photo: `assets/img/crowd-wide.jpg` / `.webp` is ["Crowd watching a vibrant concert stage with bright lights"](https://unsplash.com/photos/crowd-watching-a-vibrant-concert-stage-with-bright-lights-bo8XlhXNrE8) by Howen on Unsplash (free Unsplash License), toned to warm gold in CSS and credited on the page.

## Velvet Noir theme (current home page)

`assets/css/lux.css` + `assets/js/lux.js` load last on `index.html` (body class `lx`): onyx black, champagne-gold foil, ruby accents. Fonts: **Fraunces** (soft/wonky display serif), **Archivo** (wide labels, body), **Archivo Black** (sticker tiles). Motion: heart-shaped equalizer in the nav (beats at 76 BPM), hero spotlights + sparkles + stage-light video, patch cards whose colour panel tilts out on hover, video run-of-show cards, a full-bleed video interlude with a pause button, tilted sticker tiles on the tier marquee, and confetti on booking buttons. Videos only play while on screen and are off for "reduce motion" visitors.

Videos in `assets/video/` are free Mixkit stock clips (Mixkit free licence): "Lights on a music stage" (11942), "Crowd jumping at the concert" (14084), "Colored spotlights in a stage" (32591), "Shot of crowd jumping and waving arms at a show" (48504), "Flashing lights stage" (18113). They are not from this event; swap in real SJ STUDIOZ footage when available (keep the same file names, or update the `<video>` tags in `index.html`).

## Home page body: concert style

Everything below the hero uses `assets/css/concert.css`, with full-bleed concert photography, a six-artist line-up and stage-light accents. The photos in `assets/img/concert/` are free Pexels and Unsplash photos: Luis Quintero (beams), Benjamin Farren (hands), Pexels 10063270 (phones), Howen (crowd) and Thibault Trillet (band). They are not from this event, so replace them with real SJ STUDIOZ show photos when available.
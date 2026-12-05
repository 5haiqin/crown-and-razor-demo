# Crown & Razor: Men's Grooming Studio

A mobile-first luxury barbershop website with a 3-step booking flow, built with
Vite, React, TypeScript, Tailwind CSS, Framer Motion and Lucide icons.

## Quick start

You need **Node.js 20.19+ or 22.12+** ([download the LTS version](https://nodejs.org)).

- **Windows:** double-click `start-local.bat`
- **macOS / Linux:** run `./start-local.sh` in a terminal (or `bash start-local.sh`)

The first run installs the dependencies (about a minute). Then open the
**Local** URL it prints (usually http://localhost:5173). The **Network** URL
opens the site on a phone connected to the same Wi-Fi.

To do it by hand instead:

```bash
npm install
npm run dev
```

| Command           | What it does                                     |
| ----------------- | ------------------------------------------------ |
| `npm run dev`     | Development server with instant reload           |
| `npm run build`   | Type-checks, then builds the production site into `dist/` |
| `npm run preview` | Serves the production build locally              |
| `npm run lint`    | Lints the code with oxlint                       |

## Swap in the real client (about 5 minutes)

Every business detail lives in **`src/data/shopConfig.ts`**. It is fully typed,
so a typo or a missing field shows up as an error when you run the build.

1. `brand`, `hero`: name, tagline, headline, button labels and hero photo.
   Words wrapped in `*asterisks*` render in italic gold.
2. `contact`: phone (display and dial formats), WhatsApp number (country code
   and digits only, e.g. `919832100412`), greeting message, Instagram URL
   (leave it empty to hide the icon).
3. `address`: address lines, Google Maps link and the labels on the drawn map.
4. `hours`: opening and closing times (24-hour), closed weekdays
   (0 = Sunday … 6 = Saturday) and the timezone.
5. `rating`: Google score, review count and link.
6. `categories`, `services`, `featuredImage`: names, prices (whole ₹),
   durations (minutes) and the featured combo.
7. `barbers`: photo, name, specialty, years of experience and signature work.
8. `booking`: slot times per period, how many slots show as booked or fast
   filling, how many days ahead guests can book, UPI ID or QR image, and the
   booking ID prefix.
9. `stats`, `perks`, `lookbook`, `reviews`, `seo`.

The page title, meta description, social preview tags and Google "BarberShop"
structured data are generated from this file when you build.

**Photos:** `images.unsplash.com` links are resized automatically for each
screen. To use the client's own photos, put them in `public/images/` and
reference them as `'images/hero.jpg'`. If any photo fails to load, a dark-gold
fallback is shown instead.

## Before going live

Everything in `shopConfig.ts` is demo data. Replace all of it, especially:

- **`reviews`**: sample text. Paste the client's real Google reviews, because
  each card shows a "Verified Google Review" badge.
- **`rating`**: the client's actual score and review count.
- **`booking.upiId`** (or `upiQrImage`): a placeholder, not a real UPI ID.
- **`contact`** and **`address`**: phone, WhatsApp, Maps link and Instagram.

## How booking works

The booking flow runs entirely in the browser; there is no server or database.

- Slot availability is simulated. Each day a fixed set of slots shows as booked
  or fast filling (the same for every visitor), past slots are hidden, and
  closed days are disabled. Times always use the studio's timezone (IST),
  whatever the visitor's phone is set to.
- On confirmation the guest gets a VIP pass with a booking ID.
  **Send Pass on WhatsApp** opens a chat with the studio, prefilled with the
  booking details: that message is the actual booking request.
  **Add to Calendar** downloads an `.ics` event.
- To take bookings in a real system later, replace `createBooking()` in
  `src/lib/createBooking.ts` with a call to your booking API.

## Deploy

Run `npm run build` and upload the contents of `dist/` to any static host
(Netlify, Vercel, Cloudflare Pages, GitHub Pages or shared cPanel hosting).
Asset paths are relative, so the site also works from a sub-folder.

## Project structure

```text
src/
  data/shopConfig.ts     all business content: the file to edit
  components/sections/   hero, menu, lookbook, barbers, reviews, location
  components/booking/    booking sheet steps, VIP pass, confirmation
  components/layout/     top bar, mobile booking bar, footer
  components/ui/         buttons, tilt cards, images with fallbacks, icons
  context/ hooks/        booking state, studio clock, history and focus helpers
  lib/                   slot engine, booking logic, formatting
public/                  favicon and touch icon (add an images/ folder here)
```

Animations respect the visitor's "reduce motion" setting, the booking sheet
and lookbook close with the phone's Back button, and the layout was checked at
375–430 px and on desktop: no horizontal scrolling and touch targets of at
least 44 px.

# Soltan Rent

A booking website and admin panel for a men's wedding-outfit rental shop in Morocco: suits, tuxedos and traditional outfits for the groom and his family.

Customers browse the collection, pick their wedding date, see which sizes are free for that date and send a booking request, which also opens WhatsApp with a pre-filled message. The shop owner confirms requests in an Arabic admin panel. Confirming assigns a physical piece automatically, and the system makes sure the same piece can't be rented twice at the same time.

There is no online payment: the customer comes in for the fitting and pays in the shop.

## Features

### Public site (French and Arabic, right-to-left)

- Home page with hero, collections, wedding packs, featured outfits, "how it works", a photo gallery and contact details with a map.
- Collection pages filtered by category, plus a page for each outfit and each pack with photos, price, deposit and what's included.
- **Live size availability:** after choosing the wedding date, each size shows *Libre* or *Réservée* for that date.
- A booking form, protected against spam, that saves the request and then offers a WhatsApp button with the message written in Darija.
- Responsive from phone to desktop, with a dark black, gold and ivory design.

### Admin panel (Arabic, right-to-left)

- **Dashboard:** new requests waiting for an answer, today's pickups and returns with checkboxes, pieces currently out, and latest orders.
- **Orders:**
  - status tabs: new, confirmed, out, returned, cancelled;
  - date filter, search and pagination;
  - order page with piece assignment, editable dates, price and deposit, notes, and WhatsApp and call buttons.
- **Clash protection:** each outfit has pieces by size. A piece held by a confirmed or out order is blocked from pickup to return, with both days included. An order that is out and overdue keeps blocking the piece until it comes back.
- **Calendar:**
  - week and month views with pickup, wedding and return lanes;
  - search, filters, and a week picker to jump to any week;
  - a side panel with the order's details and actions;
  - a day-by-day list on smaller screens.
- **Outfits:** French and Arabic text, photos uploaded to Supabase Storage, pieces by size, and a publish switch.
- **Packs:** combine outfits, set a price, and mark one as featured.
- **Settings:** shop name, WhatsApp, phones, Instagram, Google Maps link, opening hours, and the rental window (by default from 1 day before the wedding to 2 days after).
- **Interface:** a ⌘K search for customers, orders and outfits, and a collapsible sidebar (icons only on desktop, a slide-in drawer on mobile).

## Tech stack

- **[Next.js 16](https://nextjs.org)** (App Router, Turbopack, Cache Components / Partial Prerendering) with **React 19**
- **[Supabase](https://supabase.com)**:
  - Postgres with Row Level Security on every table;
  - Auth;
  - Storage;
  - `security definer` functions for public booking and availability.
- **Tailwind CSS 4** and **shadcn/ui** (Radix)
- **TypeScript** throughout, with database types generated from the schema
- Deployed on **Vercel**

## Project structure

```
app/
  [lang]/              public site (fr | ar): home, collections, outfit, pack
  admin/(auth)/        login, forgot / reset password
  admin/(panel)/       dashboard, orders, calendar, outfits, packs, settings
components/
  site/                public site components
  admin/               admin components (shell, orders, calendar, outfits, packs…)
  ui/                  shadcn/ui primitives
lib/
  catalog.ts           cached public catalogue
  orders.ts            order queries (list, detail, calendar)
  order-rules.ts       clash rule, automatic piece assignment
  calendar.ts          date helpers for the calendar
  i18n.ts              French and Arabic dictionaries
  supabase/            server and browser clients
supabase/migrations/   database schema, RLS policies and functions
scripts/seed-demo.mjs  demo catalogue and orders
proxy.ts               language redirects and admin route protection
```

## Getting started

### 1. Install

```bash
npm install
```

### 2. Create a Supabase project and set the environment

```bash
cp .env.example .env.local
```

Fill in `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, found in the Supabase dashboard under Project Settings → API.

### 3. Create the database

```bash
npx supabase link --project-ref <your-project-ref>
npm run db:push      # applies supabase/migrations
npm run db:types     # optional: regenerates lib/database.types.ts
```

### 4. Create an admin user

Create a user in the Supabase dashboard (Authentication → Users), then give it the admin role in the SQL editor:

```sql
update auth.users
set raw_app_meta_data = raw_app_meta_data || '{"role": "admin"}'
where email = 'you@example.com';
```

The role lives in `app_metadata`, which users can't change themselves. RLS policies, Storage rules and the `/admin` routes all check it.

### 5. Add demo data (optional)

```bash
SUPABASE_SECRET_KEY=<secret key> npm run db:seed
```

This adds demo outfits (with Unsplash photos), pieces, a pack and a few orders. The secret key is used only by this local script. Never put it in `.env.local` or expose it to the browser.

### 6. Run

```bash
npm run dev
```

- Public site: http://localhost:3000 (redirects to `/fr`, or `/ar` for Arabic browsers)
- Admin panel: http://localhost:3000/admin

## Scripts

| Command            | What it does                                     |
| ------------------ | ------------------------------------------------ |
| `npm run dev`      | Development server                               |
| `npm run build`    | Production build                                 |
| `npm run start`    | Serve the production build                       |
| `npm run lint`     | ESLint                                           |
| `npm run db:push`  | Apply migrations to the linked Supabase project  |
| `npm run db:types` | Regenerate TypeScript types from the database    |
| `npm run db:seed`  | Insert demo data                                 |

## Security notes

- Every table has Row Level Security. Visitors can read only published catalogue data.
- Visitors can't write to tables directly. Bookings go through a server action that rejects bots with a honeypot field, then through the `submit_booking` function, which validates the dates, the outfit and the size. Size availability comes from `outfit_availability`, which returns only free or booked, never customer data.
- Admin actions run as server actions and check the admin role on the server.
- The app uses only the publishable key. The secret key is never shipped to the client.
- The shop's name and contact details aren't in the code: they come from the Settings page.

## License

Code: all rights reserved. Demo photos come from [Unsplash](https://unsplash.com/license).

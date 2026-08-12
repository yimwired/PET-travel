# PET Travel

Tour booking site for Phuket travel packages — a Next.js storefront backed by a
Strapi CMS.

| Part | Stack | Dev URL |
| --- | --- | --- |
| `Client/` | Next.js 15, React 19, Tailwind CSS 3, Framer Motion | http://localhost:3000 |
| `Server/` | Strapi 4.20, SQLite | http://localhost:1337 |

## Requirements

- Node.js 18–22 (tested on 22.14)
- npm 9+

Strapi 4.20 declares support for Node ≤ 20, but runs fine on 22 with the
`better-sqlite3` version pinned in `Server/package.json`.

## Setup

```bash
# 1. Server
cd Server
cp .env.example .env          # then fill in the secrets — see below
npm install
npm run develop               # first boot builds the admin panel (~1 min)

# 2. Client — in a second terminal
cd Client
cp .env.example .env
npm install
npm run dev
```

Generate each secret in `Server/.env` with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('base64'))"
```

`APP_KEYS` takes four of them, comma-separated. Set `INIT_ADMIN_PASSWORD` to
whatever you want the first admin login to be — Strapi creates that account on
the initial `npm run develop`, using `INIT_ADMIN_EMAIL` as the username.

## Seeding demo content

The database is not committed, so a fresh clone starts empty. With Strapi
running, populate it with sample tours, reviews, and payments:

```bash
cd Server
node scripts/seed-packages.js   # 7 Phuket tours + reviews, images from Client/public/PPP
node scripts/seed-payments.js   # payments with slips, attached to those tours
```

Both scripts talk to the running server over its REST API, mint a temporary
full-access token, and revoke it when finished. Re-running `seed-packages.js`
adds another set of tours rather than replacing the existing ones.

## Content model

| Collection | Notes |
| --- | --- |
| `package` | A tour. `timeOfTour` accepts `morning`, `afternoon`, `allDay`; `specials` accepts `Halal`, `english`, `kids`, `private`, `pickup`. Both feed the filters on `/Package`. |
| `review` | Rating 1–5 plus a comment, linked to a package and a user. |
| `payment` | Booking payment with an uploaded slip and a `Pending`/`Approved`/`Rejected` status. |
| `history-package` | Past bookings per user. |

## Notes

- Uploaded media lives in `Server/public/uploads/` and is git-ignored. A fresh
  clone has no images until the seed scripts run.
- `Server/.env`, `Client/.env`, and the SQLite database are git-ignored. Never
  commit them.

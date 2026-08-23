# Davis Sightings

Davis Sightings is a map-based web application for community-submitted sighting reports at UC Davis. Users can view reports, add locations and images, report inappropriate entries, and manage account access.

## Status

The repository contains an active application prototype. Review the moderation, privacy, billing, and deployment settings before using it with real users.

## Technology

- Next.js and TypeScript
- Supabase authentication, PostgreSQL, and object storage
- Leaflet maps and heatmap rendering
- Stripe subscription support
- Vitest and Playwright tests

## Requirements

- Node.js 20 or later
- npm
- A Supabase project
- A Stripe account if billing routes are enabled

## Configure the environment

Create `.env.local` and define the values required by the code:

```text
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
STRIPE_SECRET_KEY=
STRIPE_WEBHOOK_SECRET=
```

Do not commit secrets. The service-role and Stripe keys must remain server-side.

## Set up the database

Apply the SQL files in `supabase/migrations/` to the target Supabase project in numeric order. Review the row-level security policies before loading user data.

## Run locally

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Verify changes

```bash
npm run lint
npx vitest run
npm run build
```

Run `npx playwright test` when the required local services and environment variables are available.

## Privacy and safety

Sighting records contain location data and can include user-submitted text and images. Treat precise locations, account identifiers, reports, and uploaded media as sensitive. A production deployment needs clear moderation, retention, deletion, and abuse-response procedures.

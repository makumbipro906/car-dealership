# shadcn/ui monorepo template

This is a Next.js monorepo template with shadcn/ui.

## Adding components

To add components to your app, run the following command at the root of your `web` app:

```bash
pnpm dlx shadcn@latest add button -c apps/web
```

This will place the ui components in the `packages/ui/src/components` directory.

## Using components

To use the components in your app, import them from the `ui` package.

```tsx
import { Button } from "@workspace/ui/components/button"
```

## Account sign-in

The web app uses Supabase Auth for email/password sign-up and sign-in, Google
OAuth, email verification, password reset, and secure cookie-backed sessions.

1. Create a Supabase project and copy `apps/web/.env.example` to
   `apps/web/.env.local`. Set the project URL and publishable key from the
   Supabase project settings.
2. In Supabase **Authentication → URL Configuration**, set the local site URL
   to `http://localhost:3000` and add
   `http://localhost:3000/auth/callback` to the redirect URLs.
3. In **Authentication → Providers**, enable Email for password accounts.
   Configure SMTP before enabling email verification for production use.
4. To enable Google sign-in, enable the Google provider in Supabase and enter
   its OAuth client credentials. In Google Cloud Console, use the Supabase
   callback URI shown by that provider as the authorized redirect URI.
5. Restart the dev server after changing environment variables.

## Prisma and Supabase database

The Prisma schema is in `prisma/schema.prisma`. Put the Supabase transaction
pooler URL in `DATABASE_URL` and the session pooler URL in `DIRECT_URL` in
`apps/web/.env.local`; use the examples in `apps/web/.env.example` and URL-encode
special characters in the password. The root Prisma commands load these values
from the web app's environment file without printing them:

```bash
npm run db:validate
npm run db:generate
npm run db:migrate:status
npm run db:migrate:deploy
```

`db:migrate:deploy` applies the checked-in PostgreSQL migration. For a
one-time move from the legacy SQLite database, run
`node scripts/migrate-sqlite-to-supabase.mjs`; it refuses to overwrite non-empty
target tables and verifies the migrated row counts. The marketplace runtime
uses Supabase PostgreSQL through the server-only `postgres.js` client in
`apps/web/lib/postgres.ts`.
The client disables query pipelining for Supabase's transaction pooler and sets
connection/query timeouts so stalled database requests fail instead of hanging
page loads indefinitely.

## Sell or trade requests

Supabase provides sign-in and the marketplace database. Seller and trade-in
requests are stored in Supabase PostgreSQL, and photos are stored in a private
directory outside the web root. Signed-in users can submit up to ten vehicle
photos; originals are resized and recompressed in the browser before upload.
The appraisal form also captures body type, condition, drivetrain, location,
registration status, service-history availability, known accident/damage
history, and outstanding finance. Requests start in `pending_review`, are
visible to their owner and authorized staff, and never publish as inventory
automatically. Apply the checked-in Prisma migration before using the added
seller details.

## Supabase marketplace

The application reads live listings and writes viewing requests, saved cars,
saved searches and seller submissions in Supabase PostgreSQL. Database
credentials stay in server-only environment variables; browser access uses
Supabase Auth and the application's authenticated API routes. Public tables
remain protected by RLS, and the server connects with the database role rather
than exposing those credentials to the browser.

The checked-in SQLite schema, seed and migrations remain as the legacy data
source and reference for the completed migration. `DEALERSHIP_UPLOADS_PATH`
optionally selects the private seller-photo directory; by default it is
`database/private-uploads`. Back up the Supabase database and photo directory
together when seller photos are stored on local or persistent disk.

This photo implementation requires a persistent Node.js process and durable
disk storage. Do not deploy it on an ephemeral/serverless filesystem or run
multiple app instances with separate local disks. Put the upload path on
persistent storage and test backups before production.

Staff can upload up to ten vehicle photos per listing. Uploaded listing photos
are stored in `database/listing-uploads` by
default and are served publicly only while their vehicle is published and
available. Set `DEALERSHIP_LISTING_UPLOADS_PATH` to a durable directory on the
Node.js host and include it in backups. This also requires persistent shared
disk and is not suitable for ephemeral/serverless or multi-instance hosting.

Inventory facets are read from active catalog rows, so makes, categories,
locations, and vehicle attributes remain visible even when there are no current
matching listings. Public results include only published, available vehicles.
Filterable custom specifications are added automatically when configured in
`vehicle_specification_definitions`.

## Uganda import-tax estimates

`/import-tax-calculator` estimates import charges from FOB, international freight,
insurance, currency, manufacture year and vehicle class. `lib/uganda-import-tax.ts`
contains the pure calculation and dated assumptions; `components/vehicle-import-tax.tsx`
provides the interactive calculator. Vehicle pages prefill vehicle attributes but never
use the retail asking price as CIF.

The default follows URA's worked-example VAT base of CIF plus import duty. Other duties
and levies are manual because excise, special classifications and exemptions depend on
the exact assessment. URA valuation, handling, registration, local insurance, repairs,
delivery and dealer margin are separate. These figures are planning estimates, not an
assessment, tax advice or dealer offer; confirm them with URA and a clearing agent.

## Locations and vehicle research

`/showrooms` offers a one-shot, permission-based browser geolocation check and district
fallbacks. Distances are calculated in the browser and coordinates are not stored or sent
to the server. District-centre coordinates are approximate and distances are straight-line,
not driving distances. The embedded showroom map is supplied by Google.

`/vehicle-research` and vehicle detail pages link to Carwow, Uganda marketplaces, URA's
vehicle value guide and local buying guides. External listings and UK prices are research
context only; verify sellers, vehicles and landed costs independently.

## Buyer tools and finance estimate

Run the focused tax and distance tests with:

```bash
npm run test
```

Signed-in users can save vehicles and searches to their profile, request a
viewing or test drive, and track their requests. Vehicle comparisons are stored
in the browser and can include up to three available listings. The finance
calculator uses only a price, deposit, rate and term entered by the visitor; it
does not provide or imply lender rates, approval, offers or fees.

## Buyer toolkit and all-in cost planning

`/buying-tools` groups the buying journey into finding and comparing cars,
understanding costs, researching and verifying, and arranging the next step.
The header and mobile menu use the same groups so tools are easier to find.

The all-in cost planner combines the vehicle price, confirmed import charges,
registration and local fees, insurance, immediate repairs, deposit, finance fees,
rate and term. It keeps local ownership costs separate from the financed vehicle
balance and labels every result as a planning estimate. Vehicle pages and the
comparison page can prefill a vehicle price without treating the retail price as
customs value.

Inventory filters have removable chips and no-match searches show alternatives
from live published stock. The comparison page includes clearly labelled
illustrative finance rows and a link to build a fuller cost scenario.

Saved cars are available at `/saved-cars` without signing in. Shortlists are
stored in the current browser when signed out and synced to the account when
signed in; the page stays separate from profile, sign-in and account requests.

## Tests

Run the focused tax and distance tests with:

```bash
npm run test
```

## Admin workspace

Add comma-separated verified Supabase account email addresses to the server-only
`DEALERSHIP_ADMIN_EMAILS` or `DEALERSHIP_STAFF_EMAILS` variables (for example
`DEALERSHIP_ADMIN_EMAILS=automotivelanguage@gmail.com`) and restart the app. Do not
prefix these variables with `NEXT_PUBLIC_`. Admin allowlist accounts receive full
access; staff allowlist accounts receive Sales Desk access. Database team accounts
can also be assigned Admin, Sales Desk, or Workshop roles. The `/admin` sidebar
shows each role only its permitted modules: administrators manage everything,
Sales Desk handles stock, appraisals, viewings, and enquiries, and Workshop handles
viewings. Administrators can also manage the dealership profile and social links.
Deploy Prisma migrations (`npm run db:migrate:deploy`) to enable database-backed
team and dealership settings. Public inventory only shows listings marked
published and available.

The admin account is the dealership overseer and is intentionally separate
from customers. The management mailbox (`automotivelanguage@gmail.com` in
`apps/web/lib/dealership.ts`) is used only for internal access guidance and is
never rendered as a public contact channel; the public site uses the customer
inboxes (`hello@`, `sales@`, `service@`, `finance@`). An admin who signs in sees
a management profile and the primary action links straight to the Admin
workspace rather than to customer shopping tools.

## Brand catalog

The PostgreSQL catalog stores each make once in `brands`, with its logo URL and
a unique slug. The `brand_category_assignments` table connects a make to every
body style or collection it appears under in the supplied Uganda market list.
The legacy `database/seed.sql` documents the original catalog seed; the unique
brand and brand/category constraints prevent duplicate records.

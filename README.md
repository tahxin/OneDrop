# OneDrop — Client

> **Assignment-10_CAT_0002 · Next.js 16 App Router frontend**

> [!WARNING]
> Both apps are deployed and `/api/health` reports `database: connected`, but payment gateway
> credentials are still missing (`STRIPE_SECRET_KEY` recommended; funding uses mock fallback until
> added). Push and redeploy the latest changes, then re-run the production checks. **You must
> personally verify MongoDB Atlas.** See [`VERCEL_ENV_TODO.md`](./VERCEL_ENV_TODO.md).

## Project name

**OneDrop** — a voluntary blood donation platform for Bangladesh.

## Purpose

OneDrop connects blood donors, requesters, volunteers and administrators. Members can publish and
track donation requests, donors can respond to requests, and administrators can manage users,
content, funding records and contact messages.

- **Live app:** <https://onedrop-hazel.vercel.app/>
- **Live API:** <https://onedrop-backend.vercel.app/>
- **Client repository:** <https://github.com/tahxin/OneDrop>
- **Server repository:** <https://github.com/tahxin/OneDrop-Backend>

## Key features

- Role-based dashboards for **Admin**, **Donor** and **Volunteer** with a responsive sidebar,
  protected by JWT session checks that re-read the current user from the API.
- Public homepage with hero actions, featured content, Contact Us section, contact number and
  animated request search.
- Required routes: `/dashboard/my-donation-requests`, `/dashboard/create-donation-request`,
  `/dashboard/edit-donation-request/[id]`, `/dashboard/all-users`,
  `/dashboard/all-blood-donation-request`, `/funds` (private) and `/donation-requests/[id]` (private).
- Donation request creation, page-based editing, delete confirmation, status workflow, private
  details page with donate confirmation modal and donated-by-me history.
- District/upazila and blood-group filters using data aligned with
  [`nuhil/bangladesh-geocode`](https://github.com/nuhil/bangladesh-geocode).
- ImageBB-backed avatar upload through the API proxy.
- Admin all-users table with active/blocked filtering and block/unblock, make-volunteer and
  make-admin actions, plus site content editor and contact inbox.
- Private funding page with Give Fund action, supporter table and Stripe (recommended) /
  SSLCommerz support with safe mock fallback and payment result pages.
- Hybrid medical chatbot with curated answers, optional LLM proxy and a permanent disclaimer.
- Recharts charts, framer-motion animations and a responsive custom Tailwind design.

## Admin credentials

The admin account is created by the backend seed script using `ADMIN_EMAIL` and `ADMIN_PASSWORD`
from the backend environment. Development example:

```env
ADMIN_EMAIL=admin@onedrop.test
ADMIN_PASSWORD=Admin@12345
```

After setting the backend environment, run `npm.cmd run seed:admin` in `backend`. Do not commit real
credentials.

## Setup

```powershell
npm.cmd install
Copy-Item .env.example .env
# Set NEXT_PUBLIC_API_URL to the deployed API or http://localhost:5000
npm.cmd run dev
```

Open <http://localhost:3000>.

## Scripts

- `npm.cmd run dev` — development server
- `npm.cmd run build` — production build
- `npm.cmd run start` — serve the production build
- `npm.cmd run lint` — Oxlint correctness check
- `npm.cmd run test:e2e` — Playwright userflow and adminflow tests (requires local frontend + backend)

## End-to-end tests

Start the local backend (`http://localhost:5000`) and frontend (`http://localhost:3000`), then run:

```powershell
$env:E2E_ADMIN_EMAIL = "<seeded admin email>"
$env:E2E_ADMIN_PASSWORD = "<seeded admin password>"
npm.cmd run test:e2e
```

The suite covers public browsing/search, home contact section, registration, login and session
restore, read-only/edit profile toggle, request create/edit-page/view/detail-donate/delete flows,
donor search, private funding and mocked payment states, admin user/request/content/contact flows
and volunteer request permissions. Admin specs skip automatically when the E2E admin credentials are
not set. Override targets with `E2E_BASE_URL` and `E2E_API_URL` if needed.

## Environment variables

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the Express API. No trailing slash. |

MongoDB, BetterAuth, ImageBB, Stripe/SSLCommerz and LLM keys live **only** in the backend environment.

## Main npm packages

`next`, `react`, `react-dom`, `better-auth`, `@base-ui/react`, `tailwindcss`, `framer-motion`,
`recharts`, `lucide-react`, `sonner`, `class-variance-authority`, `cn`, `next-themes`,
`tw-animate-css`, `typescript`, `oxlint`, `@playwright/test`.

## Architecture notes

- shadcn/ui uses the `base-nova` style; Base UI primitives do not rely on Radix `asChild`.
- `cacheComponents` is enabled, so components using `useSearchParams` are wrapped in `Suspense`.
- The JWT is stored under `onedrop_jwt`; the BetterAuth bearer session token is kept separately
  under `onedrop_session_token` and both are restored on reload so private routes do not bounce
  logged-in users to `/login`.
- Oxlint configuration lives in `.oxlintrc.json`; ESLint has been removed.

The assignment brief is retained intentionally and may be deleted only with your explicit
permission. MongoDB Atlas verification is a personal backend owner task after the Vercel environment
is configured.

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) and [VERCEL_ENV_TODO.md](./VERCEL_ENV_TODO.md).

## Related documentation

- [Client implementation plan](./PLAN.md)
- [Client agent rules](./AGENTS.md)
- [Server README](../backend/README.md)
- [Workspace overview](../README.md)

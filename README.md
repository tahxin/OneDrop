# LifeLink Bangladesh — Frontend

## Project name

`Assignment-10_CAT_0002` · **LifeLink Bangladesh** — a voluntary blood donation platform.

## Purpose

LifeLink connects blood donors, requesters, volunteers and administrators across Bangladesh. Members
can publish and track donation requests, donors can volunteer to help, and administrators can manage
users, content, funding records and contact messages.

- **Live URL:** `https://lifelink-bd.vercel.app` (replace with the final Vercel domain after deployment)
- **Client repository:** `https://github.com/<your-username>/Assignment-10_CAT_0002-frontend`
- **Server repository:** `https://github.com/<your-username>/Assignment-10_CAT_0002-backend`

## Key features

- Role-based dashboards for **Admin**, **Donor** and **Volunteer**, protected by JWT session checks
  that re-read the current user from the API on every protected route.
- Public homepage with server-backed editable hero content and animated request search.
- Donation request creation, editing, deletion, status workflow and `donated-by-me` history.
- District/upazila and blood-group filters using vendored data from
  [`nuhil/bangladesh-geocode`](https://github.com/nuhil/bangladesh-geocode).
- ImageBB-backed avatar upload through the API proxy.
- Admin user role/status management, site content editor and contact inbox.
- SSLCommerz funding flow with sandbox mock fallback and success/failure callback pages.
- Hybrid medical chatbot with a curated knowledge base, optional LLM proxy and a permanent
  healthcare-professional disclaimer.
- Recharts charts, framer-motion animations and a responsive custom Tailwind design.

## Admin credentials

The admin account is created by the backend seed script using `ADMIN_EMAIL` and `ADMIN_PASSWORD`
from `backend/.env`. Example local values:

```env
ADMIN_EMAIL=admin@lifelink.test
ADMIN_PASSWORD=Admin@12345
```

After creating `backend/.env`, run `npm.cmd run seed:admin` in `backend`. Do **not** commit real
credentials.

## Setup

```powershell
npm.cmd install
Copy-Item .env.example .env
# Set NEXT_PUBLIC_API_URL to the deployed API or http://localhost:5000
npm.cmd run dev
```

Open `http://localhost:3000`.

## Scripts

- `npm.cmd run dev` — development server
- `npm.cmd run build` — production build
- `npm.cmd run start` — serve the production build
- `npm.cmd run lint` — ESLint check

## Environment variables

| Variable | Description |
| --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the Express API. No trailing slash. |

MongoDB, BetterAuth, ImageBB, SSLCommerz and LLM keys live **only** in the backend environment.

## Main npm packages

`next`, `react`, `react-dom`, `better-auth`, `@base-ui/react`, `tailwindcss`, `framer-motion`,
`recharts`, `lucide-react`, `sonner`, `class-variance-authority`, `cn`, `next-themes`,
`tw-animate-css`, `typescript`, `eslint`, `eslint-config-next`.

## Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md). The client is configured for Vercel and reads the API base URL
from `NEXT_PUBLIC_API_URL`.

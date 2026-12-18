# Deployment notes

## Frontend (Vercel)

1. Import the `frontend` repository into Vercel as a Next.js project.
2. Set the environment variable:
   ```env
   NEXT_PUBLIC_API_URL=https://<backend-project>.vercel.app
   ```
3. Build command: `npm run build`; output: Next.js default.
4. Confirm that no CORS, 404 or 504 errors appear in the browser network tab after deployment.

## Backend (Vercel serverless)

The backend exposes `api/index.ts` with a `vercel.json` rewrite so Express runs as a serverless
function. Configure these environment variables in the backend Vercel project:

```env
MONGODB_URI=
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=https://<backend-project>.vercel.app
FRONTEND_URL=https://<frontend-project>.vercel.app
IMAGEBB_API_KEY=
SSLCOMMERZ_STORE_ID=
SSLCOMMERZ_STORE_PASSWORD=
SSLCOMMERZ_IS_SANDBOX=true
LLM_API_KEY=
LLM_MODEL=gpt-4o-mini
ADMIN_EMAIL=
ADMIN_PASSWORD=
```

Then run `npm.cmd run seed:admin` locally once against the same Atlas database to promote the admin.

## Production checks

- `GET /api/health` returns success from the deployed backend.
- Login works after a hard reload without being redirected back to `/login`.
- Public donation search, funding history and site content load without authentication.
- SSLCommerz success/fail URLs return to `/payment/success` and `/payment/fail`.
- MongoDB credentials are never present in the frontend bundle.

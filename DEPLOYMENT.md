# Deployment notes

> [!WARNING]
> Both projects are deployed and `/api/health` reports `database: connected`. Payment gateway
> credentials are still missing on the backend (`STRIPE_SECRET_KEY` recommended; SSLCommerz is not
> working right now). Funding will use the safe mock fallback until a real key is added. **You must
> still personally verify MongoDB Atlas.** Complete [`VERCEL_ENV_TODO.md`](./VERCEL_ENV_TODO.md)
> and the checklist below after redeploying the latest changes.

## Frontend (Vercel)

- Live app: <https://onedrop-hazel.vercel.app/>
- Repository: <https://github.com/tahxin/OneDrop>

1. Import the `frontend` repository into Vercel as a Next.js project.
2. Set the environment variable:
   ```env
   NEXT_PUBLIC_API_URL=https://onedrop-backend.vercel.app
   ```
3. Build command: `npm run build`; output: Next.js default.
4. Redeploy after the backend environment and deployment are ready.
5. Confirm that no CORS, 404 or 504 errors appear in the browser network tab.

## Backend (Vercel serverless)

The backend exposes `api/index.ts` with a `vercel.json` rewrite so Express runs as a serverless
function. Repository: <https://github.com/tahxin/OneDrop-Backend>.

Configure these environment variables in the backend Vercel project:

```env
MONGODB_URI=
MONGODB_DB_NAME=onedrop
BETTER_AUTH_SECRET=
BETTER_AUTH_URL=https://onedrop-backend.vercel.app
FRONTEND_URL=https://onedrop-hazel.vercel.app
IMAGEBB_API_KEY=
STRIPE_SECRET_KEY=   # recommended
SSLCOMMERZ_STORE_ID=   # optional / legacy
SSLCOMMERZ_STORE_PASSWORD=   # optional / legacy
SSLCOMMERZ_IS_SANDBOX=true
LLM_API_KEY=
LLM_MODEL=gpt-4o-mini
ADMIN_EMAIL=
ADMIN_PASSWORD=
```

Then run `npm.cmd run seed:admin` locally once against the same Atlas database to create/promote
the admin.

## Production checks

- [x] `GET /api/health` returns `200` with `database: connected` (recheck after redeploying).
- [ ] Login works after a hard reload of a private route without being redirected back to `/login`.
- [ ] Public donation requests, request details, donor search and site content load without
      authentication.
- [ ] `/funds` requires login and shows the Give Fund action and supporter table.
- [ ] Contact form stores messages and the admin inbox displays them.
- [ ] Payment success/fail URLs return to `/payment/success` and `/payment/fail` (or use the mock
      fallback until a gateway key is added).
- [ ] Chatbot replies always include the healthcare-professional disclaimer.
- [ ] MongoDB credentials are never present in the frontend bundle.
- [ ] No CORS, 404 or 504 errors appear in the browser network tab.
- [ ] The backend owner has personally verified MongoDB Atlas after env setup.

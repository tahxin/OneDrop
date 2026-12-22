# Vercel environment setup — client

The client is deployed at <https://onedrop-hazel.vercel.app/> from
<https://github.com/tahxin/OneDrop>.

The live backend `/api/health` responds `200` with `database: connected`. Payment gateway credentials
are still missing on the backend, so funding uses the safe mock fallback until added.

Configured in Vercel:

```env
NEXT_PUBLIC_API_URL=https://onedrop-backend.vercel.app
```

Redeploy the frontend after pushing the latest changes so Vercel serves the updated routes and UI.

Verification:

- [ ] Login works after a hard reload of `/dashboard/profile` without bouncing to `/login`.
- [ ] Public requests, request details, donor search, contact form and chatbot load correctly.
- [ ] `/funds` requires login and shows the Give Fund action and supporter table.
- [ ] No CORS, 404 or 504 errors appear in the browser network tab.
- [ ] No server secrets appear in the client bundle.
- [ ] The backend owner has personally verified MongoDB Atlas after env setup.

# Vercel environment setup — client

The client is deployed at <https://onedrop-hazel.vercel.app/> from
<https://github.com/tahxin/OneDrop>. Its environment variable has **not** been added to Vercel yet.

Add this variable in the Vercel project settings:

```env
NEXT_PUBLIC_API_URL=https://onedrop-backend.vercel.app
```

Use the exact backend domain from the Vercel dashboard, with no trailing slash. Then redeploy the
frontend after the backend environment is configured and redeployed.

Verification:

- [ ] Login works after a hard reload of `/dashboard/profile`.
- [ ] Public requests, search, funding history, contact form and chatbot load correctly.
- [ ] No CORS, 404 or 504 errors appear in the browser network tab.
- [ ] No server secrets appear in the client bundle.
- [ ] The backend owner has personally verified MongoDB Atlas after env setup.

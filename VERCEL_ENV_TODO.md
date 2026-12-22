# Vercel environment setup — client

The client is deployed at <https://onedrop-hazel.vercel.app/> from
<https://github.com/tahxin/OneDrop>.

The live backend currently returns `500 FUNCTION_INVOCATION_FAILED`, so deployed end-to-end
verification is blocked until backend Vercel env/logs and MongoDB Atlas access are fixed.

Configured in Vercel:

```env
NEXT_PUBLIC_API_URL=https://onedrop-backend.vercel.app
```

Redeploy the frontend only if this value changes or you need to pick up a fresh deployment.

Verification:

- [ ] Login works after a hard reload of `/dashboard/profile`.
- [ ] Public requests, search, funding history, contact form and chatbot load correctly.
- [ ] No CORS, 404 or 504 errors appear in the browser network tab.
- [ ] No server secrets appear in the client bundle.
- [ ] The backend owner has personally verified MongoDB Atlas after env setup.

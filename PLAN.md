# OneDrop client — detailed implementation plan

This plan records the build sequence for `frontend/`, the Next.js client in the independent
repository <https://github.com/tahxin/OneDrop>.

Legend: `[x]` implemented, `[ ]` pending.

## 1. Bootstrap and conventions

- [x] Use Next.js 16 App Router with TypeScript and the `src/` directory.
- [x] Configure the `@/*` path alias.
- [x] Add Tailwind 4 and shadcn/ui `base-nova` primitives.
- [x] Keep the UI custom and responsive; do not copy a module or template design.
- [x] Use `npm.cmd` on Windows.
- [x] Replace ESLint with Oxlint; correctness rules are errors and intentional React effect
      synchronization is documented in `.oxlintrc.json`.

## 2. Environment and API access

- [x] Add `.env.example` with `NEXT_PUBLIC_API_URL` only.
- [x] Build a typed API helper that attaches the bearer JWT.
- [x] Store the JWT under `onedrop_jwt`.
- [x] Call `authClient.token()` on reload to refresh the token before protected data loads.
- [x] Never put MongoDB, BetterAuth, ImageBB, SSLCommerz or LLM keys in client code.
- [x] Set `NEXT_PUBLIC_API_URL=https://onedrop-backend.vercel.app` in Vercel.

## 3. Auth and route protection

- [x] Build login and registration pages.
- [x] Upload avatars to ImageBB through the backend proxy.
- [x] Default new accounts to the donor role and active status.
- [x] Do not implement email verification, forgot password, reset password or social login.
- [x] Build an auth provider that re-reads the current user from the API.
- [x] Protect `/dashboard/*` routes without redirecting logged-in users to login on reload.
- [x] Show loading state while the session is being restored.

## 4. Public pages

- [x] Build the header with logo, requests, funding, login/register and avatar dropdown states.
- [x] Build the hero with “Join as a donor” and “Search Donors” actions.
- [x] Load editable hero/featured content from the API with safe defaults.
- [x] Build the featured section, contact section and theme-consistent footer.
- [x] Use a fixed copyright year so static prerendering stays deterministic.
- [x] Wrap `useSearchParams` consumers in `Suspense` because cache components are enabled.

## 5. Donor dashboard

- [x] Build a responsive sidebar dashboard layout.
- [x] Add dashboard home with welcome text and up to three recent requests.
- [x] Add a profile page that starts read-only with an Edit button, disables email always and
      returns to read-only after saving.
- [x] Add `/dashboard/create-donation-request` with read-only requester name/email and no status
      field.
- [x] Add `/dashboard/my-donation-requests` table with status filtering, pagination and required
      row actions.
- [x] Add `/dashboard/edit-donation-request/[id]` page with prefilled editable form and Update
      donation request button.
- [x] Add request details page with all creation fields, read-only donor confirmation modal and
      donate action.
- [x] Add delete confirmation modal, View links and status actions.
- [x] Show donor information only when a request is `inprogress`.
- [x] Show done/cancel buttons only while the status is `inprogress`.
- [x] Block self-donation in the UI and rely on the API as the source of truth.

## 6. Search and public request pages

- [x] Build the public pending-request list.
- [x] Build the private request details page with a donate modal.
- [x] Build the donor search page with blood group, district and upazila filters.
- [x] Show no donor data until the user submits a search.
- [x] Use district/upazila data aligned with `nuhil/bangladesh-geocode`.

## 7. Admin and volunteer screens

- [x] Build statistic cards for donors, funding and blood donation requests.
- [x] Add charts for donation request periods.
- [x] Build the all-users table with status filters and role/block actions.
- [x] Build `/dashboard/all-users` with active/blocked filter and explicit block/unblock,
      make-volunteer and make-admin actions.
- [x] Build `/dashboard/all-blood-donation-request` with owner-level capabilities across all
      requests and volunteer view/filter plus status update only.
- [x] Build the site-content editor and contact inbox.

## 8. Funding, chatbot and contact

- [x] Build the private funding page with Give Fund action, quick amounts and supporter table.
- [x] Submit funding through SSLCommerz and handle the sandbox fallback response.
- [x] Build payment success and failure result pages that call backend validation.
- [x] Add the global chatbot widget with curated answers and the required medical disclaimer.
- [x] Add a public contact form backed by stored contact messages.

## 9. Rebranding and documentation

- [x] Change metadata, headers, footers, toasts and all user-facing copy from LifeLink to OneDrop.
- [x] Document setup, scripts, env vars and packages in `README.md`.
- [x] Document Vercel deployment and production checks in `DEPLOYMENT.md`.
- [x] Add repository-specific agent rules in `AGENTS.md`.
- [x] Format the assignment brief without changing its text.
- [x] Add `VERCEL_ENV_TODO.md` so the pending Vercel variables remain visible.

## 10. Verification and delivery

- [x] Run `npm.cmd run build`.
- [x] Run `npm.cmd run lint` with Oxlint.
- [x] Add Playwright end-to-end userflow and adminflow specs and run them locally.
- [x] Confirm all 27 app routes are generated successfully, including legacy dashboard redirects.
- [x] Commit atomic changes with descriptive messages.
- [~] Vercel env vars configured (`NEXT_PUBLIC_API_URL` set). Backend still missing
      `SSLCOMMERZ_STORE_ID` and `SSLCOMMERZ_STORE_PASSWORD`; redeploy/recheck after any remaining
      env changes.
- [ ] Wait for the backend owner to personally verify MongoDB Atlas before final sign-off.
- [ ] Push final commits to <https://github.com/tahxin/OneDrop> after the environment is ready.
- [ ] Delete `Assignment-10_CAT_0002.md` only if the user explicitly gives permission.

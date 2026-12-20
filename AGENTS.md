<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## OneDrop client rules

- The client is the Next.js 16 App Router app in the independent repository
  <https://github.com/tahxin/OneDrop>. The live app is <https://onedrop-hazel.vercel.app/> and the
  API is <https://onedrop-backend.vercel.app/>.
- Use `npm.cmd` / `npx.cmd` on Windows; PowerShell blocks `npm.ps1`.
- Use TypeScript and the `@/*` alias. Keep components in `src/components` and shared types/helpers
  in `src/lib`.
- shadcn/ui is configured with `base-nova`, which is Base UI based. Do not assume Radix `asChild`
  support; use `LinkButton` from `src/components/ui/link-button.tsx` for link-style buttons.
- `next.config.ts` enables `cacheComponents`. Any component using `useSearchParams` must be wrapped
  in `Suspense`.
- Do not call `new Date()` during prerender. The footer intentionally uses a fixed `© 2026`.
- Client state synchronization after mount is intentional; `react/set-state-in-effect` is disabled
  in `.oxlintrc.json` and documented rather than refactored away.
- Lint with Oxlint (`npm.cmd run lint`). ESLint has been removed.
- Only `NEXT_PUBLIC_*` configuration belongs in the client. Never add MongoDB, BetterAuth,
  ImageBB, SSLCommerz or LLM secrets here.
- The JWT is stored under `onedrop_jwt`. Private routes must restore the session on reload instead
  of bouncing logged-in users to `/login`.
- Do not change the wording or requirements in `Assignment-10_CAT_0002.md`; formatting-only edits
  are allowed. Never delete the brief without explicit user permission.
- MongoDB Atlas verification is a personal backend owner task; do not mark the project complete
  until the user has checked it.
- Vercel env vars are configured, except backend `SSLCOMMERZ_STORE_ID` and
  `SSLCOMMERZ_STORE_PASSWORD` (mock fallback still works). Keep `VERCEL_ENV_TODO.md` and the README
  warning updated until MongoDB is personally verified and production checks pass.
- Read `../AGENTS.md` for workspace-wide rules and `PLAN.md` for the implementation sequence.

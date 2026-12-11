# VenDev (starter)

The developer-side web app for VenDev. It runs on the **existing Vendraw backend and database**: there is no separate VenDev API. Users sign in with their Vendraw account, and each consultant engagement shown here is that consultant's own Vendraw project.

## What works today

- Sign in with a real Vendraw account (`POST /auth/login`, token refresh on expiry).
- Developer view: Vendraw projects where the user is the client, grouped into VenDev projects, with contract values, invoiced totals and remaining commitments.
- Consultant view: the consultant's own Vendraw projects with invoiced amounts.
- Invoices read live from Vendraw.
- Phase 1 screens (RFPs, approvals, schedule, agency review) are laid out as roadmap cards from the v8 prototype.

Grouping engagements into a VenDev project uses the name before " - " (for example `Harbor Point Townhomes - Civil`). Phase 1 replaces this with a real VenDev project record and the firm model.

## Run it

```bash
npm install
cp .env.example .env   # optional: point VENDRAW_API_URL at another environment
npm run dev            # http://localhost:5173
```

The dev server forwards `/api` to the Vendraw API, so no CORS change is needed on Vendraw. To host VenDev on its own domain, add that domain to Vendraw's `CORS_ORIGINS` and set `VITE_API_BASE` to the API URL.

## Deploy (Vercel)

Import the repo in Vercel; `vercel.json` sets the Vite build and forwards `/api/*` to the Vendraw staging API on Vercel's side, so the browser never calls Vendraw cross-origin and Vendraw's CORS settings stay unchanged. Point it at another environment by editing the `/api` rewrite.

## Stack

Vue 3, TypeScript, Vite, Vue Router, Pinia. Styling starts from the v8 prototype's stylesheet (`src/styles/prototype.css`).

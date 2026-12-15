# Customer Account Area — Legal

A Next.js customer-portal frontend for a corporate legal-services account. The application is a **mock-backed preview**, not a production client account system.

## What is included

- Login, logout, protected client-side navigation, dashboard, profile, bookings, invoices, support, and settings pages.
- Search and status filtering for bookings, invoice preview, and browser-generated invoice PDF previews with a print / Save as PDF option.
- Typed domain models, asynchronous repository interfaces, and an API-client foundation for future integration.
- Loading, error, empty, and form-feedback states for the flows that use asynchronous repositories.

There is currently **no connected backend, database, production authentication, payment processing, or support-service integration**. The API client is not called by the active mock repositories; setting its base URL does not connect or enable a backend.

## Technology

- Next.js 16.5.1 App Router
- React 19.3.1
- TypeScript 5 (strict mode)
- Tailwind CSS 4
- Lucide React
- ESLint 10

## Prerequisites

- Node.js 20.9.0 or later
- npm
- Git, if cloning the repository

Install the project's locked dependencies with `npm ci`; do not install a different package manager's dependencies into this checkout.

## Run locally

```bash
git clone <repository-url>
cd legal-portal
npm ci
npm run dev
```

In PowerShell, use `npm.cmd ci` and `npm.cmd run dev` if the `npm` command shim is unavailable. Open [http://localhost:3000](http://localhost:3000); `/` redirects to `/login`.

The preview account displayed on the login screen is a public fixture:

- Email: `alex.morgan@example.test`
- Password: `Northstar2026!`

These are not real customer credentials. Do not enter a personal password or real customer information.

## Mock data, authentication, and browser storage

### Authentication

The preview checks the fixture credentials in client-side code and stores an active-session marker in `sessionStorage` for the current tab. The credentials are publicly visible in the client bundle, and the route guard runs in the browser. This is **not secure authentication or authorization** and does not protect real customer data. Logout removes the tab's mock-session marker; it does not erase profile, support, or preference data.

### Data sources and persistence

- Bookings, invoices, and appointment summaries use static fixtures in `src/lib/portal-data.ts`; they are not fetched from a live service.
- Profile edits, support requests, and settings preferences are stored in the browser's `localStorage`. They can persist across reloads in the same browser profile, but are not synced to an account or server and can be removed by clearing browser storage.
- Support submissions remain local and are not sent to support staff. Language and time-zone preferences are saved but do not translate the interface or change displayed dates.
- Repository interfaces and typed domain models are in `src/lib/repositories/` and `src/lib/portal-types.ts`. The API foundation is in `src/lib/api/api-client.ts`; connect providers only after approved backend contracts and server-side authentication are available.

### Invoice PDF previews

The invoice page creates a PDF in the browser from the selected mock invoice and the saved mock profile (or the fixture profile when none is saved). It is a reference preview only—not an issued invoice, payment request, or proof of payment. The built-in PDF font supports WinAnsi characters; unsupported characters and content too long for the single-page layout produce an error. The print option invokes the browser's native print dialog, where the user may choose Save as PDF.

## Environment variables

`.env.example` documents the optional variable:

| Variable | Purpose | Default |
| --- | --- | --- |
| `NEXT_PUBLIC_PORTAL_API_BASE_URL` | Public HTTP(S) API base URL for a future provider. | Empty / unset |

To create a local environment file in PowerShell:

```powershell
Copy-Item .env.example .env.local
```

Or, on macOS/Linux:

```bash
cp .env.example .env.local
```

Leave the value blank while using the current mock providers. `NEXT_PUBLIC_` values are exposed in browser code. Never put passwords, API keys, access tokens, or other secrets in this variable or any other `NEXT_PUBLIC_` variable. Local `.env.local` files are ignored by Git.

## Checks

Run the available project checks:

```bash
npm run lint
npx tsc --noEmit
npm run build
```

There is no automated unit- or end-to-end-test script in `package.json`; browser-flow checks described below were run separately in the local browser.

### Latest verified results — 2026-12-16

- ESLint, TypeScript, and production build passed.
- Browser functional checks passed for mock login/logout, protected routes, dashboard counts and navigation, profile editing and persistence, booking search/filtering, invoice selection/PDF structure/print invocation, support validation/submission/persistence, and settings persistence.
- Loading, validation, storage-error/retry, and empty/no-results states were exercised where current mock providers permit. Support and Settings loading messages were observed; Profile's mock load completed before the browser could capture its loading message.
- All seven portal routes were checked at 320, 375, 768, 1024, and 1280 CSS pixels: no document-level horizontal overflow and one visible active navigation item. Mobile navigation and booking cards were also exercised.
- Browser accessibility checks covered keyboard focus indicators, accessible control names and form feedback, and computed text/placeholder/control-border contrast. No contrast failures were found in the tested pages and states.

These checks do not establish full WCAG 2.1 AA conformance: no screen-reader or assistive-technology user testing was performed. PDF bytes, MIME type, filename, and the download link were verified with the browser save intercepted; the final browser-managed file save and native print dialog were not observed in the test environment.

Static mock repositories always resolve their fixtures, so their provider-level failure and no-data states cannot be triggered through the current UI without test injection. No production API or service was tested.

## Deployment preparation

The current application is suitable only for development or a controlled preview with fictional data. **Do not deploy it for real customer accounts or enter real customer information** until production authentication/authorization, server-side data access, approved API contracts, and appropriate data handling are implemented and reviewed.

For a Node.js host:

1. Use Node.js 20.9.0 or later and install from the lockfile with `npm ci`.
2. Run the checks above.
3. Build with `npm run build`.
4. Start the Next.js server with `npm run start`.

For a Vercel preview, import the repository as a Next.js project and use the standard Next.js build command (`npm run build`). No production backend URL is currently configured. Adding `NEXT_PUBLIC_PORTAL_API_BASE_URL` alone does not connect the mock repositories to a service. Configure only a URL safe to expose publicly; never add secrets to client-side environment variables.

Before any customer-facing production deployment, the project still needs a chosen hosting/domain configuration, production authentication and authorization, connected and tested API providers, approved data-retention/privacy practices, and assistive-technology accessibility testing.

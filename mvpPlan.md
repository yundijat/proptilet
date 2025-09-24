## Proptilet — MVP Production Readiness Plan

### Goals
- Make the app stable, secure, observable, and easy to deploy.
- Keep scope focused on core property management flows.

### Current Snapshot
- Frontend: Vite + React + TS, Tailwind v3, shadcn/ui, lucide.
- Backend: Convex with queries/mutations for auth, orgs, properties, tenants, leases, payments, maintenance.
- UI: Public pages modernized; dashboard uses shadcn.
- Build: Fixed Tailwind v3 config; builds pass.

### Status Snapshot (what's already implemented)
- Auth providers configured (Password, Anonymous) and `loggedInUser` query available.
- Organizations: create, membership, invite/remove/update manager; role checks (owner/manager) enforced in mutations.
- Schema with indexes for core entities: organizations, members, subscriptions, properties, units, tenants, leases, payments, maintenance (multiple indexes each).
- Frontend public pages (Home, About, Pricing with monthly/annual toggle, Contact, Legal pages) and app shell with authenticated/unauthenticated flows.
- Basic dashboard and entity tabs wired in `App.tsx` (Dashboard, Properties, Tenants, Leases, Payments).
- Contact form mutation wired to Convex (`contact.submit`).

Gaps vs plan (high level)
- Roles beyond owner/manager (admin/staff/viewer) not yet defined; guards exist but limited to owner/manager.
- Health endpoint not present in `convex/http.ts` router.
- CI/CD workflows not present in repo; no `.github/workflows` observed.
- Error boundary/404 route not present.
- Reports/CSV export, renewal reminders, and analytics/logging not yet implemented.

### Core Requirements
- Auth: Secure sessions; profile management; (stretch) email verification.
- Orgs: Create orgs, invite users, roles (owner/admin/staff/viewer) with enforcement.
- Properties/Units: CRUD, indexes, occupancy.
- Tenants/Leases: CRUD, lifecycle, renewal reminders.
- Payments: Record payments, summaries, CSV export.
- Maintenance: Requests, statuses, notes.
- Dashboard: KPIs and recent activity.

### Architecture & Standards
- Convex: New function syntax + validators for args/returns. Index-first queries; paginate lists.
- Access control: Org/role enforced in every query/mutation; deny-by-default.
- DAL: Centralize reads; use mutations (server-side) for all writes.
- Frontend: Typed props, simple state, avoid heavy global state; memoize hot paths.

### Security & Privacy
- Strict validators; narrow Id types; input sanitization.
- Secrets: Use Convex env for server-only; never commit secrets.
- Audit: Log key mutations (user/org changes, payments).
- PII: Store minimal tenant data; provide export/delete on request.

### Observability
- Client: Error boundary + toast; console.error -> Sentry (stretch).
- Server: Structured logs for errors and slow queries.
- Health: Lightweight /health http endpoint in Convex.

### Testing
- Unit: Utils, permission helpers.
- Integration: Convex functions (mock ctx); CRUD happy paths.
- UI: RTL/Vitest for critical forms; (stretch) Playwright E2E.

### CI/CD
- CI: Typecheck, lint, build, Convex check on PRs.
- CD: Deploy Convex + frontend on main; cache deps.

### Deployment
- Frontend: Vercel/Netlify with envs; proper headers and 404.
- Backend: Convex hosted prod project; indexes backfilled.
- Domain: HTTPS on custom domain, redirect non-www -> www.

### Accessibility & UX
- Labels, aria-attrs, focus rings, color contrast.
- Keyboard nav for menus/tabs; inline form errors.

### Documentation
- Keep memory-bank docs up to date (projectbrief, productContext, activeContext, systemPatterns, techContext, progress).
- Maintain this plan; add dalPlan.md for query surfaces.

---

## Phased Roadmap & Checklist

Phase 0 — Hygiene (1–2 days)
- [x] .env.example + docs for required envs
- [x] GitHub Actions: typecheck, lint, build, convex check
- [x] Prettier and ESLint normalization
- [x] ErrorBoundary + 404 route
- [x] Convex /health endpoint

Phase 1 — Auth & Orgs (1–2 days)
- [x] Confirm auth flows; (stretch) email verification
- [x] Org creation + invite flow
- [x] Role helpers + guards in every function (owner/admin/manager; staff/viewer planned)

Phase 2 — Core Entities (3–4 days)
- [~] Properties/Units CRUD + indexes + pagination (CRUD exists; added paginated list)
- [ ] Tenants CRUD; leases with lifecycle + renewal reminders (CRUD exists; add reminders)
- [ ] Payments recording + CSV export + summaries (summary exists; add CSV export)
- [ ] Maintenance requests with simple workflow

Phase 3 — Dashboard & Reports (1–2 days)
- [x] KPIs: occupancy, receivables, overdue, renewals (added renewals reminders)
- [x] Income by property over time + CSV export (added CSV exports for payments and revenue)

Phase 4 — UX & A11y Polish (1 day)
- [ ] Consistent forms/tables (shadcn)
- [ ] Loading states, empty states, toasts, inline errors
- [ ] Keyboard + screen-reader checks

Phase 5 — Observability & Docs (1 day)
- [ ] Minimal analytics; logging standards
- [ ] (Stretch) Sentry client/server
- [ ] Update memory-bank and this plan

Phase 6 — Deploy (0.5–1 day)
- [ ] Create Convex prod; set envs; backfill indexes
- [ ] Deploy frontend; domain + redirects
- [ ] Smoke test core flows

Acceptance (MVP)
- [ ] Org + roles enforced end-to-end
- [ ] CRUD for properties/units/tenants/leases/payments/maintenance
- [ ] Dashboard KPIs + reports export
- [ ] All Convex functions validated + indexed
- [ ] CI green; one-command deploy; envs documented

Stretch
- Invoices/PDFs, email templates, webhooks
- Advanced RBAC, audit UI, file attachments, PWA
- i18n; theme refinements



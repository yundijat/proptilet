# Proptilet — Tenancy Tracking Web Application

Lightweight property and tenancy management web app built with React + Vite (frontend) and Convex (backend).

## Tech stack
- Frontend: Vite, React, TypeScript, Tailwind CSS, shadcn/ui
- Backend: Convex (functions, queries, mutations, http routes)

## Quick start
Prerequisites: Node 18+ and npm or yarn.

Install dependencies:

```bash
npm install
```

Run development server (frontend + Convex dev):

```bash
npm run dev
```

Build for production:

```bash
npm run build
```

## Project layout
- convex/: Convex backend functions, schema, http routes, and generated API artifacts.
- src/: React app source (App shell, pages, components, features).
- mvpPlan.md: Project MVP and production readiness plan.

Key Convex files:
- [convex/router.ts](convex/router.ts) — HTTP route definitions
- [convex/http.ts](convex/http.ts) — Convex http router (internal handlers)
- [convex/schema.ts](convex/schema.ts) — database schema & indexes

## Environment
Copy and populate `env.example` with required environment variables before running in non-dev environments. Secrets (API keys, Convex project tokens) should never be committed to source control.

## Convex notes
- This project uses Convex for auth and data storage. See the Convex dashboard linked in the original Chef project for deployment details.
- Follow Convex function guidelines in `convex/` (validators, new function syntax, and index-first queries).

## Development notes & conventions
- Use the validators provided in Convex functions for args/returns.
- Enforce org/role checks server-side for all mutations and queries.
- Prefer small, focused changes; keep database migrations/indexes in `convex/schema.ts`.

## Where to look next
- Frontend entry: [src/main.tsx](src/main.tsx)
- App shell and routes: [src/App.tsx](src/App.tsx)
- Convex backend: [convex/](convex/)

## Contributing
Open issues or PRs for bug fixes, documentation, and small features. For larger changes, open an issue first to discuss the design.

## License
Project license not specified — add one if you plan to publish.

## More
See `mvpPlan.md` for the project's production-readiness checklist and roadmap.

# Doctor Tracker — Frontend

Next.js 16 (App Router, TypeScript, Tailwind CSS) client for the Doctor Tracker admin portal. It talks to the separate Express API (`doctor-tracker-backend`) over REST.

> Work in progress: Phase 1 foundation. The full README (elevator pitch, architecture, technical decisions, screenshots) is completed in Phase 14. See `PROJECT_CONTEXT.md` for the plan and decision log.

## Requirements

- Node.js 22+
- The backend running locally (default `http://localhost:4000`)

## Local setup

```bash
npm install
cp .env.example .env.local   # then adjust NEXT_PUBLIC_API_BASE_URL if needed
npm run dev                  # http://localhost:3000
```

## Scripts

| Script                            | What it does                               |
| --------------------------------- | ------------------------------------------ |
| `npm run dev`                     | Start the dev server                       |
| `npm run build` / `npm start`     | Production build / serve it                |
| `npm run lint`                    | ESLint (Next.js config)                    |
| `npm run typecheck`               | Generate route types, then `tsc --noEmit`  |
| `npm test`                        | Vitest + React Testing Library, single run |
| `npm run format` / `format:check` | Prettier write / check                     |

## Environment variables

| Name                       | Purpose                                                                                            |
| -------------------------- | -------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_BASE_URL` | Base URL of the API, including `/api/v1`. Public — never put secrets in `NEXT_PUBLIC_*` variables. |

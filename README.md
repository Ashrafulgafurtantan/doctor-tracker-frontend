# Doctor Tracker — Frontend

**Live app:** http://13.207.224.193 · **Backend repo:** https://github.com/Ashrafulgafurtantan/doctor-tracker-backend
**Demo login:** `demo@doctortracker.test` (password shared in the submission email)

## Description

Doctor Tracker is a secure administrative web app that lets an authenticated admin manage doctors
and their patients in one place. Admins can find doctors and patients quickly with search, filters
and server-side pagination, see and change which patients belong to which doctors (a patient can
have several), edit and remove records safely with confirmations, and read a dashboard that shows
how many doctors and patients they manage, how patients are distributed across doctors and
conditions, and how new records change over time. The interface follows a fixed design system
("Clinical Precision / Editorial Clarity"), works on desktop and mobile, and is keyboard accessible.

## Tech stack

Next.js 16 (App Router, Cache Components) · React 19 · TypeScript · Tailwind CSS 4 · TanStack Query 5 ·
Zod · lucide-react · Vitest + Testing Library · Docker

## Setup guide (local)

Requirements: Node.js 22+, and the backend running locally (see the backend README).

```bash
git clone https://github.com/Ashrafulgafurtantan/doctor-tracker-frontend.git
cd doctor-tracker-frontend
npm install
cp .env.example .env.local    # API base URL, defaults to http://localhost:4000/api/v1
npm run dev                   # http://localhost:3000
```

Open http://localhost:3000 (use `localhost`, not `127.0.0.1`: the API's CORS allows exactly
`http://localhost:3000`) and sign in with the admin created by the backend's `npm run seed:admin`.

### Environment variables (`.env.example`)

| Name                       | Purpose                                                                                                                                                                                                                                 |
| -------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_API_BASE_URL` | API base including `/api/v1`. Absolute for local dev (`http://localhost:4000/api/v1`); relative (`/api/v1`) when frontend and API share one domain behind nginx. Read at **build** time. Public — never put secrets in `NEXT_PUBLIC_*`. |

### Scripts

| Script                               | What it does                                    |
| ------------------------------------ | ----------------------------------------------- |
| `npm run dev`                        | Dev server                                      |
| `npm run build` / `npm start`        | Production build (standalone output) / serve it |
| `npm test`                           | 124 tests (Vitest + Testing Library)            |
| `npm run lint` / `npm run typecheck` | ESLint / route types + `tsc --noEmit`           |
| `npm run format` / `format:check`    | Prettier                                        |

## System architecture

```
Browser
  ├─ Next.js app (this repo): routes, UI, client-side session
  │    ├─ AuthProvider ── access token in memory; refresh via HttpOnly cookie (single-flight + Web Lock)
  │    ├─ QueryProvider ── TanStack Query cache for doctors / patients / dashboard (cleared on sign-out)
  │    └─ apiRequest() ── adds Bearer token, refreshes before expiry, retries once after 401
  └─ REST over HTTP(S) ──▶ Express API (/api/v1) ──▶ MongoDB Atlas
```

In production nginx serves both on one origin: `/api/*` → API, everything else → this app, so the
refresh cookie stays first-party and the app is built with `NEXT_PUBLIC_API_BASE_URL=/api/v1`.

```
src/
  app/                 routes: (auth)/login, (portal)/dashboard, doctors, doctors/[id], doctors/[id]/edit,
                       doctors/[id]/patients/new, doctors/new, patients, patients/[id]/edit
  components/layout/   app shell, sidebar, mobile drawer (<dialog>), header, breadcrumbs, page header
  components/ui/       button, text field, select, search, badge, data table, pagination, dialogs, states
  features/auth/       login form, route gate, account menu
  features/doctors/    list, form, detail, doctor's patients, assign dialog (+ api.ts hooks)
  features/patients/   list, form, edit, add-under-doctor (+ api.ts hooks)
  features/dashboard/  metrics, patients per doctor, condition distribution, SVG trends chart
  lib/api/             fetch client, error model, typed contract (mirrors the backend OpenAPI)
  lib/auth/            in-memory session, refresh coordination, safe redirects
  styles/tokens.test.ts  fails on raw colours, arbitrary pixel values or off-scale spacing
```

**Screens:** Login · Dashboard · Doctors list · Add/Edit doctor · Doctor details (with the doctor's
patients, add patient, assign existing patient, remove from list) · Patients list · Edit patient.

## Technical decisions

### 1. TanStack Query for server state, React context only for the session

Almost all state here is server data (doctors, patients, dashboard numbers), so instead of Redux the
app uses TanStack Query: each list is cached by its filter key, the previous page stays on screen
while the next loads (`keepPreviousData`), identical requests are deduplicated, and every mutation
invalidates exactly the data it affects (a patient edit refreshes patient lists, doctor patient
counts and the dashboard). Filters live in the URL (`?search=…&page=2`), so views survive reloads
and the Back button works. The only global client state is the session, kept in a small React
context. _Trade-off:_ one more dependency, in exchange for removing hand-written loading/caching
code and the bugs that come with it.

### 2. Access token in memory, coordinated refresh, client-side route gate

The access token is never written to localStorage or sessionStorage (XSS-safe); the refresh token
is an HttpOnly cookie the app cannot read. Because each refresh token is single-use on the server,
refreshes are coordinated: one shared in-flight request per tab and the Web Locks API across tabs,
so React StrictMode double effects or two tabs opening at once never trip reuse detection. A
sign-out in one tab signs out the others via BroadcastChannel. Since the session lives in the
browser, portal routes are gated on the client (the API still authorises every request).
_Trade-off:_ a page reload shows a brief "Checking your session…" while the session is restored.

## Design system

All values come from `DOCTOR_TRACKER_FRONTEND_CONTRACT.md` (evergreen sidebar, Manrope / DM Sans /
IBM Plex Mono, fixed type and spacing scales). Tailwind's default scales are disabled in
`src/app/globals.css`, so off-contract classes do not compile, and `src/styles/tokens.test.ts`
guards components. Accessibility: semantic tables, labelled controls, visible focus rings (light
ring on dark surfaces), modal dialogs with focus management, colour never the only signal.

## Deployment

Docker image (Next.js standalone) pushed to Docker Hub and run on AWS EC2 behind nginx with the API.
See the backend repo's `deploy/EC2-DEMO-QUICKSTART.md`. Build:

```bash
docker build --build-arg NEXT_PUBLIC_API_BASE_URL=/api/v1 -t doctor-tracker-frontend .
```

(From Git Bash on Windows prefix with `MSYS_NO_PATHCONV=1`, or `/api/v1` is rewritten to a Windows path.)

## Screenshots

### Desktop (1440 × 900)

| Login                                        | Dashboard                                            |
| -------------------------------------------- | ---------------------------------------------------- |
| ![Login](docs/screenshots/desktop-login.png) | ![Dashboard](docs/screenshots/desktop-dashboard.png) |

| Doctors                                               | Doctor details                                                 |
| ----------------------------------------------------- | -------------------------------------------------------------- |
| ![Doctors list](docs/screenshots/desktop-doctors.png) | ![Doctor details](docs/screenshots/desktop-doctor-details.png) |

| Patients                                                | Edit patient                                               |
| ------------------------------------------------------- | ---------------------------------------------------------- |
| ![Patients list](docs/screenshots/desktop-patients.png) | ![Edit patient](docs/screenshots/desktop-edit-patient.png) |

### Mobile (390 × 844)

| Dashboard                                                  | Navigation                                                   | Doctors                                                | Patients                                                 |
| ---------------------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------ | -------------------------------------------------------- |
| ![Mobile dashboard](docs/screenshots/mobile-dashboard.png) | ![Mobile navigation](docs/screenshots/mobile-navigation.png) | ![Mobile doctors](docs/screenshots/mobile-doctors.png) | ![Mobile patients](docs/screenshots/mobile-patients.png) |

// Base URL of the Express API, e.g. http://localhost:4000/api/v1. Next.js inlines
// NEXT_PUBLIC_* values at build time, so this must be set before `next build` / `next dev`.
const configured = process.env.NEXT_PUBLIC_API_BASE_URL;

if (!configured) {
  throw new Error(
    "NEXT_PUBLIC_API_BASE_URL is not set. Copy .env.example to .env.local and set the API URL.",
  );
}

export const API_BASE_URL = configured.replace(/\/+$/, "");

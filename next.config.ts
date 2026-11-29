import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  experimental: {
    // The portal is rendered only after the browser confirms the session (ADR-032), so the
    // dev-time instant-navigation check, which renders routes on the server where there is no
    // session, can never see portal pages and warns on every one. Validate only segments that
    // export `instant` explicitly.
    instantInsights: { validationLevel: "manual-warning" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;

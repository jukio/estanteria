import type { NextConfig } from "next";

/**
 * Security headers for every route. No Content-Security-Policy on purpose: a correct one needs a
 * per-request nonce for Next's inline scripts, which forces every page to render dynamically and
 * defeats Cache Components / partial prefetching. A static CSP would need 'unsafe-inline'
 * (no real protection against XSS), so it is documented as a known gap instead (see README, Seguridad).
 */
const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  // Only meaningful (and only sent) in production, where the site is always served over HTTPS.
  ...(process.env.NODE_ENV === "production"
    ? [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" }]
    : []),
];

const nextConfig: NextConfig = {
  headers: async () => [{ source: "/:path*", headers: securityHeaders }],
  cacheComponents: true,
  partialPrefetching: true,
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

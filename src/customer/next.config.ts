import { execSync } from "node:child_process";
import type { NextConfig } from "next";

// The commit this build was made from, for /api/health. Baked in at build
// time, so each release reports its own commit, also after a rollback.
function buildCommit() {
  try {
    return execSync("git rev-parse --short HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString().trim();
  } catch {
    return "unknown";
  }
}

// The only other site that may show these pages in a frame: the admin portal,
// for its template previews
const adminUrl = process.env.NODE_ENV === "development" ? "http://localhost:3100" : "https://admin.peyyala.com";

const nextConfig: NextConfig = {
  env: { BUILD_COMMIT: buildCommit() },
  // No "X-Powered-By: Next.js" header: no need to tell strangers what runs here
  poweredByHeader: false,
  // Dev only: let phones on the local network load the dev server's scripts.
  // Without this the page renders but nothing on it responds to taps.
  allowedDevOrigins: ["192.168.*.*"],
  experimental: {
    agentFeedback: true,
    // The root layout sits under [template], so unmatched URLs have no layout
    // of their own: they use app/global-not-found.tsx
    globalNotFound: true,
    // Size the build's worker pool by free memory, not CPU cores. With one
    // worker per core, builds ran out of memory on a busy 8 GB machine; small
    // servers have the same problem.
    memoryBasedWorkersCount: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          // Browsers trust the declared file type instead of guessing
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), browsing-topics=()" },
          // Only this site and the admin can show these pages in a frame
          // (clickjacking). Forms only post here, and no plugins. A policy for
          // scripts would need a fresh nonce per request, which would stop
          // pages being prerendered.
          { key: "Content-Security-Policy", value: `frame-ancestors 'self' ${adminUrl}; base-uri 'self'; form-action 'self'; object-src 'none'` },
          // HTTPS only, once a browser has seen the site over HTTPS (ignored over plain HTTP)
          { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
        ],
      },
    ];
  },
};

export default nextConfig;

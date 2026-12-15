import type { NextConfig } from "next";

/**
 * The app loads no third-party scripts, fonts or images, so the policy can stay
 * closed: only same-origin resources. `'unsafe-inline'` is required by Next's
 * inline bootstrap and by the CSS custom properties the UI writes at runtime;
 * a nonce-based policy would force dynamic rendering on every page, so it is
 * not used and this limitation is documented instead of hidden.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "img-src 'self' data: blob:",
  "font-src 'self' data:",
  "style-src 'self' 'unsafe-inline'",
  "script-src 'self' 'unsafe-inline'",
  "connect-src 'self'",
  "media-src 'self'",
  "worker-src 'self' blob:",
  "manifest-src 'self'",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=(), payment=()",
  },
  { key: "Cross-Origin-Resource-Policy", value: "same-origin" },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
  ...(process.env.NODE_ENV === "production"
    ? [{ key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" }]
    : []),
  // Production only: the dev server needs eval and a websocket for HMR.
  ...(process.env.NODE_ENV === "production"
    ? [{ key: "Content-Security-Policy", value: contentSecurityPolicy }]
    : []),
];

const config: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  images: {
    // Next 16 refuses local image URLs with a query string unless a pattern
    // allows it. Captures carry `?v=<content hash>` so a recaptured file gets a
    // new URL; the other next/image sources are listed so they keep working.
    // No `search` value means any hash matches; the path set stays narrow.
    localPatterns: [
      { pathname: "/previews/**" },
      { pathname: "/posters/**" },
      { pathname: "/materials/thumbs/**" },
    ],
    // Captures are stored at 2x and served through these widths; 90 keeps small
    // UI text legible when a visitor opens the image at full size.
    qualities: [75, 88, 90],
    formats: ["image/avif", "image/webp"],
    // A library card is 603 CSS px wide at 1440. On a DPR 2 screen it needs
    // about 1206 physical px, so 1280 must exist: with the old ladder the
    // browser jumped from 640 to 1920 and either over- or under-fetched.
    deviceSizes: [640, 750, 828, 1080, 1200, 1280, 1440, 1536, 1920, 2048, 2880, 3840],
    // Small steps for a 171 px phone card and the 190 px list thumbnail.
    imageSizes: [16, 32, 48, 64, 96, 128, 190, 256, 384],
  },
  experimental: {
    // Inlining was reverted in 0.47: Next embedded the compiled 296 KB stylesheet
    // in the RSC payload, twice, which added ~593 KB to every page, including the
    // 404. The stylesheet is now a cached, compressed request instead.
    inlineCss: false,
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default config;

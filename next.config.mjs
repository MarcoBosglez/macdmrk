// ---- security headers ---------------------------------------------------
// Sent with every response. The Content-Security-Policy (CSP) has no
// nonces, so pages stay static (a nonce would make every page render per
// request). Scripts and styles may come from this site or be inline,
// since Next.js and next-themes write inline scripts. Everything else is
// limited to this site unless a line below allows it.
// Guide: node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md

const isDev = process.env.NODE_ENV === "development";
// Vercel's toolbar on preview deployments loads from these. Production
// doesn't show the toolbar, so it doesn't get them.
// https://vercel.com/docs/vercel-toolbar/managing-toolbar
const preview = process.env.VERCEL_ENV === "preview";
const toolbar = (sources) => (preview ? ` ${sources}` : "");

/** `fonts`: the demo pages in public/demos load Google Fonts. */
function contentSecurityPolicy({ fonts = false } = {}) {
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}${toolbar("https://vercel.live")}`,
    `style-src 'self' 'unsafe-inline'${fonts ? " https://fonts.googleapis.com" : ""}${toolbar("https://vercel.live")}`,
    `font-src 'self'${fonts ? " https://fonts.gstatic.com" : ""}${toolbar("https://vercel.live https://assets.vercel.com")}`,
    `img-src 'self' data: blob:${toolbar("https://vercel.live https://vercel.com")}`,
    // The dev server's hot reload uses a websocket.
    `connect-src 'self'${isDev ? " ws:" : ""}${toolbar("https://vercel.live wss://ws-us3.pusher.com")}`,
    // Case studies embed demos from this site and one from GitHub Pages (rock-em).
    `frame-src 'self' https://marcobosglez.github.io${toolbar("https://vercel.live")}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    // Only this site may show its pages in a frame (the case studies frame /demos).
    "frame-ancestors 'self'",
  ].join("; ");
}

const securityHeaders = [
  // Older browsers' version of frame-ancestors.
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Browser features the site never uses. Clipboard, share, motion sensors
  // and audio aren't listed, so they keep working.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=(), browsing-topics=()" },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
];

/** @type {import('next').NextConfig} */
const nextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      // Not on PDFs: a CSP does nothing for them, and object-src 'none' can
      // stop a browser's built-in PDF viewer from opening the résumé.
      { source: "/((?!.*\\.pdf).*)", headers: [{ key: "Content-Security-Policy", value: contentSecurityPolicy() }] },
      // When two rules set the same header, the later one wins.
      { source: "/demos/:path*", headers: [{ key: "Content-Security-Policy", value: contentSecurityPolicy({ fonts: true }) }] },
    ];
  },
  async redirects() {
    return [
      // Old slug from when the project was still in progress.
      {
        source: "/work/a-star-algorithm-pathfinding-in-progress",
        destination: "/work/a-star-pathfinding",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;

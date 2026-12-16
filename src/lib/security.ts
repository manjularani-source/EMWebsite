import { statisticsId } from "./statistics";

/**
 * Rules sent with every page that tell the visitor's browser what it may load, send and show.
 *
 * Inline scripts stay allowed ('unsafe-inline'). Next.js puts small ones in every page, and the stricter choice, a
 * new code per visit, would mean building each page on every visit instead of in advance. Nothing a visitor types is
 * shown to others, and these rules still stop scripts, pictures and data going to or coming from any other website.
 */
export function securityHeaders({ siteUrl = process.env.SITE_URL, statistics = process.env.STATISTICS_ID, development = process.env.NODE_ENV === "development" } = {}) {
  const online = !!siteUrl?.startsWith("https://");
  // Google's own list for Analytics. A tag added later in Tag Manager may need more addresses here.
  const google = statisticsId(statistics)
    ? { scripts: " https://*.googletagmanager.com", data: " https://*.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com" }
    : { scripts: "", data: "" };
  const policy = [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${development ? " 'unsafe-eval'" : ""}${google.scripts}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' blob: data:${google.data}`,
    "font-src 'self' data:",
    `connect-src 'self'${google.data}`,
    "frame-src 'self' https://www.instagram.com https://www.youtube-nocookie.com", // videos, only after a visitor presses play
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    ...(online ? ["upgrade-insecure-requests"] : []),
  ].join("; ");

  return [
    { key: "Content-Security-Policy", value: policy },
    { key: "X-Content-Type-Options", value: "nosniff" },
    { key: "X-Frame-Options", value: "DENY" },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    // Browsers then use only HTTPS for 30 days after a visit. Short on purpose, and for this address only: it cannot be
    // taken back early, and the domain's other addresses are not ours to decide. Raise it to a year once settled.
    ...(online ? [{ key: "Strict-Transport-Security", value: "max-age=2592000" }] : []),
  ];
}

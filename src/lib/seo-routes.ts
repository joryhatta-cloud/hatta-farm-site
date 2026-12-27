/**
 * Auto-synced registry of publicly-crawlable routes. Consumed by the
 * /sitemap.xml handler in src/server/entry.ts.
 */

export interface SeoRoute {
  path: string;
  changefreq?:
    | "always"
    | "hourly"
    | "daily"
    | "weekly"
    | "monthly"
    | "yearly"
    | "never";
  priority?: number;
  lastmod?: string;
}

export const seoRoutes: SeoRoute[] = [
  { path: "/", changefreq: "weekly", priority: 1.0 },
  { path: "/contact", changefreq: "monthly", priority: 0.8 },
  { path: "/hatta-guide", changefreq: "monthly", priority: 0.8 },
  { path: "/services", changefreq: "monthly", priority: 0.8 },
  { path: "/admin/login", changefreq: "monthly", priority: 0.5 },
  { path: "/admin/setup", changefreq: "monthly", priority: 0.5 },
  { path: "/admin", changefreq: "monthly", priority: 0.8 },
  { path: "/admin/properties", changefreq: "monthly", priority: 0.5 },
  { path: "/admin/analytics", changefreq: "monthly", priority: 0.5 },
  { path: "/farmhouses", changefreq: "monthly", priority: 0.8 },
  { path: "/chalets", changefreq: "monthly", priority: 0.8 },
  { path: "/villas", changefreq: "monthly", priority: 0.8 },
  { path: "/farm-stays", changefreq: "monthly", priority: 0.8 },
  { path: "/holiday-homes", changefreq: "monthly", priority: 0.8 },
  { path: "/rooms", changefreq: "monthly", priority: 0.8 },
  { path: "/event-friendly-stays", changefreq: "monthly", priority: 0.8 },
];

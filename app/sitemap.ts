import type { MetadataRoute } from "next";
import { absoluteSiteUrl, localePublicPath, normalizeRoutePath, siteConfig } from "../lib/site-config";
import { loadPageContent } from "../lib/content-loader";

export const dynamic = "force-static";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const primary: MetadataRoute.Sitemap = await Promise.all(siteConfig.routes.filter((route) => route.index !== false).map(async (route): Promise<MetadataRoute.Sitemap[number]> => {
    // The page's own last content change (written when its words are), never
    // the build time: prefer the updatedAt the content JSON records, falling
    // back to the route contract's lastModified.
    const content = await loadPageContent(route.contentKey ?? route.path, route);
    const updatedAt = (content as { updatedAt?: string }).updatedAt;
    // One URL spelling for the whole sitemap: the apex origin siteOrigin()
    // pins, and a trailing slash on every path (home included), matching the
    // canonical tags and the serving redirects — a slashless spelling here
    // would hand crawlers a second, redirecting form of every address.
    const path = normalizeRoutePath(route.path);
    return {
      url: absoluteSiteUrl(path === "/" ? "/" : `${path}/`),
      ...(updatedAt ? { lastModified: updatedAt } : route.lastModified ? { lastModified: route.lastModified } : {}),
      changeFrequency: path === "/" ? "weekly" : "monthly",
      priority: path === "/" ? 1 : 0.7,
    };
  }));
  // Locale pages ship in the same sitemap under their public /{code}/ paths;
  // a site without locales contributes nothing here.
  const locales: MetadataRoute.Sitemap = (siteConfig.locales ?? []).flatMap((locale) =>
    locale.routes.filter((route) => route.index !== false).map((route) => ({
      url: absoluteSiteUrl(localePublicPath(locale.code, route.path)),
      ...(route.lastModified ? { lastModified: route.lastModified } : {}),
      changeFrequency: normalizeRoutePath(route.path) === "/" ? "weekly" as const : "monthly" as const,
      priority: normalizeRoutePath(route.path) === "/" ? 0.8 : 0.6,
    })));
  // Every indexable route — the /changshi/ direct-answer entries included —
  // lives in the route table itself, so the sitemap is the route list plus
  // the locales and nothing else: one source of truth, no per-page patches
  // to forget when a page moves or retires.
  return [...primary, ...locales];
}

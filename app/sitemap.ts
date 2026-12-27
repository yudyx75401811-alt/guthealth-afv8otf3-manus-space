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
  // 直答型词条子页（/changshi/<slug>/，如胃镜检查前禁食禁水时间）与主路由
  // 表共用同一套 URL 拼写：apex 域名 + trailing slash，与 canonical 一致。
  // 主列表已覆盖的地址不再补，保证每个 URL 在 sitemap 里只出现一次。
  const changshiEntryPaths: { path: string; contentKey: string }[] = [
    { path: "/changshi/jinshijinshui/", contentKey: "changshi-jinshi" },
    { path: "/changshi/xirou-qiechu-yinshi/", contentKey: "xirou-qiechu-yinshi" },
  ];
  const primaryUrls = new Set(primary.map((entry) => entry.url));
  // 每条直答词条读自己的 content JSON，lastmod 跟着真正改动的那一页走，
  // 而不是兄弟页的 updatedAt。
  const changshiExtra: MetadataRoute.Sitemap = await Promise.all(
    changshiEntryPaths
      .filter((entry) => !primaryUrls.has(absoluteSiteUrl(entry.path)))
      .map(async (entry): Promise<MetadataRoute.Sitemap[number]> => {
        const content = await loadPageContent(entry.contentKey);
        const updatedAt = (content as { updatedAt?: string }).updatedAt;
        return {
          url: absoluteSiteUrl(entry.path),
          ...(updatedAt ? { lastModified: updatedAt } : {}),
          changeFrequency: "monthly",
          priority: 0.7,
        };
      }),
  );
  return [...primary, ...changshiExtra, ...locales];
}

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
    return {
      url: absoluteSiteUrl(route.path === "/" ? "/" : route.path),
      ...(updatedAt ? { lastModified: updatedAt } : route.lastModified ? { lastModified: route.lastModified } : {}),
      changeFrequency: route.path === "/" ? "weekly" : "monthly",
      priority: route.path === "/" ? 1 : 0.7,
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
  // 二环直答词条页（/changshi/ 栏目下的子词条，native registry 注册）：
  // 无论其 route 契约是否已并入 siteConfig.routes，都在这里显式登记进
  // sitemap；已被常规清单覆盖的路径跳过，避免同一 URL 出现两次。
  // lastModified 同样取内容 JSON 的 updatedAt，而不是构建时间。
  const changshiSubPages = [
    { path: "/changshi/jinshijinshui/", contentKey: "changshi-jinshi" },
  ];
  const coveredPaths = new Set(siteConfig.routes.map((route) => normalizeRoutePath(route.path)));
  const changshiEntries: MetadataRoute.Sitemap = await Promise.all(changshiSubPages
    .filter((page) => !coveredPaths.has(normalizeRoutePath(page.path)))
    .map(async (page): Promise<MetadataRoute.Sitemap[number]> => {
      const content = await loadPageContent(page.contentKey);
      const updatedAt = (content as { updatedAt?: string }).updatedAt;
      return {
        url: absoluteSiteUrl(page.path),
        ...(updatedAt ? { lastModified: updatedAt } : {}),
        changeFrequency: "monthly",
        priority: 0.7,
      };
    }));
  return [...primary, ...changshiEntries, ...locales];
}

import type { MetadataRoute } from "next";
import { siteOrigin } from "../lib/site-config";

export const dynamic = "force-static";

// Every crawler gets the whole site: the content is public health education,
// so AI answer engines are traffic, not threats. The AI crawlers are named in
// their own explicit groups ahead of the catch-all because a robots.txt
// reader honours only the group matching its own token — the `User-Agent: *`
// group alone does not promise each vendor's fetcher that it may crawl.
const AI_CRAWLERS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "PerplexityBot", "Google-Extended"];

export default function robots(): MetadataRoute.Robots {
  const origin = siteOrigin();
  return {
    rules: [...AI_CRAWLERS.map((userAgent) => ({ userAgent, allow: "/" })), { userAgent: "*", allow: "/" }],
    sitemap: `${origin}/sitemap.xml`,
    host: origin,
  };
}

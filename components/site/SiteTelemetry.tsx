"use client";

// 站点的量测组件（owner-accounts.md「Analytics」「Events」）：渲染为空，做两
// 件事——
// 1. 每次页面浏览（首次加载与站内跳转）经 lib/telemetry 记一次 page_view；
// 2. 生产构建上读取 lib/site-config.json 的 analyticsTags（平台随版本保持
//    最新，站点代码绝不硬写 id，也绝不在构建期从环境变量读 id），把站长连
//    接的分析平台逐个挂上：GA4、Plausible、Clarity、Cloudflare Web
//    Analytics。没有对应 key 的平台一律不加载；预览构建一律不加载任何平台。
// 绝不写 <script> 元素或 dangerouslySetInnerHTML（代码检查会拒绝）：每个
// 标签都在 useEffect 里用 document.createElement("script") 挂到 head，各家
// 引导队列（window.dataLayer、clarity/plausible 队列）写成普通代码。

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackPageView } from "../../lib/telemetry";
import type { AnalyticsTags } from "../../lib/site-config";

function loadScript(src: string): HTMLScriptElement {
  const script = document.createElement("script");
  script.src = src;
  script.async = true;
  document.head.appendChild(script);
  return script;
}

function loadAnalyticsTags(tags: AnalyticsTags): void {
  if (tags.ga4) {
    window.dataLayer = window.dataLayer ?? [];
    const gtag = (...args: unknown[]): void => {
      window.dataLayer?.push(args);
    };
    window.gtag = gtag;
    gtag("js", new Date());
    gtag("config", tags.ga4);
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tags.ga4)}`);
  }
  if (tags.plausible?.src) {
    if (!window.plausible) {
      const shim = ((eventName: string, options?: { props?: Record<string, string | number | boolean> }) => {
        shim.q?.push([eventName, options]);
      }) as NonNullable<Window["plausible"]>;
      shim.q = [];
      window.plausible = shim;
    }
    const script = loadScript(tags.plausible.src);
    script.setAttribute("data-domain", tags.plausible.domain ?? window.location.hostname);
  }
  if (tags.clarity) {
    if (!window.clarity) {
      const shim = ((...args: unknown[]) => {
        shim.q?.push(args);
      }) as NonNullable<Window["clarity"]>;
      shim.q = [];
      window.clarity = shim;
    }
    loadScript(`https://www.clarity.ms/tag/${encodeURIComponent(tags.clarity)}`);
  }
  if (tags.cloudflare) {
    const script = loadScript("https://static.cloudflareinsights.com/beacon.min.js");
    script.setAttribute("data-cf-beacon", JSON.stringify({ token: tags.cloudflare }));
  }
}

export default function SiteTelemetry({ analyticsTags }: { analyticsTags: AnalyticsTags | null }) {
  const pathname = usePathname();
  const lastFired = useRef("");

  // 每次页面浏览记一次 page_view（pathname 变化时再次触发；同一挂载内的
  // 重复 effect 不重复上报）。
  useEffect(() => {
    if (lastFired.current === pathname) return;
    lastFired.current = pathname;
    trackPageView();
  }, [pathname]);

  // 分析平台只在生产构建挂载；tags 缺失（站长未连接任何平台）就什么都不挂。
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_BUILD_ENV !== "production") return;
    if (!analyticsTags) return;
    loadAnalyticsTags(analyticsTags);
  }, [analyticsTags]);

  return null;
}

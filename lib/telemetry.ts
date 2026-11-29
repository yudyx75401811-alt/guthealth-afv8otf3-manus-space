// 站点唯一的埋点出口（PRD 第 5 节「量测」）。每个关键事件（page_view、
// task_start、task_complete、export、red_flag_alert）都经由这一个 helper
// 上报，走三条通路：
//   1. push {name, path, at} 到 window.__shipsiteEvents —— 预览与生产都有，
//      QA 的验收读取与站长的数据核对都从这里读；
//   2. 生产构建上转发给页面已加载的每个分析平台（gtag／plausible／clarity，
//      clarity 同时记 funnel_step）——预览不加载任何平台（见
//      components/site/SiteTelemetry.tsx），因此也绝不转发；
//   3. POST /api/_site/events（navigator.sendBeacon），预览与生产都发，
//      Worker 把事件写进 D1 的 shipsite_events 表。
// 事件只在动作发生的当下触发（第一次作答、生成、导出、命中红旗、一次页面
// 浏览），绝不在页面加载时批量补报。props 只装少量短值（工具 id、数量、
// 格式、布尔标志），绝不携带访客输入的内容、症状、药名或检索词（P26，与
// /yinsi/ 的承诺一致）；path 只取 pathname，网址参数与 hash 永不入埋点。

export type TelemetryProps = Record<string, string | number | boolean>;

type PlausibleFn = ((eventName: string, options?: { props?: TelemetryProps }) => void) & {
  q?: unknown[];
};
type ClarityFn = ((...args: unknown[]) => void) & { q?: unknown[] };

declare global {
  interface Window {
    __shipsiteEvents?: { name: string; path: string; at: string }[];
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    plausible?: PlausibleFn;
    clarity?: ClarityFn;
  }
}

function isProductionBuild(): boolean {
  return process.env.NEXT_PUBLIC_BUILD_ENV === "production";
}

// 事件路径只取 pathname：网址参数与 hash 永不进入埋点（P26）。
function eventPath(): string {
  if (typeof window === "undefined") return "/";
  let path = window.location.pathname || "/";
  if (!path.startsWith("/")) path = `/${path}`;
  return path.slice(0, 300);
}

function forwardToPlatforms(name: string, props: TelemetryProps): void {
  try {
    window.gtag?.("event", name, props);
  } catch {
    // 单个平台转发失败不影响工具，也不影响其余通路。
  }
  try {
    window.plausible?.(name, { props });
  } catch {
    // 同上。
  }
  try {
    if (window.clarity) {
      window.clarity("event", name);
      window.clarity("set", "funnel_step", name);
    }
  } catch {
    // 同上。
  }
}

function postToWorker(name: string, path: string, props: TelemetryProps): void {
  try {
    const body = JSON.stringify({ name, path, props });
    if (typeof navigator !== "undefined" && typeof navigator.sendBeacon === "function") {
      // sendBeacon 在页面即将离开时也不丢事件。
      navigator.sendBeacon("/api/_site/events", new Blob([body], { type: "application/json" }));
      return;
    }
    void fetch("/api/_site/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    // 上报失败绝不影响工具本身。
  }
}

// 全站唯一的事件入口：任何埋点都经由这里，不走第二条路。
export function trackEvent(name: string, props: TelemetryProps = {}): void {
  if (typeof window === "undefined") return;
  const path = eventPath();
  const at = new Date().toISOString();
  try {
    const queue = (window.__shipsiteEvents = window.__shipsiteEvents ?? []);
    queue.push({ name, path, at });
  } catch {
    // 上报失败绝不影响工具本身。
  }
  if (isProductionBuild()) {
    forwardToPlatforms(name, props);
  }
  postToWorker(name, path, props);
}

// sessionStorage 旗标只标「本标签页还没记过入口」；首次访问日期写
// localStorage——只有日期，不是任何设备标识。本站不设同意横幅（PRD：生产
// 统计为无 Cookie、无设备标识的聚合计数），因此两处都直接可写；写入失败
// （隐私模式等）就少一个标志，其余照常，绝不因此放弃上报。
const ENTRANCE_KEY = "shipsite:pageview:entrance";
const FIRST_VISIT_KEY = "shipsite:first-visit-date";

export function trackPageView(): void {
  if (typeof window === "undefined") return;
  const props: TelemetryProps = {};
  let entrance = false;
  try {
    if (!window.sessionStorage.getItem(ENTRANCE_KEY)) {
      entrance = true;
      window.sessionStorage.setItem(ENTRANCE_KEY, "1");
    }
  } catch {
    // sessionStorage 不可用：不判本标签页入口，也不写标志。
  }
  if (!entrance && document.referrer) {
    try {
      entrance = new URL(document.referrer).host !== window.location.host;
    } catch {
      // 解析不了的 referrer 不改变判定。
    }
  }
  if (entrance) {
    props.entrance = true;
    // returning：这台设备的浏览器是否在更早的某天打开过本站。
    try {
      const today = new Date().toISOString().slice(0, 10);
      const first = window.localStorage.getItem(FIRST_VISIT_KEY);
      if (first === null) {
        window.localStorage.setItem(FIRST_VISIT_KEY, today);
        props.returning = false;
      } else {
        props.returning = first !== today;
      }
    } catch {
      // localStorage 不可用：没有 returning 标志，其余照常。
    }
  }
  trackEvent("page_view", props);
}

// The site's one event helper. Every measurement goes through track(): it
// appends to window.__shipsiteEvents (QA's data-lines check reads it),
// forwards to the analytics tags the site config names (lib/site-config.json
// analyticsTags — plausible / a GA4-style gtag id), and POSTs the event to
// /api/_site/events so the row lands in D1. Each call happens at the moment
// the thing happens (a run starts, a result appears, an export saves, a page
// is viewed) — never batch-fired on page load.
import siteConfig from "./site-config.json";

export type ShipsiteEventName =
  | "page_view"
  | "task_start"
  | "task_complete"
  | "task_error"
  | "export"
  | "red_flag_alert"
  | "tool_job";

const KNOWN_EVENTS: readonly string[] = [
  "page_view",
  "task_start",
  "task_complete",
  "task_error",
  "export",
  "red_flag_alert",
  "tool_job",
];

type EventEntry = {
  name: ShipsiteEventName;
  path: string;
  props: Record<string, string | number | boolean>;
  occurred_at: string;
};

type PlausibleFn = (name: string, options?: { props?: Record<string, unknown> }) => void;
type GtagFn = (...args: unknown[]) => void;

declare global {
  interface Window {
    __shipsiteEvents?: EventEntry[];
    plausible?: PlausibleFn;
    gtag?: GtagFn;
    dataLayer?: unknown[];
  }
}

function forwardToAnalytics(name: ShipsiteEventName, props: Record<string, unknown>) {
  const tags = (siteConfig as { analyticsTags?: Record<string, unknown> } | undefined)?.analyticsTags;
  if (!tags || typeof window === "undefined") return;
  try {
    if (tags.plausible && typeof window.plausible === "function") {
      window.plausible(name, { props });
    }
    if ((tags.googleAnalytics || tags.gtag) && typeof window.gtag === "function") {
      window.gtag("event", name, props);
    }
  } catch {
    // Analytics must never break the tool.
  }
}

function send(entry: EventEntry) {
  const body = JSON.stringify({ events: [entry] });
  try {
    const blob = new Blob([body], { type: "application/json" });
    if (typeof navigator.sendBeacon === "function" && navigator.sendBeacon("/api/_site/events", blob)) return;
  } catch {
    // Fall through to fetch.
  }
  try {
    void fetch("/api/_site/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body,
      keepalive: true,
    })
      // Cancel the response body: network-idle probes must not wait on it.
      .then((r) => r.body?.cancel())
      .catch(() => undefined);
  } catch {
    // A lost measurement must never surface as an error to the visitor.
  }
}

export function track(
  name: ShipsiteEventName,
  props: Record<string, string | number | boolean> = {},
): void {
  if (typeof window === "undefined") return;
  if (!KNOWN_EVENTS.includes(name)) return;
  const entry: EventEntry = {
    name,
    path: window.location.pathname,
    props,
    occurred_at: new Date().toISOString(),
  };
  try {
    (window.__shipsiteEvents ??= []).push(entry);
  } catch {
    // Ignore.
  }
  forwardToAnalytics(name, props);
  send(entry);
}

/** page_view props: entrance=true when the visit arrived from outside this
 *  site (no referrer or another host) and was not a reload. Nothing is read
 *  from or written to any storage. */
export function pageViewProps(): Record<string, string | number | boolean> {
  if (typeof window === "undefined") return {};
  let entrance = false;
  try {
    const ref = document.referrer;
    let fromOutside = !ref;
    if (ref) {
      fromOutside = new URL(ref).host !== window.location.host;
    }
    const nav = performance.getEntriesByType("navigation")[0] as
      | PerformanceNavigationTiming
      | undefined;
    const isReload = nav?.type === "reload";
    entrance = fromOutside && !isReload;
  } catch {
    // If we cannot tell, send no entrance claim.
  }
  return entrance ? { entrance: true } : {};
}

// One job of a tool: from endJob() when the tool reaches a result or an
// error, until the visitor's first action afterwards (or the visitor leaves).
// Report it once at that first action, so the owner's benchmark knows how
// real jobs end — without any of the job's content.
type JobProps = Record<string, string | number | boolean>;
let pendingJob: JobProps | null = null;

export function endJob(props: JobProps): void {
  if (typeof window === "undefined") return;
  pendingJob = { ...props, lane: props.lane ?? "device" };
}

export function sendJob(
  next: "play" | "download" | "adjust" | "retry" | "another" | "leave",
): void {
  if (typeof window === "undefined" || !pendingJob) return;
  const props = { ...pendingJob, next };
  pendingJob = null;
  track("tool_job", props);
}

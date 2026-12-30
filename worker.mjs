// CSP script-src (CSP_SCRIPT_SRC wrangler var):
//   unset / anything else -> no script-src of either kind (the default). The
//                            enforced header still carries base-uri,
//                            object-src, frame-src, frame-ancestors and
//                            form-action on every response.
//   "enforce"             -> script-src joins the enforced header, by an
//                            explicit per-site decision.
// The default used to be Content-Security-Policy-Report-Only with no report
// endpoint: it enforced nothing, reported nowhere, and every browser logged a
// console error about it on every page, which the QA tester reported as the
// site's defect (Mashup Creator run_0a7bd2d5-2e9-infra-qa, 2026-11-14).
// Enforcing by default is not safe yet: the sites' ad and analytics tags load
// scripts the allowlist cannot foresee, and a blocked script is a broken tool
// or lost revenue that nothing on the page reports.
// The enforce allowlist comes from dist/__shipsite/csp.json (written by the
// postbuild generate-csp-manifest.mjs): per-route sha256 hashes for inline
// scripts plus the sanctioned external script hosts, with 'wasm-unsafe-eval'
// and blob: for the in-browser tools (WebAssembly decoders, blob-URL workers
// and audio worklets). A missing manifest or an unmapped route fails open: no
// script-src is sent for that response, with a console note so the gap is
// observable.
const cspManifestCache = new WeakMap();

function loadCspManifest(env, requestUrl) {
  let cached = cspManifestCache.get(env.ASSETS);
  if (!cached) {
    cached = env.ASSETS.fetch(new URL("/__shipsite/csp.json", requestUrl))
      .then(async (response) => {
        if (!response.ok) throw new Error(`status_${response.status}`);
        const manifest = await response.json();
        if (!manifest || typeof manifest !== "object" || typeof manifest.routes !== "object" || manifest.routes === null) {
          throw new Error("malformed_manifest");
        }
        return manifest;
      })
      .catch((error) => {
        console.warn(`csp-manifest-unavailable: withholding script-src (fail-open): ${error?.message ?? error}`);
        return null;
      });
    cspManifestCache.set(env.ASSETS, cached);
  }
  return cached;
}

// Request pathname -> manifest route key. Must stay behavior-identical to
// routeKeyForDistPath in scripts/generate-csp-manifest.mjs.
export function cspRouteKey(pathname) {
  let path = pathname;
  if (path.endsWith("/index.html")) path = path.slice(0, -"/index.html".length);
  else if (path.endsWith(".html")) path = path.slice(0, -".html".length);
  while (path.length > 1 && path.endsWith("/")) path = path.slice(0, -1);
  return path === "" ? "/" : path;
}

// huggingface.co answers a model download whose Referer is a *.workers.dev
// page with a 404 and no CORS header, while the same request with no Referer,
// or with a custom-domain or pages.dev Referer, gets its CDN redirect and
// Access-Control-Allow-Origin (measured 2026-11-17). Under
// strict-origin-when-cross-origin every preview's on-device model failed to
// load and the tool fell back silently (Mashup Creator HTDemucs). A page on
// workers.dev (previews, dev Workers, a site with no domain yet) therefore
// sends no Referer off its own origin; a site on its own domain keeps the
// default policy, so ad networks, partners' referral reports and API keys
// restricted by referrer still see where the visitor came from. Must stay
// behavior-identical to referrerPolicyFor in worker.backend.mjs.
export function referrerPolicyFor(requestUrl) {
  let host = "";
  try { host = new URL(requestUrl).hostname.toLowerCase(); } catch { /* unparsable: strictest */ return "same-origin"; }
  return host === "workers.dev" || host.endsWith(".workers.dev") ? "same-origin" : "strict-origin-when-cross-origin";
}

// Search hygiene the asset layer leaves out (claude-seo audit of Beat Maker,
// 2026-11-18). Must stay behavior-identical to the same functions in
// worker.backend.mjs.
// - A visitor or crawler on plain http is sent to https once, permanently.
//   HSTS only works after a first https visit, and http answered 200, so
//   every page also existed at a second, insecure URL. Local hosts
//   (wrangler dev, the local stack) keep http.
export function httpsRedirectFor(requestUrl) {
  let url;
  try { url = new URL(requestUrl); } catch { return null; }
  if (url.protocol !== "http:") return null;
  const host = url.hostname.toLowerCase();
  if (host === "localhost" || host.endsWith(".localhost") || /^[\d.]+$/.test(host) || host.startsWith("[")) return null;
  url.protocol = "https:";
  return url.toString();
}

// - A page or crawler request is moved with 301. Any other method (a
//   webhook or form POST sent to http) gets 308, because a 301 lets the
//   client resend it as a GET without its body.
export function httpsRedirectStatus(method) {
  return method === "GET" || method === "HEAD" ? 301 : 308;
}

// - The asset layer's trailing-slash redirect (/pricing -> /pricing/) is a
//   307, which says "temporary"; the slash URL is the canonical one for
//   good, so the redirect says so (308 keeps the method like 307 does).
export function permanentRedirectStatus(status) {
  return status === 307 ? 308 : status;
}

// - Next's hashed build output (/_next/static/), and the platform files
//   emit-static-assets.mjs names by their hash (/__shipsite/static/), never
//   change under their name, yet they were served max-age=0, so every page
//   view re-checked every script and stylesheet. Hashed files are cached for
//   a year, on a 304 too, since a revalidation answer replaces the cached
//   headers.
export function cacheControlFor(pathname, status) {
  return (status === 200 || status === 304) && (pathname.startsWith("/_next/static/") || pathname.startsWith("/__shipsite/static/")) ? "public, max-age=31536000, immutable" : null;
}

async function sha256Hex(input) {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  return [...new Uint8Array(digest)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function contactJson(body, status) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });
}

const CONTACT_SUBJECT_MAX = 80;
const CONTACT_PAGE_MAX = 200;
const CONTACT_MESSAGE_MAX = 2000;
const CONTACT_RATE_LIMIT = 5;
const CONTACT_RATE_WINDOW_MS = 3_600_000;

async function handleContactRoute(request, env) {
  if (request.method !== "POST") return contactJson({ error: "method_not_allowed" }, 405);
  let body;
  try {
    body = await request.json();
  } catch {
    return contactJson({ error: "invalid_json" }, 400);
  }
  const subject = typeof body?.subject === "string" ? body.subject.trim() : "";
  const page = typeof body?.page === "string" ? body.page.trim() : "";
  const message = typeof body?.message === "string" ? body.message.trim() : "";
  const replyEmail = typeof body?.reply_email === "string" ? body.reply_email.trim() : "";
  if (!subject || subject.length > CONTACT_SUBJECT_MAX) {
    return contactJson({ error: "invalid_input", field: "subject" }, 400);
  }
  if (!message || message.length > CONTACT_MESSAGE_MAX) {
    return contactJson({ error: "invalid_input", field: "message" }, 400);
  }
  if (page.length > CONTACT_PAGE_MAX) {
    return contactJson({ error: "invalid_input", field: "page" }, 400);
  }
  if (replyEmail && (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(replyEmail) || replyEmail.length > 254)) {
    return contactJson({ error: "invalid_input", field: "reply_email" }, 400);
  }
  if (!env.DB) return contactJson({ error: "storage_unavailable" }, 503);

  // Rate limit per visitor IP (hashed, never stored in plaintext): 5 per hour.
  const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
  const ipHash = await sha256Hex(ip);
  const now = new Date();
  try {
    const row = await env.DB
      .prepare("SELECT window_start, count FROM shipsite_contact_rate WHERE ip_hash = ?")
      .bind(ipHash)
      .first();
    if (row) {
      const started = Date.parse(row.window_start);
      const inWindow = Number.isFinite(started) && now.getTime() - started < CONTACT_RATE_WINDOW_MS;
      if (inWindow) {
        if (Number(row.count) >= CONTACT_RATE_LIMIT) return contactJson({ error: "rate_limited" }, 429);
        await env.DB.prepare("UPDATE shipsite_contact_rate SET count = count + 1 WHERE ip_hash = ?").bind(ipHash).run();
      } else {
        await env.DB
          .prepare("UPDATE shipsite_contact_rate SET window_start = ?, count = 1 WHERE ip_hash = ?")
          .bind(now.toISOString(), ipHash)
          .run();
      }
    } else {
      await env.DB
        .prepare("INSERT INTO shipsite_contact_rate (ip_hash, window_start, count) VALUES (?, ?, 1)")
        .bind(ipHash, now.toISOString())
        .run();
    }
    const id = "cm_" + crypto.randomUUID();
    await env.DB
      .prepare(
        "INSERT INTO shipsite_contact_messages (id, subject, page, message, reply_email, created_at) VALUES (?, ?, ?, ?, ?, ?)"
      )
      .bind(id, subject, page || null, message, replyEmail || null, now.toISOString())
      .run();
    return contactJson({ ok: true, id }, 200);
  } catch {
    return contactJson({ error: "storage_failed" }, 500);
  }
}

// Site event record (POST /api/_site/events): rows for the event names the
// site reports (page_view, task_start, task_complete, task_error, export,
// red_flag_alert, tool_job). Anonymous counts only — runtimePrivacy mode is
// "aggregate", so sid is stored NULL. A lost row must never disturb the
// visitor: insert failures still answer ok.
const EVENT_NAMES = new Set(["page_view", "task_start", "task_complete", "task_error", "export", "red_flag_alert", "tool_job"]);
const EVENTS_MAX_BATCH = 50;
const EVENTS_PROPS_MAX = 2000;
const EVENTS_RATE_LIMIT = 100;
const EVENTS_RATE_WINDOW_MS = 60_000;
const eventsRateBuckets = new Map();

function evtId() {
  const bytes = crypto.getRandomValues(new Uint8Array(8));
  return "evt_" + [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function eventsRateBucketKey(request) {
  const qaVisit = request.headers.get("x-shipsite-qa-visit");
  return qaVisit ? "qa:" + qaVisit : "ip:" + (request.headers.get("CF-Connecting-IP") ?? "unknown");
}

function eventsRateLimited(request) {
  const key = eventsRateBucketKey(request);
  const now = Date.now();
  const bucket = eventsRateBuckets.get(key);
  if (!bucket || now - bucket.start >= EVENTS_RATE_WINDOW_MS) {
    eventsRateBuckets.set(key, { start: now, count: 1 });
    if (eventsRateBuckets.size > 5000) {
      for (const [k, b] of eventsRateBuckets) if (now - b.start >= EVENTS_RATE_WINDOW_MS) eventsRateBuckets.delete(k);
    }
    return false;
  }
  bucket.count += 1;
  return bucket.count > EVENTS_RATE_LIMIT;
}

async function handleEventsRoute(request, env) {
  if (request.method !== "POST") return contactJson({ error: "method_not_allowed" }, 405);
  if (eventsRateLimited(request)) return contactJson({ error: "rate_limited" }, 429);
  let body;
  try {
    body = await request.json();
  } catch {
    return contactJson({ error: "invalid_json" }, 400);
  }
  const list = Array.isArray(body?.events) ? body.events : null;
  if (!list || list.length === 0 || list.length > EVENTS_MAX_BATCH) {
    return contactJson({ error: "invalid_input", field: "events" }, 400);
  }
  const rows = [];
  for (const entry of list) {
    const name = typeof entry?.name === "string" ? entry.name : "";
    if (!EVENT_NAMES.has(name)) return contactJson({ error: "unknown_event", name }, 400);
    const props = entry?.props;
    if (props === null || typeof props !== "object" || Array.isArray(props)) {
      return contactJson({ error: "invalid_input", field: "props" }, 400);
    }
    let propsJson;
    try {
      propsJson = JSON.stringify(props);
    } catch {
      return contactJson({ error: "invalid_input", field: "props" }, 400);
    }
    if (propsJson.length > EVENTS_PROPS_MAX) return contactJson({ error: "invalid_input", field: "props" }, 400);
    const path = typeof entry?.path === "string" && entry.path.length <= 200 ? entry.path : null;
    const occurred =
      typeof entry?.occurred_at === "string" && !Number.isNaN(Date.parse(entry.occurred_at))
        ? entry.occurred_at
        : new Date().toISOString();
    rows.push([evtId(), name, path, propsJson, occurred]);
  }
  if (!env.DB) return contactJson({ error: "storage_unavailable" }, 503);
  try {
    await env.DB
      .prepare(
        `INSERT INTO shipsite_events (id, sid, name, path, props, occurred_at) VALUES ${rows
          .map(() => "(?, NULL, ?, ?, ?, ?)")
          .join(", ")}`,
      )
      .bind(...rows.flat())
      .run();
    return contactJson({ ok: true, stored: rows.length }, 200);
  } catch (error) {
    // The visitor's action already happened; never surface storage trouble
    // to the page — but a dropped batch must be observable: print it to the
    // Worker logs (console.error) instead of being swallowed silently.
    console.error(`events-write-failed: dropped ${rows.length} event(s): ${error?.message ?? error}`);
    return contactJson({ ok: true }, 200);
  }
}

// Occasionally (about 1 request in 50) drop rows older than 90 days without
// delaying the response.
function maybePruneEvents(env) {
  if (Math.random() >= 0.02) return;
  try {
    env.DB?.prepare("DELETE FROM shipsite_events WHERE occurred_at < ?")
      .bind(new Date(Date.now() - 90 * 24 * 3600 * 1000).toISOString())
      .run();
  } catch {
    // Best effort.
  }
}

// The workers.dev host is temporary: once NEXT_PUBLIC_SITE_URL is the site's
// own domain, every hit on a workers.dev host in production moves to the same
// path and query there (GET/HEAD 301, other methods 308 so a POST keeps its
// body). Returns null when there is nothing to move.
export function domainRedirectFor(requestUrl, siteUrl) {
  let url;
  let site;
  try {
    url = new URL(requestUrl);
    site = siteUrl ? new URL(siteUrl) : null;
  } catch {
    return null;
  }
  if (!site || site.protocol !== "https:") return null;
  const host = url.hostname.toLowerCase();
  const siteHost = site.hostname.toLowerCase();
  if (!host.endsWith(".workers.dev") || host === siteHost) return null;
  url.protocol = "https:";
  url.hostname = siteHost;
  url.port = "";
  url.hash = "";
  return url.toString();
}

// The one host every generated URL names (lib/site-config.json "domain", the
// same origin siteOrigin() pins): the production Worker binds it and its www
// name as two custom domains (wrangler.toml routes), so both resolve. Serving
// content on both is how the home page was excluded as "Duplicate, Google
// chose different canonical than user" — two live spellings let the crawler
// prefer the www one (2026-12). The www name therefore never serves: it moves
// to the apex with a permanent redirect carrying the same path and query
// (GET/HEAD 301, other methods 308 so a POST keeps its body).
const SITE_APEX_HOST = "weichangbaoweizhang.com";

export function wwwRedirectFor(requestUrl, siteDomain) {
  let url;
  try { url = new URL(requestUrl); } catch { return null; }
  if (url.hostname.toLowerCase() !== `www.${siteDomain}`) return null;
  url.protocol = "https:";
  url.hostname = siteDomain;
  url.port = "";
  url.hash = "";
  return url.toString();
}

export default {
  async fetch(request, env) {
    // Production only: the workers.dev host redirects to the site's own
    // domain once NEXT_PUBLIC_SITE_URL names it. It runs before the http
    // redirect, so even a plain-http hit on a workers.dev host lands on the
    // domain's https URL directly instead of the workers.dev https one. The
    // preview never redirects.
    if (env.SHIPSITE_ENVIRONMENT === "production" && env.NEXT_PUBLIC_SITE_URL) {
      const siteUrl = domainRedirectFor(request.url, env.NEXT_PUBLIC_SITE_URL);
      if (siteUrl) return new Response(null, { status: httpsRedirectStatus(request.method), headers: { Location: siteUrl } });
    }
    // Also production only: the site's own www name never serves, it moves to
    // the apex origin the canonical tags name (wwwRedirectFor above), so
    // exactly one spelling of the site answers 200. The preview never
    // redirects.
    if (env.SHIPSITE_ENVIRONMENT === "production") {
      const apexUrl = wwwRedirectFor(request.url, SITE_APEX_HOST);
      if (apexUrl) return new Response(null, { status: httpsRedirectStatus(request.method), headers: { Location: apexUrl, "Cache-Control": "public, max-age=3600" } });
    }
    const secureUrl = httpsRedirectFor(request.url);
    if (secureUrl) return new Response(null, { status: httpsRedirectStatus(request.method), headers: { Location: secureUrl, "Cache-Control": "public, max-age=3600" } });
    const pathname = new URL(request.url).pathname;
    // /weiyan-zhengzhuang was merged into /weiyan and the old page deleted
    // from the static export. The export is static, so this worker is the
    // redirect surface: the old path, with or without its trailing slash,
    // answers 301 to /weiyan/ before the asset fallback can answer 404.
    if (pathname === "/weiyan-zhengzhuang" || pathname === "/weiyan-zhengzhuang/") {
      return new Response(null, {
        status: 301,
        headers: { Location: "/weiyan/", "Cache-Control": "public, max-age=3600" },
      });
    }
    // /changshi/changshi-chifan was merged into /changshi/xirou-qiechu-yinshi
    // (its day-by-day transition table now lives on the merged page) and its
    // native route entry was removed. Same pattern as the weiyan merge above:
    // the old path, with or without its trailing slash, answers 301 before
    // the asset layer can serve whatever remains for it.
    if (pathname === "/changshi/changshi-chifan" || pathname === "/changshi/changshi-chifan/") {
      return new Response(null, {
        status: 301,
        headers: { Location: "/changshi/xirou-qiechu-yinshi/", "Cache-Control": "public, max-age=3600" },
      });
    }
    // /changshi/changhuasheng-shishenme was merged into
    // /changshi/changhuasheng-fucha (the merged page now carries the
    // complete/incomplete subtype breakdown, the numeric risk/interval table
    // and the red-flag section) and its native route entry was removed. Same
    // pattern as the merges above: the old path, with or without its trailing
    // slash, answers 301 before the asset layer can serve whatever remains
    // for it.
    if (pathname === "/changshi/changhuasheng-shishenme" || pathname === "/changshi/changhuasheng-shishenme/") {
      return new Response(null, {
        status: 301,
        headers: { Location: "/changshi/changhuasheng-fucha/", "Cache-Control": "public, max-age=3600" },
      });
    }
    if (pathname === "/api/_site/contact") {
      return handleContactRoute(request, env);
    }
    if (pathname === "/api/_site/events") {
      maybePruneEvents(env);
      return handleEventsRoute(request, env);
    }
    const response = await env.ASSETS.fetch(request);
    const headers = new Headers(response.headers);
    const cacheControl = cacheControlFor(new URL(request.url).pathname, response.status);
    if (cacheControl) headers.set("Cache-Control", cacheControl);
    // The assets layer answers a miss (404) with no Content-Type header at
    // all. Paired with the nosniff header this worker always sets, firefox
    // reports any such script/style miss as `blocked due to MIME type ("")
    // mismatch` — which reads like a serving bug and buried a propagation
    // 404 behind a MIME mystery (run_2873ca24-9c0-infra, 2026-08-12). A body
    // without a declared type is served as plain text, so the block message
    // names an honest type and the 404 stays diagnosable as a 404.
    if (!headers.has("Content-Type")) headers.set("Content-Type", "text/plain; charset=utf-8");
    const preview = env.SHIPSITE_ENVIRONMENT === "preview";
    headers.set("Content-Security-Policy", `base-uri 'self'; object-src 'none'; frame-src 'self' https://www.youtube-nocookie.com; frame-ancestors ${preview ? "https://shipsite.ai https://www.shipsite.ai" : "'none'"}; form-action 'self' https://accounts.google.com https://connect.stripe.com`);
    headers.set("Strict-Transport-Security", "max-age=31536000; includeSubDomains; preload");
    headers.set("X-Content-Type-Options", "nosniff");
    if (!preview) headers.set("X-Frame-Options", "DENY");
    else headers.delete("X-Frame-Options");
    headers.set("Referrer-Policy", referrerPolicyFor(request.url));
    headers.set("Permissions-Policy", "camera=(), microphone=(self), geolocation=()");
    if (env.CF_VERSION_METADATA?.id) headers.set("X-Shipsite-Worker-Version", env.CF_VERSION_METADATA.id);
    const enforceScriptSrc = String(env.CSP_SCRIPT_SRC ?? "").toLowerCase() === "enforce";
    if (enforceScriptSrc && (headers.get("Content-Type") ?? "").toLowerCase().includes("text/html")) {
      const manifest = await loadCspManifest(env, request.url);
      // Unknown paths serve the exported 404 page, so its hashes are the
      // right ones for every 404 response regardless of the requested path.
      const routeKey = response.status === 404 ? "/404" : cspRouteKey(new URL(request.url).pathname);
      const hashes = manifest?.routes?.[routeKey];
      if (Array.isArray(hashes)) {
        const hosts = Array.isArray(manifest.hosts) ? manifest.hosts : [];
        const scriptSrc = ["script-src 'self' 'wasm-unsafe-eval' blob:", ...hosts, ...hashes.map((hash) => `'${hash}'`)].join(" ");
        headers.set("Content-Security-Policy", `${headers.get("Content-Security-Policy")}; ${scriptSrc}; worker-src 'self' blob:`);
      } else if (manifest) {
        console.warn(`csp-route-unmapped:${routeKey} — withholding script-src (fail-open)`);
      }
    }
    const status = permanentRedirectStatus(response.status);
    return new Response(response.body, { status, statusText: status === response.status ? response.statusText : "Permanent Redirect", headers });
  },
};

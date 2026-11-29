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

// POST /api/_site/events — the site's anonymous, aggregate event record
// (prd.md §5 measurement; owner-accounts.md "Events"): page_view, task_start,
// task_complete, export, red_flag_alert, each fired at the moment it happens.
// props holds a few short values (a tool id, a count, a format) — never what
// the visitor typed (P26). Rows older than 90 days are pruned; every accepted
// event answers with its id.
const EVENT_NAME_RE = /^[a-z][a-z0-9_]{1,39}$/;
const EVENT_PATH_MAX = 300;
const EVENT_PROPS_MAX_KEYS = 8;
const EVENT_PROP_STRING_MAX = 64;
const EVENT_RATE_LIMIT = 240;
const EVENT_RATE_WINDOW_MS = 3_600_000;
const EVENT_RETENTION_MS = 90 * 24 * 3_600_000;

// Returns "" when props is absent, a compact JSON string when every value is
// a short primitive, and null (refuse) for anything nested or oversized.
function eventPropsJson(props) {
  if (props === undefined || props === null) return "";
  if (typeof props !== "object" || Array.isArray(props)) return null;
  const keys = Object.keys(props);
  if (keys.length > EVENT_PROPS_MAX_KEYS) return null;
  const clean = {};
  for (const key of keys) {
    const value = props[key];
    if (typeof value === "string") {
      if (value.length > EVENT_PROP_STRING_MAX) return null;
      clean[key] = value;
    } else if (typeof value === "number" && Number.isFinite(value)) {
      clean[key] = value;
    } else if (typeof value === "boolean") {
      clean[key] = value;
    } else {
      return null;
    }
  }
  return JSON.stringify(clean);
}

async function handleEventsRoute(request, env) {
  if (request.method !== "POST") return contactJson({ error: "method_not_allowed" }, 405);
  let body;
  try {
    body = await request.json();
  } catch {
    return contactJson({ error: "invalid_json" }, 400);
  }
  const name = typeof body?.name === "string" ? body.name.trim() : "";
  if (!EVENT_NAME_RE.test(name)) {
    return contactJson({ error: "invalid_input", field: "name" }, 400);
  }
  let path = typeof body?.path === "string" ? body.path.trim() : "";
  if (!path) path = "/";
  // Only the pathname is kept: URL query and hash never enter the event
  // record (P26).
  path = path.split("?")[0].split("#")[0].slice(0, EVENT_PATH_MAX);
  if (!path.startsWith("/")) {
    return contactJson({ error: "invalid_input", field: "path" }, 400);
  }
  const propsJson = eventPropsJson(body?.props);
  if (propsJson === null) {
    return contactJson({ error: "invalid_input", field: "props" }, 400);
  }
  if (!env.DB) return contactJson({ error: "storage_unavailable" }, 503);

  // Rate limit per visitor: QA's x-shipsite-qa-visit id when present, else
  // the hashed IP (never stored in plaintext).
  const qaVisit = (request.headers.get("x-shipsite-qa-visit") ?? "").slice(0, 128);
  const visitorKey = qaVisit
    ? `qa:${qaVisit}`
    : await sha256Hex(request.headers.get("CF-Connecting-IP") ?? "unknown");
  const now = new Date();
  try {
    const row = await env.DB
      .prepare("SELECT window_start, count FROM shipsite_event_rate WHERE visitor_key = ?")
      .bind(visitorKey)
      .first();
    if (row) {
      const started = Date.parse(row.window_start);
      const inWindow = Number.isFinite(started) && now.getTime() - started < EVENT_RATE_WINDOW_MS;
      if (inWindow) {
        if (Number(row.count) >= EVENT_RATE_LIMIT) return contactJson({ error: "rate_limited" }, 429);
        await env.DB.prepare("UPDATE shipsite_event_rate SET count = count + 1 WHERE visitor_key = ?").bind(visitorKey).run();
      } else {
        await env.DB
          .prepare("UPDATE shipsite_event_rate SET window_start = ?, count = 1 WHERE visitor_key = ?")
          .bind(now.toISOString(), visitorKey)
          .run();
      }
    } else {
      await env.DB
        .prepare("INSERT INTO shipsite_event_rate (visitor_key, window_start, count) VALUES (?, ?, 1)")
        .bind(visitorKey, now.toISOString())
        .run();
    }
    const bytes = new Uint8Array(8);
    crypto.getRandomValues(bytes);
    const id = "evt_" + [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
    await env.DB
      .prepare("INSERT INTO shipsite_events (id, name, path, props, occurred_at) VALUES (?, ?, ?, ?, ?)")
      .bind(id, name, path, propsJson || null, now.toISOString())
      .run();
    // Prune rows older than 90 days on a few percent of events, not all: one
    // DELETE over the occurred_at index, cheap at this site's volume.
    if (Math.random() < 0.05) {
      await env.DB
        .prepare("DELETE FROM shipsite_events WHERE occurred_at < ?")
        .bind(new Date(now.getTime() - EVENT_RETENTION_MS).toISOString())
        .run();
    }
    return contactJson({ ok: true, id }, 200);
  } catch {
    return contactJson({ error: "storage_failed" }, 500);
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
    const secureUrl = httpsRedirectFor(request.url);
    if (secureUrl) return new Response(null, { status: httpsRedirectStatus(request.method), headers: { Location: secureUrl, "Cache-Control": "public, max-age=3600" } });
    if (new URL(request.url).pathname === "/api/_site/contact") {
      return handleContactRoute(request, env);
    }
    if (new URL(request.url).pathname === "/api/_site/events") {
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

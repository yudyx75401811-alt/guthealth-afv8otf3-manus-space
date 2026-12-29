"use client";

// Loads the owner's analytics tags on the production build only. The tags
// arrive as the server-provided `analyticsTags` prop — app/layout.tsx reads
// lib/site-config.json on the server and passes this one small object — so a
// client bundle never imports the site config again: the old value import
// pulled the whole config (recipe CSS, tool specs, route compositions) into
// every page's JavaScript. The component renders nothing: the effect appends
// each vendor's bootstrap to document.head, written as ordinary code, never
// as script text. Preview builds (NEXT_PUBLIC_BUILD_ENV != "production") load
// no analytics at all.
//
// Every literal URL in this file is one of the sanctioned vendor bootstraps;
// the Plausible src is read from the prop, never written here. No key or
// token value is written in this file: GA4/GTM/Clarity ids, the Cloudflare
// token and the Plausible domain all arrive through the prop.

import { useEffect } from "react";

/** The one analytics object the site config carries (SiteConfig's
 *  analyticsTags shape), restated locally so this client file keeps never
 *  importing lib/site-config. */
export type AnalyticsTagsConfig = {
  ga4?: string;
  gtm?: string;
  clarity?: string;
  cloudflare?: string;
  plausible?: { src?: string; domain?: string };
};

const PRODUCTION_BUILD = process.env.NEXT_PUBLIC_BUILD_ENV === "production";

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
    clarity?: ((...args: unknown[]) => void) & { q?: unknown[] };
  }
}

function scriptPresent(src: string): boolean {
  return document.head.querySelector(`script[src="${src}"]`) !== null;
}

function appendScript(src: string, attrs: Record<string, string> = {}, load: "async" | "defer" = "async") {
  if (scriptPresent(src)) return;
  const script = document.createElement("script");
  script.src = src;
  if (load === "async") script.async = true;
  else script.defer = true;
  for (const [name, value] of Object.entries(attrs)) script.setAttribute(name, value);
  document.head.appendChild(script);
}

export default function AnalyticsTags({ analyticsTags }: { analyticsTags?: AnalyticsTagsConfig }) {
  useEffect(() => {
    if (!PRODUCTION_BUILD) return;
    const tags = analyticsTags;
    if (!tags) return;

    // GA4: the gtag.js bootstrap queues into dataLayer, then the loader.
    if (tags.ga4) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function gtag() {
        // gtag.js processes arguments objects, not plain arrays.
        window.dataLayer!.push(arguments as unknown);
      };
      window.gtag!("js", new Date());
      window.gtag!("config", tags.ga4);
      appendScript(`https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(tags.ga4)}`);
    }

    // Google Tag Manager: the gtm.js data-layer kickoff, then the loader.
    if (tags.gtm) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      appendScript(`https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(tags.gtm)}`);
    }

    // Microsoft Clarity: the queue shim, then the tag loader.
    if (tags.clarity) {
      window.clarity =
        window.clarity ||
        function clarity(...args: unknown[]) {
          (window.clarity!.q = window.clarity!.q || []).push(args);
        };
      appendScript(`https://www.clarity.ms/tag/${encodeURIComponent(tags.clarity)}`);
    }

    // Cloudflare Web Analytics: the beacon with its token attribute.
    if (tags.cloudflare) {
      appendScript("https://static.cloudflareinsights.com/beacon.min.js", {
        "data-cf-beacon": JSON.stringify({ token: tags.cloudflare }),
      });
    }

    // Plausible: src and data-domain come from the config (self-hosted proxy
    // or plausible.io), never written here. An unparsable or non-https src is
    // skipped, the rest of the tags still load.
    if (tags.plausible?.src) {
      try {
        if (new URL(tags.plausible.src).protocol === "https:") {
          appendScript(
            tags.plausible.src,
            tags.plausible.domain ? { "data-domain": tags.plausible.domain } : {},
            "defer",
          );
        }
      } catch {
        // Skip an unparsable src.
      }
    }
  }, [analyticsTags]);

  return null;
}

"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { SiteConfig } from "../../lib/site-config";
import { uiStringsFor } from "../../lib/ui-strings";

// The shared header and footer.
//
// SiteHeader is a client component so the nav's aria-current comes from
// usePathname() itself: no page has to pass the current path for the header
// to mark the open page. Its props therefore also accept an optional
// currentPath (and routePath) as overrides for the platform renderers
// (FrozenCopy, NativeToolHome) that compile against this signature, and it
// paints config.brandLogo as <img className="brand-logo"> whenever the
// contract sets one, falling back to the drawn brand mark when it does not.
// The config arrives as a prop: this file value-imports nothing from
// lib/site-config (only its SiteConfig type), so the browser never
// downloads the contract JSON. SiteFooter renders config.footerGroups, a
// supplemental group for any published page the nav and footer groups do
// not already reach, and the site's disclaimer smallprint.

// The header nav is exactly these five high-intent entries (P1 change,
// 2026-12): 红旗自查、面诊清单、胃镜准备、肠镜准备、胃肠常识. /contact/ and
// /gengxin/ stay footer-only through config.footerGroups, and "/" stays
// reachable through the brand link. Declared here instead of read from
// config.nav so the visitor-facing header set cannot drift, and so the
// client bundle keeps carrying no contract JSON.
const HEADER_NAV: ReadonlyArray<{ label: string; href: string }> = [
  { label: "红旗自查", href: "/hongqi-zhengzhuang/" },
  { label: "面诊清单", href: "/mianzhen-qingdan/" },
  { label: "胃镜准备", href: "/weijing-zhunbei/" },
  { label: "肠镜准备", href: "/changjing-zhunbei/" },
  { label: "胃肠常识", href: "/changshi/" },
];

// Component-local chrome for that nav: on desktop the five links render
// inline and the toggle is hidden; at ≤900px the list collapses behind the
// 菜单 button, so a 375px phone shows one header row and the first screen is
// never squeezed by a wrapped link row. The block renders in the body, after
// the recipe stylesheet, so these rules win cascade ties by document order.
const NAV_CHROME_CSS = `
.menu-toggle{display:none}
@media (max-width:900px){
.head-in{justify-content:space-between}
.menu-toggle{display:inline-flex;align-items:center;justify-content:center;min-height:44px;min-width:44px;padding:0 16px;border:1px solid var(--field,#7d8f90);border-radius:var(--radius-ctl,8px);background:var(--surface,#ffffff);color:var(--text,#14262b);font:700 var(--step-1,15px)/1 var(--font,system-ui,sans-serif);cursor:pointer}
.site-nav{display:none;width:100%}
.site-nav.open{display:block}
.site-nav.open ul{flex-direction:column;align-items:stretch;gap:2px;margin-top:4px}
.site-nav.open a{display:block;padding:12px 2px;font-size:var(--step-2,17px)}
}
`;

/** Kept in step with normalizeRoutePath in lib/site-config.ts. Duplicated
 *  here because importing it would pull lib/site-config.json into the
 *  client bundle. */
function normalizeRoutePath(path: string): string {
  const trimmed = (path || "/").trim();
  const withLeading = trimmed.startsWith("/") ? trimmed : `/${trimmed}`;
  const withoutTrailing = withLeading.replace(/\/+$/, "");
  return withoutTrailing || "/";
}

function BrandMark() {
  return (
    <svg viewBox="0 0 30 30" aria-hidden="true" focusable="false">
      <path
        d="M6 2.5h14.5L27 9v14.5a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4v-17a4 4 0 0 1 4-4z"
        fill="#0e3b45"
      />
      <path d="M20.5 2.5 27 9h-6.5z" fill="#c22b2b" />
      <rect x="7.5" y="15" width="12" height="2.4" rx="1.2" fill="#ffffff" />
      <rect x="7.5" y="19.2" width="8.6" height="2.4" rx="1.2" fill="#ffffff" opacity="0.85" />
      <rect x="7.5" y="23.4" width="5.2" height="2.4" rx="1.2" fill="#ffffff" opacity="0.7" />
    </svg>
  );
}

export function SiteHeader({
  config,
  routePath,
  currentPath,
}: {
  config: SiteConfig;
  routePath?: string;
  currentPath?: string;
}) {
  const t = uiStringsFor(config.language);
  const pathname = usePathname();
  const [navOpen, setNavOpen] = useState(false);
  const current = normalizeRoutePath(pathname ?? currentPath ?? routePath ?? "/");
  return (
    <>
      <a className="skip-link" href="#main">
        {t.skipToContent}
      </a>
      <header className="site-head">
        <style>{NAV_CHROME_CSS}</style>
        <div className="container head-in">
          <Link className="brand" href="/" aria-label={config.brandName}>
            {/* The contract logo stays decorative: the link's aria-label and
                the brand name span already name the site. */}
            {config.brandLogo ? (
              <img className="brand-logo" src={config.brandLogo} alt="" width={30} height={30} />
            ) : (
              <BrandMark />
            )}
            <span>{config.brandName}</span>
          </Link>
          <button
            type="button"
            className="menu-toggle"
            aria-expanded={navOpen ? "true" : "false"}
            aria-controls="site-nav-list"
            onClick={() => setNavOpen((v) => !v)}
          >
            菜单
          </button>
          <nav className={navOpen ? "site-nav open" : "site-nav"} aria-label={t.navAriaLabel}>
            <ul id="site-nav-list">
              {HEADER_NAV.map((item) => {
                const active = normalizeRoutePath(item.href) === current;
                return (
                  <li key={item.href}>
                    <Link href={item.href} aria-current={active ? "page" : undefined}>
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>
        </div>
      </header>
    </>
  );
}

export function SiteFooter({ config, routePath }: { config: SiteConfig; routePath: string }) {
  const t = uiStringsFor(config.language);
  const current = normalizeRoutePath(routePath);
  const linked = new Set<string>();
  for (const item of HEADER_NAV) linked.add(normalizeRoutePath(item.href));
  for (const item of config.nav ?? []) linked.add(normalizeRoutePath(item.href));
  for (const group of config.footerGroups ?? []) {
    for (const link of group.links) linked.add(normalizeRoutePath(link.href));
  }
  const missing = (config.routes ?? []).filter(
    (route) => route.index !== false && !linked.has(normalizeRoutePath(route.path)),
  );
  const year = new Date().getFullYear();
  return (
    <footer className="site-foot">
      <div className="container">
        <div className="foot-grid">
          {(config.footerGroups ?? []).map((group) => (
            <div key={group.title}>
              <h3>{group.title}</h3>
              <ul>
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link href={link.href} aria-current={normalizeRoutePath(link.href) === current ? "page" : undefined}>
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          {missing.length > 0 && (
            <div>
              <h3>{t.footSupplementTitle}</h3>
              <ul>
                {missing.map((route) => (
                  <li key={route.path}>
                    <Link href={route.path} aria-current={normalizeRoutePath(route.path) === current ? "page" : undefined}>
                      {route.navLabel}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        {config.contactEmail && (
          <p className="foot-note">
            站长联系邮箱：<a href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a>
          </p>
        )}
        <p className="foot-note">{t.disclaimerLong}</p>
        {config.footerNote && <p className="foot-note">{config.footerNote}</p>}
        <p className="foot-small">
          {formatMessageSafe(t.footCopyright, { year })} · {t.footSignature}
        </p>
      </div>
    </footer>
  );
}

function formatMessageSafe(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) =>
    name in values ? String(values[name]) : slot,
  );
}

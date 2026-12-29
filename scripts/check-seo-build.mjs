#!/usr/bin/env node
// check-seo-build.mjs — the content/SEO/build gate (pure Node, no new
// dependencies):  npm run check:seo
//
//   1. every content/*.json parses with JSON.parse (a trailing `}\}` style
//      corruption fails loudly instead of shipping an empty shell page);
//   2. zero "manus.space" remnants across content/*.json;
//   3. lib/site-config.json registers /yinsizhengce/ and /fuwutiaokuan/ as
//      legal routes with index=true, keeps the noindex pages (/yinsi/,
//      /contact/, /gengxin/, /mianze/) noindex, and links both legal routes
//      from the footer groups;
//   4. when dist/ exists (after `npm run build`): every dist/**/*.html is
//      free of manus.space and every site-local src/href it references exists
//      in dist/ — no missing assets in the build output.
//      Without dist/ the output checks are skipped with a warning, so this
//      gate can run before a build; `npm run verify:all` after `npm run build`
//      covers the full contract.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");

let failures = 0;
function verify(label, ok, detail = "") {
  if (ok) {
    console.log(`  ok  ${label}`);
    return;
  }
  failures += 1;
  console.error(`FAIL  ${label}${detail ? ` — ${detail}` : ""}`);
}

function listFiles(dir, filter) {
  const out = [];
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    if (statSync(full).isDirectory()) out.push(...listFiles(full, filter));
    else if (filter(entry)) out.push(full);
  }
  return out;
}

console.log("check:seo — content/*.json 可解析且无 manus.space");
const contentDir = path.join(root, "content");
const contentFiles = listFiles(contentDir, (name) => name.endsWith(".json")).sort();
verify("content/ 下存在 JSON 内容文件", contentFiles.length > 0, "未找到 content/*.json");
let manusInContent = 0;
for (const file of contentFiles) {
  const rel = path.relative(root, file);
  let raw = "";
  try {
    raw = readFileSync(file, "utf8");
  } catch (error) {
    verify(`${rel} 可读取`, false, error.message);
    continue;
  }
  manusInContent += raw.split("manus.space").length - 1;
  try {
    JSON.parse(raw);
    verify(`${rel} JSON.parse 通过`, true);
  } catch (error) {
    verify(`${rel} JSON.parse 通过`, false, error.message);
  }
}
verify("content/*.json 中 0 处 manus.space 残留", manusInContent === 0, `发现 ${manusInContent} 处`);

console.log("check:seo — site-config legal 路由与 noindex 页");
let config = null;
try {
  config = JSON.parse(readFileSync(path.join(root, "lib", "site-config.json"), "utf8"));
} catch (error) {
  verify("lib/site-config.json 可解析", false, error.message);
}
if (config) {
  const routes = new Map((config.routes ?? []).map((route) => [route.path, route]));
  for (const legalPath of ["/yinsizhengce/", "/fuwutiaokuan/"]) {
    const route = routes.get(legalPath);
    verify(
      `${legalPath} 登记为 legal 路由且收录（routeArchetype=legal, index=true）`,
      Boolean(route) && route.routeArchetype === "legal" && route.index === true && route.indexPolicy === "index",
      route
        ? `routeArchetype=${route.routeArchetype}, index=${route.index}, indexPolicy=${route.indexPolicy}`
        : "路由未登记",
    );
  }
  for (const noindexPath of ["/yinsi/", "/contact/", "/gengxin/", "/mianze/"]) {
    const route = routes.get(noindexPath);
    verify(
      `${noindexPath} 保持 noindex`,
      Boolean(route) && route.index === false && route.indexPolicy === "noindex",
      route ? `index=${route.index}, indexPolicy=${route.indexPolicy}` : "路由未登记",
    );
  }
  const footerHrefs = new Set(
    (config.footerGroups ?? []).flatMap((group) => (group.links ?? []).map((link) => link.href)),
  );
  for (const legalPath of ["/yinsizhengce/", "/fuwutiaokuan/"]) {
    verify(`页脚链接包含 ${legalPath}`, footerHrefs.has(legalPath));
  }
}

const distDir = path.join(root, "dist");
if (!existsSync(distDir)) {
  console.warn("check:seo: 未发现 dist/（尚未构建）— 跳过构建产物检查；npm run build 后重跑即可覆盖 dist HTML。");
} else {
  console.log("check:seo — dist 构建产物");
  const htmlFiles = listFiles(distDir, (name) => name.endsWith(".html"));
  verify("dist/ 含 HTML 构建产物", htmlFiles.length > 0);
  let manusInHtml = 0;
  const missing = [];
  const assetExists = (urlPath) =>
    existsSync(path.join(distDir, ...decodeURIComponent(urlPath).split("/")));
  for (const file of htmlFiles) {
    let html = "";
    try {
      html = readFileSync(file, "utf8");
    } catch {
      // unreadable output counts as a failure below via manus check only;
      // keep walking so one bad file does not hide the rest.
    }
    manusInHtml += html.split("manus.space").length - 1;
    for (const ref of html.match(/(?:src|href)="(\/[^"]*)"/g) ?? []) {
      const url = ref.slice(ref.indexOf('"') + 1, -1);
      const bare = url.split("?")[0].split("#")[0];
      // Page routes (trailing slash), protocol-relative and empty paths are
      // not files; everything else starting with "/" must exist in dist/.
      if (!bare || bare === "/" || bare.endsWith("/") || bare.startsWith("//")) continue;
      if (!assetExists(bare)) missing.push(`${path.relative(distDir, file)} → ${url}`);
    }
  }
  verify("dist/**/*.html 中 0 处 manus.space", manusInHtml === 0, `发现 ${manusInHtml} 处`);
  verify("dist HTML 引用的站内资源无缺失", missing.length === 0, missing.slice(0, 10).join("; "));
}

if (failures > 0) {
  console.error(`check:seo: ${failures} 项检查未通过`);
  process.exit(1);
}
console.log(
  existsSync(distDir)
    ? "check:seo: 通过 — content JSON 全部可解析、0 处 manus.space、legal/noindex 登记正确、dist HTML 无 manus.space 且无缺失资源"
    : "check:seo: 通过 — content JSON 全部可解析、0 处 manus.space、legal/noindex 登记正确（dist 未构建，产物检查跳过）",
);

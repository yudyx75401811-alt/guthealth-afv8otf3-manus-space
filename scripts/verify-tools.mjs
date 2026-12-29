#!/usr/bin/env node
// verify-tools.mjs — the tools' math gate (pure Node, no new dependencies):
//   npm run verify:math
//
// Asserts the shared pure logic in lib/health-tools.ts:
//   1. hongqiConclusion's three-tier contract: any of 呕血/黑便/持续剧烈腹痛
//      (outu/heibian/futong), or any two of the remaining three flags, is
//      立即急诊 (level 3); a single remaining flag is 尽快就诊消化科 (level 2);
//      nothing flagged is 可安排常规门诊 (level 1).
//   2. parseExamDate accepts "YYYY-MM-DD" and "YYYY/M/D" (1–2 digit
//      month/day) and normalizes to "YYYY-MM-DD", while still rejecting
//      非法文本 ("下周三"), mixed separators and impossible dates — the tool
//      keeps its original invalid-date error copy.
//   3. CheckPrep's SSR default exam date is a real, future date, and the
//      component re-defaults to 今天 + 14 天 after hydration.
//   4. The hongqi-scan / check-prep cases recorded in lib/site-config.json's
//      toolSpecs.acceptance stay satisfied by the same math (UI copy like
//      「不必等待症状自行缓解」 lives in the component and is out of scope here).
//
// lib/health-tools.ts is TypeScript. Nodes with type stripping (22.18+ /
// 23.6+, engines require ≥22.13) import it directly; on a node where the
// loader refuses the extension, this script re-execs itself once with
// --experimental-strip-types.
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import process from "node:process";
import { fileURLToPath, pathToFileURL } from "node:url";

const thisFile = fileURLToPath(import.meta.url);
const root = path.join(path.dirname(thisFile), "..");

let failures = 0;
function verify(label, ok, detail = "") {
  if (ok) {
    console.log(`  ok  ${label}`);
    return;
  }
  failures += 1;
  console.error(`FAIL  ${label}${detail ? ` — ${detail}` : ""}`);
}

let tools;
try {
  tools = await import(pathToFileURL(path.join(root, "lib", "health-tools.ts")).href);
} catch (error) {
  if (error?.code === "ERR_UNKNOWN_FILE_EXTENSION" && !process.execArgv.includes("--experimental-strip-types")) {
    const rerun = spawnSync(process.execPath, ["--experimental-strip-types", thisFile], {
      stdio: "inherit",
      cwd: root,
    });
    if (rerun.error) console.error(`verify:math: 无法以 --experimental-strip-types 重新执行 — ${rerun.error.message}`);
    process.exit(rerun.status ?? 1);
  }
  console.error(`verify:math: 无法加载 lib/health-tools.ts — ${error?.message ?? error}`);
  process.exit(1);
}
const { hongqiConclusion, parseExamDate, formatIsoDate, addDays, daysUntil } = tools;

console.log("verify:math — hongqiConclusion 三档结论");
const ALL_IDS = ["outu", "heibian", "futong", "tunyan", "xiaoshou", "tuoshui"];
const flags = (...on) => Object.fromEntries(ALL_IDS.map((id) => [id, on.includes(id) ? "有" : "没有"]));

verify("六项全「没有」→ level 1 可安排常规门诊", hongqiConclusion(flags()).level === 1);
verify("仅吞咽困难一项 → level 2 尽快就诊消化科", hongqiConclusion(flags("tunyan")).level === 2);
verify("仅消瘦一项 → level 2", hongqiConclusion(flags("xiaoshou")).level === 2);
verify("仅反复呕吐伴脱水一项 → level 2", hongqiConclusion(flags("tuoshui")).level === 2);
for (const id of ["outu", "heibian", "futong"]) {
  verify(`危急项 ${id} 单独命中 → level 3 立即急诊`, hongqiConclusion(flags(id)).level === 3);
}
verify("两项非危急（吞咽+消瘦）→ level 3", hongqiConclusion(flags("tunyan", "xiaoshou")).level === 3);
verify("危急与非危急组合（黑便+吞咽）→ level 3", hongqiConclusion(flags("heibian", "tunyan")).level === 3);
const flagged = hongqiConclusion(flags("futong", "tuoshui"));
verify(
  "返回值列出命中条目",
  flagged.level === 3 && flagged.flags.length === 2 && flagged.flags.includes("futong") && flagged.flags.includes("tuoshui"),
);

console.log("verify:math — parseExamDate");
const goodDates = [
  ["2027-01-12", "2027-01-12"],
  ["2027/1/12", "2027-01-12"],
  ["2027-1-5", "2027-01-05"],
  ["2026/12/31", "2026-12-31"],
  [" 2027-01-12 ", "2027-01-12"],
];
for (const [raw, iso] of goodDates) {
  const parsed = parseExamDate(raw);
  verify(
    `接受 "${raw}" → 归一化为 ${iso}`,
    parsed.ok && parsed.iso === iso,
    parsed.ok ? `实际得到 ${parsed.iso}` : "被判非法",
  );
}
const midnight = parseExamDate("2027-01-12");
verify(
  "解析结果为本地当日零点",
  midnight.ok && midnight.date.getFullYear() === 2027 && midnight.date.getMonth() === 0 && midnight.date.getDate() === 12,
);
const badDates = ["下周三", "2026-01/20", "2026/01-20", "2027-02-30", "2027-13-01", "", "abc", "20270112", "2027-1", "1月12日"];
for (const raw of badDates) {
  verify(`拒绝非法文本 "${raw}"`, parseExamDate(raw).ok === false);
}

console.log("verify:math — CheckPrep 默认日期");
const checkPrepSource = readFileSync(path.join(root, "components", "native", "CheckPrep.tsx"), "utf8");
const defaultMatch = /useState\("(\d{4}-\d{2}-\d{2})"\)/.exec(checkPrepSource);
verify("CheckPrep 存在固定的 SSR 默认检查日期", Boolean(defaultMatch));
if (defaultMatch) {
  const parsedDefault = parseExamDate(defaultMatch[1]);
  verify(
    `SSR 默认日期 ${defaultMatch[1]} 合法且在未来`,
    parsedDefault.ok && daysUntil(parsedDefault.date) > 0,
    parsedDefault.ok ? `距今天 ${daysUntil(parsedDefault.date)} 天` : "日期非法",
  );
}
verify("水合完成后客户端把日期改为今天 + 14 天", checkPrepSource.includes("formatIsoDate(addDays(new Date(), 14))"));
const in14 = parseExamDate(formatIsoDate(addDays(new Date(), 14)));
verify("今天 + 14 天生成合法且确为 14 天后的日期", in14.ok && daysUntil(in14.date) === 14);

console.log("verify:math — site-config toolSpecs.acceptance");
let config = null;
try {
  config = JSON.parse(readFileSync(path.join(root, "lib", "site-config.json"), "utf8"));
} catch (error) {
  verify("lib/site-config.json 可解析", false, error.message);
}
if (config) {
  const LEVEL_TEXT = { 1: "可安排常规门诊", 2: "尽快就诊消化科", 3: "立即急诊" };
  const levelTexts = Object.values(LEVEL_TEXT);
  const hongqiSpec = (config.toolSpecs ?? []).find((spec) => spec.id === "hongqi-scan");
  if (!hongqiSpec) {
    verify("toolSpecs 含 hongqi-scan", false);
  } else {
    for (const acc of hongqiSpec.acceptance ?? []) {
      const label = LEVEL_TEXT[hongqiConclusion(acc.given ?? {}).level];
      for (const exp of acc.expect ?? []) {
        if (!levelTexts.includes(exp.value)) continue; // UI 文案（如「不必等待症状自行缓解」）不在纯数学范围
        if (exp.kind === "contains") {
          verify(`hongqi-scan/${acc.id}: 结论含「${exp.value}」`, label.includes(exp.value), `实际「${label}」`);
        }
        if (exp.kind === "not-contains") {
          verify(`hongqi-scan/${acc.id}: 结论不含「${exp.value}」`, !label.includes(exp.value), `实际「${label}」`);
        }
      }
    }
  }
  const prepSpec = (config.toolSpecs ?? []).find((spec) => spec.id === "check-prep");
  if (!prepSpec) {
    verify("toolSpecs 含 check-prep", false);
  } else {
    for (const acc of prepSpec.acceptance ?? []) {
      const raw = (acc.given ?? {})["exam-date"];
      if (!raw) continue;
      if (acc.expectedState === "error") {
        verify(`check-prep/${acc.id}: 非法日期「${raw}」仍报错`, parseExamDate(raw).ok === false);
      } else {
        verify(`check-prep/${acc.id}: 日期「${raw}」可解析`, parseExamDate(raw).ok === true);
      }
    }
  }
}

if (failures > 0) {
  console.error(`verify:math: ${failures} 个断言未通过`);
  process.exit(1);
}
console.log("verify:math: 全部断言通过");

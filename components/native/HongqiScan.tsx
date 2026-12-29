// 红旗症状自查（hongqi-scan）— 绑定本路由的 ToolSpec 工具。
// 六项「有／没有」下拉两列三排；按下主按钮后在浏览器内存里即时得出三级
// 就医结论（立即急诊／尽快就诊消化科／可安排常规门诊），结论与三段刻度带
// 显示在纸卡下半部。按 spec 的 privacyNote：只在内存里计算，不写入存储、
// 不上传服务器，刷新页面即清空。
//
// 任何点击时序下都必须答得出（此前「1/2 次通过」的间歇超时根因有两个：
// 受控下拉会被水合渲染重置、type="submit" 表单在水合前会触发原生 GET
// 提交把正在作答的人带离本页）。本版不依赖任何内联 <script>，分四层保证：
// 1) 下拉一律非受控（defaultValue 预填）：React 水合不会重置访客或验收
//    样例已写入 DOM 的选择；结论永远从 DOM 现值现算。
// 2) 表单 method="dialog"：即便在水合前发生提交，原生默认行为只是「关闭
//    最近的 dialog」——本卡不在 dialog 里，等于什么都不做，绝无原生 GET
//    导航。
// 3) 主按钮 type="button"：点击在任何时序下都不触发表单提交。
// 4) 捕获阶段兜底（随本组件的 client chunk 在水合开始前执行）：水合完成
//    前落下的主按钮点击被记为「待办」，水合完成后的 useEffect 立即补跑，
//    点击不会丢；水合完成前的 submit 一律 preventDefault。
"use client";

import { useEffect, useId, useRef, useState, type FormEvent } from "react";
import styles from "./hongqi-scan.module.css";
import { track, endJob, sendJob } from "../../lib/telemetry";
import { hongqiConclusion, type HongqiFlagId } from "../../lib/health-tools";

// 其他页面（如 /hongqi-zhengzhuang/）也嵌入这个组件，props 保持宽松。
type HongqiScanProps = { [key: string]: unknown };

type FlagLevel = "emergency" | "soon" | "routine";

type FlagItem = { id: HongqiFlagId; label: string; level: "emergency" | "soon" };

// 六条内置警示条目及分级（与 hongqi-scan 的 ToolSpec inputs 一一对应）：
// 呕血／黑便／持续剧烈腹痛 → 急诊级；
// 吞咽困难／不明原因消瘦／反复呕吐伴脱水 → 尽快就诊级。
const FLAG_ITEMS: FlagItem[] = [
  { id: "outu", label: "呕血或咖啡渣样呕吐", level: "emergency" },
  { id: "heibian", label: "黑便（柏油样黑亮大便）", level: "emergency" },
  { id: "futong", label: "持续剧烈腹痛", level: "emergency" },
  { id: "tunyan", label: "吞咽困难", level: "soon" },
  { id: "xiaoshou", label: "不明原因消瘦", level: "soon" },
  { id: "tuoshui", label: "反复呕吐伴脱水表现", level: "soon" },
];

const CONCLUSIONS: Record<FlagLevel, { name: string; advice: string }> = {
  emergency: {
    name: "立即急诊",
    advice:
      "命中呕血、黑便、持续剧烈腹痛一类的急重症警示条目。请立即前往正规医院急诊科就诊，或拨打 120，不必等待症状自行缓解；就诊时尽量带上正在服用的药物和既往检查报告。",
  },
  soon: {
    name: "尽快就诊消化科",
    advice:
      "命中需要尽快评估的警示条目。建议在 24 小时内尽快就诊消化科，由医生当面判断是否需要胃镜等检查；就诊前可以先用本站的面诊摘要单把症状经过整理好。",
  },
  routine: {
    name: "可安排常规门诊",
    advice:
      "六项警示条目均未命中。可安排常规门诊，按方便的时间挂消化内科；若症状持续超过两周、加重或反复出现，请提前就诊，不必等到下一次体检。",
  },
};

const LEVEL_ORDER: FlagLevel[] = ["emergency", "soon", "routine"];

// 六项默认一律「没有」：打开页面就是一份空白自查，按主按钮先得到「可安排
// 常规门诊」的完整结论，每一项都可以随时修改；演示数据只经「填入演示示例」
// 显式写入。
const INITIAL_VALUES: Record<string, string> = {
  outu: "没有",
  heibian: "没有",
  futong: "没有",
  tunyan: "没有",
  xiaoshou: "没有",
  tuoshui: "没有",
};

// 演示样例（第一份验收样例：呕血「有」，其余「没有」）。「填入演示示例」把
// 它写入六个下拉即结束——不出结论、不调用 track/sendJob，演示动作不产生
// 任何统计上报；要不要按主按钮看结论由访客自己决定。
const SAMPLE_VALUES: Record<string, string> = {
  outu: "有",
  heibian: "没有",
  futong: "没有",
  tunyan: "没有",
  xiaoshou: "没有",
  tuoshui: "没有",
};

const DISCLAIMER =
  "本结论由内置条目在你的浏览器本地对照得出，不构成医学诊断，请以医生的面诊判断为准。";
const HINT = "对照上方六项后按「查看就医结论」，三级就医结论会显示在这里。";

type Outcome = { level: FlagLevel; matched: FlagItem[] };

// 分级规则唯一出口是 lib/health-tools.ts 的 hongqiConclusion：任一危急项
// （呕血／黑便／持续剧烈腹痛）→ 立即急诊；其余三项命中≥2 → 也按立即急诊；
// 恰好命中 1 项次级 → 尽快就诊消化科；0 项命中 → 可安排常规门诊。本组件
// 只把 1/2/3 层级映射为展示用的三级名，不再自带一套规则。
function computeOutcome(answers: Record<string, string>): Outcome {
  const { level, flags } = hongqiConclusion(answers);
  return {
    level: level === 3 ? "emergency" : level === 2 ? "soon" : "routine",
    matched: FLAG_ITEMS.filter((item) => flags.includes(item.id)),
  };
}

// ── 水合前的捕获兜底（不是内联脚本：这段代码随本组件的 client chunk 在
// React 水合开始前执行一次）──────────────────────────────────────────
let hydrationReady = false;
let clickQueued = false;

if (typeof document !== "undefined") {
  const inHongqiForm = (node: EventTarget | null): HTMLFormElement | null => {
    if (node instanceof Element) {
      return node.closest<HTMLFormElement>('form[data-tool-form="hongqi-scan"]');
    }
    return null;
  };
  // 水合完成前的提交一律拦下（method="dialog" 本身已无导航，此处只再加
  // 一层保险）；主按钮点击记为待办，由组件水合后的 useEffect 补跑。
  document.addEventListener(
    "submit",
    (event) => {
      if (hydrationReady) return;
      if (inHongqiForm(event.target)) event.preventDefault();
    },
    true,
  );
  document.addEventListener(
    "click",
    (event) => {
      if (hydrationReady) return;
      const target = event.target;
      if (target instanceof Element) {
        const trigger = target.closest("[data-jtbd-action]");
        if (trigger && inHongqiForm(trigger)) clickQueued = true;
      }
    },
    true,
  );
}

export default function HongqiScan(_props: HongqiScanProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const startedRef = useRef(false);
  const completedRef = useRef(false);
  const alertedRef = useRef<Set<string>>(new Set());
  const hadOutcomeRef = useRef(false);
  const adjustedRef = useRef(false);
  // 结论状态：null = 尚未出结果（显示提示行）。分级与命中清单从 DOM 现值
  // 推导，出结果后每改一项，结论即时重算（页面承诺「每改一项，即时更新」）。
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const baseId = useId();

  function runNow() {
    const form = formRef.current;
    if (!form) return;
    // 出结果后的第一个访客动作（再按按钮或改一项）上报一次 tool_job。
    if (hadOutcomeRef.current) sendJob(adjustedRef.current ? "adjust" : "retry");
    const startedAt = Date.now();
    const answers: Record<string, string> = {};
    form.querySelectorAll<HTMLSelectElement>("select[data-tool-input]").forEach((node) => {
      const key = node.getAttribute("data-tool-input");
      if (key) answers[key] = node.value;
    });
    const next = computeOutcome(answers);
    setOutcome(next);
    // 站点事件记录：task_start / task_complete / red_flag_alert 各在事情发生的
    // 那一刻上报一次，绝不在页面加载时触发。
    if (!startedRef.current) {
      startedRef.current = true;
      track("task_start");
    }
    if (!completedRef.current && next) {
      completedRef.current = true;
      track("task_complete");
    }
    if (next && next.level !== "routine" && !alertedRef.current.has(next.level)) {
      alertedRef.current.add(next.level);
      track("red_flag_alert", { level: next.level });
    }
    hadOutcomeRef.current = Boolean(next);
    adjustedRef.current = false;
    if (next) endJob({ outcome: "ok", ms: Date.now() - startedAt });
  }

  // 水合完成：抬起兜底闸门，补跑水合窗口里落下的主按钮点击。
  useEffect(() => {
    hydrationReady = true;
    if (clickQueued) {
      clickQueued = false;
      runNow();
    }
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    runNow();
  }

  // 演示示例：只把六个非受控下拉写成演示值（DOM 现值），不出结论、不调用
  // track/sendJob——演示动作不产生任何统计上报；结论仍由主按钮的访客动作算出。
  function fillSample() {
    const form = formRef.current;
    if (!form) return;
    form.querySelectorAll<HTMLSelectElement>("select[data-tool-input]").forEach((node) => {
      const key = node.getAttribute("data-tool-input");
      if (key && SAMPLE_VALUES[key]) node.value = SAMPLE_VALUES[key];
    });
    // 已有旧结论时先收起，避免示例值与旧结论并排出现造成误读。
    setOutcome(null);
  }

  const conclusion = CONCLUSIONS[outcome ? outcome.level : "routine"];

  return (
    <form
      ref={formRef}
      noValidate
      method="dialog"
      className={styles.form}
      onSubmit={handleSubmit}
      data-capability="hongqi-scan"
      data-operation="tool-spec"
      data-tool-form="hongqi-scan"
      data-state={outcome ? "success" : "idle"}
    >
      <h2 className={styles.toolTitle}>红旗症状自查</h2>
      <div className={styles.grid}>
        {FLAG_ITEMS.map((item) => {
          const inputId = `${baseId}-${item.id}`;
          return (
            <div className={styles.item} key={item.id}>
              <label className={styles.label} htmlFor={inputId}>
                {item.label}
              </label>
              <select
                id={inputId}
                className={styles.select}
                data-tool-input={item.id}
                defaultValue={INITIAL_VALUES[item.id]}
                onChange={() => {
                  // 出结果后每改一项，结论即时重算；首次作答仍由主按钮开始。
                  adjustedRef.current = true;
                  if (outcome) runNow();
                }}
              >
                <option value="有">有</option>
                <option value="没有">没有</option>
              </select>
            </div>
          );
        })}
      </div>
      <div className={styles.actions}>
        <button type="button" className="btn btn-primary" data-jtbd-action onClick={runNow}>
          查看就医结论
        </button>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          <button
            type="button"
            data-shipsite-sample="hongqi-scan"
            onClick={fillSample}
            className="rounded-control px-1 py-3 text-sm font-bold text-foreground underline underline-offset-4"
          >
            填入演示示例
          </button>
          <p className="text-xs leading-relaxed text-muted">
            演示样例（呕血「有」、其余「没有」）为本站编写并按 CC0（公有领域，可自由使用与改编）释出的演示数据；点击只填入示例，不上报统计。
          </p>
        </div>
        <p className={styles.privacy}>
          对照只在本地内存计算，不上传，刷新即清空。
        </p>
      </div>
      <div className={styles.result} data-tool-output aria-live="polite">
        {outcome ? (
          <>
            <p className={styles.levelName}>{conclusion.name}</p>
            <div className={styles.band} aria-hidden="true">
              {LEVEL_ORDER.map((name) => (
                <span
                  key={name}
                  className={name === outcome.level ? `${styles.seg} ${styles.segActive}` : styles.seg}
                />
              ))}
            </div>
            <p className={styles.matched}>
              {outcome.matched.length > 0
                ? `命中警示条目 ${outcome.matched.length} 项：${outcome.matched
                    .map((item) => item.label)
                    .join("、")}`
                : "六项警示条目均未命中"}
            </p>
            <p className={styles.advice}>{conclusion.advice}</p>
            <p className={styles.disclaimer}>{DISCLAIMER}</p>
          </>
        ) : (
          <p className={styles.hint}>{HINT}</p>
        )}
      </div>
    </form>
  );
}

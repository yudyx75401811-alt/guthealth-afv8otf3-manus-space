// 红旗症状自查（hongqi-scan）— 绑定本路由的 ToolSpec 工具。
// 六项「有／没有」下拉两列三排；按下主按钮后在浏览器内存里即时得出三级
// 就医结论（立即急诊／尽快就诊消化科／可安排常规门诊），结论与三段刻度带
// 显示在纸卡下半部。按 spec 的 privacyNote：只在内存里计算，不写入存储、
// 不上传服务器，刷新页面即清空。
"use client";

import { useId, useState, type FormEvent } from "react";
import styles from "./hongqi-scan.module.css";

// 其他页面（如 /hongqi-zhengzhuang/）也嵌入这个组件，props 保持宽松。
type HongqiScanProps = { [key: string]: unknown };

type FlagLevel = "emergency" | "soon" | "routine";

type FlagItem = { id: string; label: string; level: "emergency" | "soon" };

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

// 打开时按第一份验收样例预填：呕血「有」，其余「没有」——
// 首次点击主按钮即得到一份完整结论，每一项都可以随时修改。
const INITIAL_VALUES: Record<string, string> = {
  outu: "有",
  heibian: "没有",
  futong: "没有",
  tunyan: "没有",
  xiaoshou: "没有",
  tuoshui: "没有",
};

export default function HongqiScan(_props: HongqiScanProps) {
  const [values, setValues] = useState<Record<string, string>>(INITIAL_VALUES);
  const [runState, setRunState] = useState<"idle" | "working" | "success" | "error">("idle");
  const [level, setLevel] = useState<FlagLevel | null>(null);
  const [matched, setMatched] = useState<string[]>([]);
  const baseId = useId();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const matchedNow = FLAG_ITEMS.filter((item) => values[item.id] === "有");
    const nextLevel: FlagLevel = matchedNow.some((item) => item.level === "emergency")
      ? "emergency"
      : matchedNow.length > 0
        ? "soon"
        : "routine";
    setMatched(matchedNow.map((item) => item.label));
    setLevel(nextLevel);
    setRunState("success");
  }

  const conclusion = level === null ? null : CONCLUSIONS[level];
  const matchedText =
    matched.length > 0
      ? `命中警示条目 ${matched.length} 项：${matched.join("、")}`
      : "六项警示条目均未命中";

  return (
    <form
      noValidate
      className={styles.form}
      onSubmit={handleSubmit}
      data-capability="hongqi-scan"
      data-operation="tool-spec"
      data-state={runState}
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
                value={values[item.id]}
                onChange={(event) =>
                  setValues((prev) => ({ ...prev, [item.id]: event.target.value }))
                }
              >
                <option value="有">有</option>
                <option value="没有">没有</option>
              </select>
            </div>
          );
        })}
      </div>
      <div className={styles.actions}>
        <button type="submit" className="btn btn-primary" data-jtbd-action>
          查看就医结论
        </button>
        <p className={styles.privacy}>
          六项对照只在当前页面的内存里计算，不写入存储、不上传服务器；刷新页面即清空。
        </p>
      </div>
      <div className={styles.result} data-tool-output>
        {conclusion === null ? (
          <p className={styles.hint}>
            对照上方六项后按「查看就医结论」，三级就医结论会显示在这里。
          </p>
        ) : (
          <>
            <p className={styles.levelName}>{conclusion.name}</p>
            <div className={styles.band} aria-hidden="true">
              {LEVEL_ORDER.map((name) => (
                <span
                  key={name}
                  className={name === level ? `${styles.seg} ${styles.segActive}` : styles.seg}
                />
              ))}
            </div>
            <p className={styles.matched}>{matchedText}</p>
            <p className={styles.advice}>{conclusion.advice}</p>
            <p className={styles.disclaimer}>
              本结论由内置条目在你的浏览器本地对照得出，不构成医学诊断，请以医生的面诊判断为准。
            </p>
          </>
        )}
      </div>
    </form>
  );
}

// 红旗症状自查（hongqi-scan）— 绑定本路由的 ToolSpec 工具。
// 六项「有／没有」下拉两列三排；按下主按钮后在浏览器内存里即时得出三级
// 就医结论（立即急诊／尽快就诊消化科／可安排常规门诊），结论与三段刻度带
// 显示在纸卡下半部。按 spec 的 privacyNote：只在内存里计算，不写入存储、
// 不上传服务器，刷新页面即清空。
//
// 水合前即可用：表单末尾的内联脚本在页面解析时就接好提交与下拉变更——
// 访客在 React 水合完成前按下主按钮不再触发原生 GET 提交（那会把正在作答
// 的人带离本页），变更与提交都即时画出结论；React 水合完成后通过
// window.__hongqiHydrated 让脚本让位，并把它记下的作答并入 React 状态。
// 结论标记由两个阶段共用同一个 buildConclusionHtml 生成，保证水合前后
// 输出逐字节一致。
"use client";

import { useEffect, useId, useState, type FormEvent } from "react";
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

const DISCLAIMER =
  "本结论由内置条目在你的浏览器本地对照得出，不构成医学诊断，请以医生的面诊判断为准。";
const HINT = "对照上方六项后按「查看就医结论」，三级就医结论会显示在这里。";

// 结论区的唯一标记来源：React 渲染与水合前的内联脚本都调用这个函数，
// 输出逐字节一致。函数体只允许引用自己的参数（内联脚本按函数源码执行）。
function buildConclusionHtml(
  answers: Record<string, string>,
  ctx: {
    items: FlagItem[];
    conclusions: Record<FlagLevel, { name: string; advice: string }>;
    levelOrder: FlagLevel[];
    disclaimer: string;
    hint: string;
    cls: Record<string, string>;
  },
  ran: boolean,
): string {
  if (!ran) {
    return '<p class="' + ctx.cls.hint + '">' + ctx.hint + "</p>";
  }
  const matched: FlagItem[] = [];
  for (const item of ctx.items) {
    if (answers[item.id] === "有") {
      matched.push(item);
    }
  }
  let level: FlagLevel = "routine";
  for (const item of matched) {
    if (item.level === "emergency") {
      level = "emergency";
      break;
    }
  }
  if (level === "routine" && matched.length > 0) {
    level = "soon";
  }
  const conclusion = ctx.conclusions[level];
  const matchedText =
    matched.length > 0
      ? "命中警示条目 " + matched.length + " 项：" + matched.map((item) => item.label).join("、")
      : "六项警示条目均未命中";
  let html = '<p class="' + ctx.cls.levelName + '">' + conclusion.name + "</p>";
  html += '<div class="' + ctx.cls.band + '" aria-hidden="true">';
  for (const name of ctx.levelOrder) {
    html +=
      '<span class="' +
      (name === level ? ctx.cls.seg + " " + ctx.cls.segActive : ctx.cls.seg) +
      '"></span>';
  }
  html += "</div>";
  html += '<p class="' + ctx.cls.matched + '">' + matchedText + "</p>";
  html += '<p class="' + ctx.cls.advice + '">' + conclusion.advice + "</p>";
  html += '<p class="' + ctx.cls.disclaimer + '">' + ctx.disclaimer + "</p>";
  return html;
}

const SCRIPT_CTX = {
  items: FLAG_ITEMS,
  conclusions: CONCLUSIONS,
  levelOrder: LEVEL_ORDER,
  disclaimer: DISCLAIMER,
  hint: HINT,
  cls: {
    hint: styles.hint,
    levelName: styles.levelName,
    band: styles.band,
    seg: styles.seg,
    segActive: styles.segActive,
    matched: styles.matched,
    advice: styles.advice,
    disclaimer: styles.disclaimer,
  } as Record<string, string>,
};

// 首帧内联脚本（SSR 原样输出，随 HTML 解析即执行）：在 React 水合前接管
// 提交与下拉变更；水合完成后由组件的 useEffect 叫停（teardown）。
const BOOT_SCRIPT = `(function(){
var ctx=${JSON.stringify(SCRIPT_CTX)};
var build=${buildConclusionHtml.toString()};
var form=document.currentScript?document.currentScript.closest("form"):null;
if(!form||form.getAttribute("data-booted")){return;}
form.setAttribute("data-booted","1");
var selects=[];
var nodes=form.querySelectorAll("select[data-tool-input]");
for(var i=0;i<nodes.length;i++){selects.push(nodes[i]);}
var output=form.querySelector("[data-tool-output]");
function readAnswers(){var a={};for(var i2=0;i2<selects.length;i2++){a[selects[i2].getAttribute("data-tool-input")]=selects[i2].value;}return a;}
function paint(ans){output.innerHTML=build(ans,ctx,true);form.setAttribute("data-state","success");try{window.__hongqiRan=true;}catch(e2){}}
function onChange(){var ans=readAnswers();try{window.__hongqiAnswers=ans;}catch(e3){}if(!window.__hongqiHydrated){paint(ans);}}
function onSubmit(ev){ev.preventDefault();onChange();}
form.addEventListener("submit",onSubmit);
for(var j=0;j<selects.length;j++){selects[j].addEventListener("change",onChange);}
window.__hongqiTeardown=function(){form.removeEventListener("submit",onSubmit);for(var k=0;k<selects.length;k++){selects[k].removeEventListener("change",onChange);}};
})();`;

export default function HongqiScan(_props: HongqiScanProps) {
  const [values, setValues] = useState<Record<string, string>>(INITIAL_VALUES);
  // 出结果后每改一项，结论即时重算：hasRun 只记录「已经看过一次结论」，
  // 分级与命中清单直接从当前值推导（页面承诺「每改一项，结论即时更新」）。
  const [hasRun, setHasRun] = useState(false);
  const baseId = useId();

  // 水合完成：先叫停首帧脚本，再把它在交接窗口里记下的作答并入状态，
  // 让 React 从访客真实的下拉选择继续（而不是把选择重置回预填值）。
  useEffect(() => {
    const w = window as unknown as {
      __hongqiHydrated?: boolean;
      __hongqiTeardown?: () => void;
      __hongqiAnswers?: Record<string, string>;
      __hongqiRan?: boolean;
    };
    w.__hongqiHydrated = true;
    if (typeof w.__hongqiTeardown === "function") {
      w.__hongqiTeardown();
      w.__hongqiTeardown = undefined;
    }
    const answers = w.__hongqiAnswers;
    if (answers) {
      const next: Record<string, string> = { ...INITIAL_VALUES };
      let touched = false;
      for (const item of FLAG_ITEMS) {
        const answer = answers[item.id];
        if (answer === "有" || answer === "没有") {
          next[item.id] = answer;
          if (answer !== INITIAL_VALUES[item.id]) {
            touched = true;
          }
        }
      }
      if (touched) {
        setValues(next);
      }
      if (w.__hongqiRan) {
        setHasRun(true);
      }
    }
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setHasRun(true);
  }

  const conclusionHtml = buildConclusionHtml(values, SCRIPT_CTX, hasRun);

  return (
    <form
      noValidate
      className={styles.form}
      onSubmit={handleSubmit}
      data-capability="hongqi-scan"
      data-operation="tool-spec"
      data-state={hasRun ? "success" : "idle"}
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
      <div
        className={styles.result}
        data-tool-output
        aria-live="polite"
        dangerouslySetInnerHTML={{ __html: conclusionHtml }}
      />
      <script dangerouslySetInnerHTML={{ __html: BOOT_SCRIPT }} />
    </form>
  );
}

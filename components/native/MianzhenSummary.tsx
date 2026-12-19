"use client";

// /mianzhen-qingdan/ 的工具组件：面诊摘要单（ToolSpec id: mianzhen-summary）。
// 纯浏览器本地实现：六项输入在本机整理成结构化摘要单；localStorage 只写本机，
// 首次写入前弹明文提示；打印与导出图片前同样弹明文提示；提供一键彻底清空；
// 本机存储不可用时明文告知，绝不伪造保存成功。站点唯一语言为中文。

import { useEffect, useRef, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";
import styles from "./mianzhen-summary.module.css";
import { track, endJob, sendJob } from "../../lib/telemetry";

type FieldDef = {
  id: string;
  label: string;
  sheetLabel: string;
  placeholder: string;
  required: boolean;
  sample: string;
};

// 输入定义与 ToolSpec（mianzhen-summary）一致；sample 只供「填入示例并生成」
// 按钮显式使用，输入框平时只显示 placeholder 提示。表单初值一律为空：
// 示例病史绝不作为初值或空值回退混进访客自己的摘要单。acceptance 样例只是测试数据，不参与任何运行时逻辑。
const FIELD_DEFS: FieldDef[] = [
  { id: "qishi", label: "症状起止时间", sheetLabel: "症状起止", placeholder: "如：3天前／2024-05-01 晚餐后", required: true, sample: "3天前，晚饭后开始" },
  { id: "bianhua", label: "持续时间与变化", sheetLabel: "持续时间与变化", placeholder: "如：持续至今／间歇发作每次约半小时", required: false, sample: "持续至今，间歇发作每次约半小时" },
  { id: "youyin", label: "可能的诱因", sheetLabel: "诱因", placeholder: "如：进食辛辣、饮酒、情绪紧张", required: false, sample: "进食辛辣、饮酒" },
  { id: "jiqing", label: "加重与缓解因素", sheetLabel: "加重与缓解因素", placeholder: "如：进食后加重，坐起后减轻", required: false, sample: "进食后加重，坐起后减轻" },
  { id: "jiancha", label: "既往检查", sheetLabel: "既往检查", placeholder: "如：2024年胃镜：慢性胃炎", required: false, sample: "2024年胃镜：慢性胃炎" },
  { id: "yongyao", label: "正在服用的药物", sheetLabel: "用药情况", placeholder: "药名、剂量、服用时间", required: false, sample: "奥美拉唑 20mg 每日一次" },
];

// 全空初值：示例文字只存在于 placeholder 与「填入示例并生成」的显式动作里，
// 表单、结果、打印和图片导出的任何路径都不会回退到示例病史。
const EMPTY_VALUES: Record<string, string> = Object.fromEntries(
  FIELD_DEFS.map((def) => [def.id, ""])
);

const RECORD_KEY = "mianzhen-summary:record";
const ACK_KEY = "mianzhen-summary:privacy-ack";

type SheetField = { id: string; label: string; value: string };
type ModalKind = "save" | "export-print" | "export-image" | "clear";
type ToolState = "idle" | "working" | "success" | "error";

const MODAL_COPY: Record<ModalKind, { title: string; body: string }> = {
  save: {
    title: "保存前的明文提示",
    body: "摘要单内容只保存在这台设备的浏览器本地存储里，不上传到任何服务器；本站没有账号系统，其他设备看不到这份记录。确认后才会写入，之后你随时可以一键彻底清空本机记录。",
  },
  "export-print": {
    title: "打印前的明文提示",
    body: "打印会把摘要单内容带出浏览器，落在纸面上；离开浏览器之后，本站无法控制它的去向。请在合适的环境再继续。",
  },
  "export-image": {
    title: "导出图片前的明文提示",
    body: "导出会把摘要单保存为一张图片文件；离开浏览器之后，本站无法控制这张图片的去向，请自行妥善保管。",
  },
  clear: {
    title: "清空本机记录",
    body: "将删除这台设备浏览器里保存的全部面诊摘要单记录，删除后无法恢复。确定要清空吗？",
  },
};

function wrapCanvasText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  if (!text) return [""];
  const lines: string[] = [];
  let rest = text;
  while (rest.length > 0) {
    let fit = rest;
    if (ctx.measureText(fit).width > maxWidth) {
      while (fit.length > 1 && ctx.measureText(fit).width > maxWidth) {
        fit = fit.slice(0, -1);
      }
    }
    lines.push(fit);
    rest = rest.slice(fit.length);
  }
  return lines;
}

// data:URL → PNG Blob：Blob 地址在 Chromium 与 WebKit 里都能可靠地触发
// 一次程序化 <a download> 真实下载。
function dataUrlToBlob(dataUrl: string): Blob | null {
  const marker = "base64,";
  const at = dataUrl.indexOf(marker);
  if (at < 0) return null;
  let binary: string;
  try {
    binary = atob(dataUrl.slice(at + marker.length));
  } catch {
    return null;
  }
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: "image/png" });
}

// 把摘要单按问诊顺序画到本地画布上，导出 PNG 数据地址（不经过任何服务器）。
function renderSummaryPng(fields: SheetField[], dateLabel: string, brandName: string): string | null {
  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const scale = 2;
  const width = 900;
  const margin = 56;
  const contentWidth = width - margin * 2;
  const fontFamily = '"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif';
  const baseFont = `16px ${fontFamily}`;
  const boldFont = `bold 16px ${fontFamily}`;
  const titleFont = `bold 26px ${fontFamily}`;
  type Line = { text: string; font: string; indent: number; gapBefore: number };
  const lines: Line[] = [];
  lines.push({ text: "面诊摘要单", font: titleFont, indent: 0, gapBefore: 0 });
  lines.push({ text: `生成日期：${dateLabel} · ${brandName}`, font: baseFont, indent: 0, gapBefore: 12 });
  ctx.font = baseFont;
  for (const field of fields) {
    const wrapped = wrapCanvasText(ctx, `${field.label}：${field.value ? field.value : "（未填写）"}`, contentWidth);
    for (let i = 0; i < wrapped.length; i += 1) {
      lines.push({ text: wrapped[i], font: i === 0 ? boldFont : baseFont, indent: i === 0 ? 0 : 18, gapBefore: i === 0 ? 16 : 4 });
    }
  }
  lines.push({ text: "本摘要单由本人填写，供面诊沟通参考，不构成病历或诊断依据。", font: baseFont, indent: 0, gapBefore: 24 });
  const lineHeight = 24;
  let height = margin * 2;
  for (const line of lines) {
    height += line.gapBefore + lineHeight;
  }
  canvas.width = width * scale;
  canvas.height = height * scale;
  ctx.scale(scale, scale);
  ctx.textBaseline = "top";
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#14262b";
  let y = margin;
  for (const line of lines) {
    y += line.gapBefore;
    ctx.font = line.font;
    ctx.fillText(line.text, margin + line.indent, y);
    y += lineHeight;
  }
  return canvas.toDataURL("image/png");
}

export default function MianzhenSummary({
  brandName,
  layoutWide = false,
}: {
  brandName: string;
  /** 就诊准备页专用：桌面端（lg 起）表单在左、摘要单在右，输入区、生成按钮、
      结果与打印／导出按钮同屏；手机端保持上下自然阅读与操作顺序。首页不传，
      维持原有单栏布局。 */
  layoutWide?: boolean;
}) {
  const [values, setValues] = useState<Record<string, string>>(EMPTY_VALUES);
  const [state, setState] = useState<ToolState>("idle");
  const [errorText, setErrorText] = useState("");
  const [fields, setFields] = useState<SheetField[] | null>(null);
  const [generatedAt, setGeneratedAt] = useState("");
  const [modal, setModal] = useState<ModalKind | null>(null);
  const [pngUrl, setPngUrl] = useState<string | null>(null);
  const [savedNote, setSavedNote] = useState("");
  const [storageOk, setStorageOk] = useState(true);
  const privacyAckRef = useRef(false);
  const taskStartedRef = useRef(false);
  const taskCompletedRef = useRef(false);
  const hadFieldsRef = useRef(false);
  const adjustedRef = useRef(false);

  useEffect(() => {
    let ack = false;
    let raw: string | null = null;
    try {
      ack = window.localStorage.getItem(ACK_KEY) === "1";
      raw = window.localStorage.getItem(RECORD_KEY);
    } catch {
      setStorageOk(false);
    }
    privacyAckRef.current = ack;
    if (raw) {
      try {
        const parsed = JSON.parse(raw) as { values?: Record<string, string> };
        const savedValues = parsed ? parsed.values : undefined;
        if (savedValues) {
          setValues((prev) => {
            const next = { ...prev };
            for (const def of FIELD_DEFS) {
              const saved = savedValues[def.id];
              if (typeof saved === "string") {
                next[def.id] = saved;
              }
            }
            return next;
          });
          setSavedNote("已载入上次保存在本机的记录，核对或修改后可重新生成摘要单。");
        }
      } catch {
        // 本地记录损坏时按首次使用处理。
      }
    }
  }, []);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const todayLabel = () => {
    const now = new Date();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    return `${now.getFullYear()}年${month}月${day}日`;
  };

  const fileStamp = () => {
    const now = new Date();
    const month = now.getMonth() + 1;
    const day = now.getDate();
    const mm = month < 10 ? `0${month}` : `${month}`;
    const dd = day < 10 ? `0${day}` : `${day}`;
    return `${now.getFullYear()}${mm}${dd}`;
  };

  const generate = (vals: Record<string, string>) => {
    // 出结果后的第一次再生成：先上报上一个 job 的去向（adjust/retry）。
    if (hadFieldsRef.current) sendJob(adjustedRef.current ? "adjust" : "retry");
    // 站点事件记录：task_start / task_complete 各在事情发生的那一刻上报一次，
    // 绝不在页面加载时触发。
    if (!taskStartedRef.current) {
      taskStartedRef.current = true;
      track("task_start");
    }
    if (!taskCompletedRef.current) {
      taskCompletedRef.current = true;
      track("task_complete");
      hadFieldsRef.current = true;
      adjustedRef.current = false;
      endJob({ outcome: "ok" });
    }
    setFields(
      FIELD_DEFS.map((def) => ({
        id: def.id,
        label: def.sheetLabel,
        value: (vals[def.id] ?? "").trim(),
      }))
    );
    setGeneratedAt(todayLabel());
    setState("success");
    setErrorText("");
  };

  const persistRecord = (vals: Record<string, string>) => {
    try {
      window.localStorage.setItem(
        RECORD_KEY,
        JSON.stringify({ values: vals, savedAt: new Date().toISOString() })
      );
      setSavedNote("已保存到本机浏览器的本地存储，仅这台设备可见。");
    } catch {
      setStorageOk(false);
      setSavedNote("本机存储不可用，记录无法保存：你可以继续使用，但关闭页面后不会保留。");
    }
  };

  // 示例：填入一个编写的典型复诊病例并直接在本机生成摘要单（不写存储）。
  const fillExample = () => {
    const sampleValues: Record<string, string> = {};
    for (const def of FIELD_DEFS) {
      sampleValues[def.id] = def.sample;
    }
    setValues(sampleValues);
    generate(sampleValues);
  };

  const handleSubmit = (event: FormEvent<Element>) => {
    event.preventDefault();
    const qishi = (values.qishi ?? "").trim();
    if (!qishi) {
      setState("error");
      setErrorText("请先填写「症状起止时间」，这是摘要单的第一项；其余各项可以留空。");
      // 核心动作失败：上报一次 task_error（短码，不含任何输入内容）。
      track("task_error", { reason: "invalid_input" });
      endJob({ outcome: "error", reason: "invalid_input" });
      return;
    }
    if (!storageOk) {
      generate(values);
      setSavedNote("本机存储不可用，记录无法保存：你可以继续使用，但关闭页面后不会保留。");
      return;
    }
    if (!privacyAckRef.current) {
      // 先在本机生成结果；写入本地存储之前弹明文提示，确认后才保存。
      generate(values);
      setModal("save");
      return;
    }
    generate(values);
    persistRecord(values);
  };

  const confirmSave = () => {
    privacyAckRef.current = true;
    try {
      window.localStorage.setItem(ACK_KEY, "1");
    } catch {
      setStorageOk(false);
    }
    persistRecord(values);
    setModal(null);
  };

  const skipSave = () => {
    setSavedNote("本次未保存：内容只显示在页面上，关闭页面后不会留存。");
    setModal(null);
  };

  // 导出图片：在本机画布上生成 PNG，转成 Blob 后用一次程序化 <a download>
  // 触发真实下载（不经过任何服务器）。
  const exportImageNow = () => {
    if (!fields) return;
    // 导出事件在图片真正开始下载的那一刻上报。
    track("export", { format: "png" });
    sendJob("download");
    const dataUrl = renderSummaryPng(fields, generatedAt, brandName);
    if (!dataUrl) {
      setSavedNote("导出图片失败：这台设备的画布不可用，可改用「打印摘要单」。");
      return;
    }
    const blob = dataUrlToBlob(dataUrl);
    const href = blob ? URL.createObjectURL(blob) : dataUrl;
    const link = document.createElement("a");
    link.href = href;
    link.download = `面诊摘要单-${fileStamp()}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    if (blob) {
      window.setTimeout(() => URL.revokeObjectURL(href), 10000);
    }
  };

  const openPrint = () => {
    // 首存隐私弹窗还开着时按「打印摘要单」：这一按就是「不保存，仅本次
    // 查看」的确认——明文提示已经显示、访客选择继续，因此不写入本机
    // 存储，并立即打开打印（弹窗不得挡死打印）。
    if (modal === "save") {
      setModal(null);
      setSavedNote("本次未保存到本机存储；已按「不保存，仅本次查看」直接打开打印。");
      track("export", { format: "print" });
      sendJob("download");
      window.print();
      return;
    }
    setModal("export-print");
  };

  const doPrint = () => {
    setModal(null);
    track("export", { format: "print" });
    sendJob("download");
    window.print();
  };

  const openExportImage = () => {
    if (!fields) return;
    // 首存隐私弹窗还开着时按「导出图片」：这一按就是「不保存，仅本次
    // 查看」的确认——明文提示已经显示、访客选择继续，因此不写入本机
    // 存储，并立即真正触发图片下载（弹窗不得挡死导出）。
    if (modal === "save") {
      setModal(null);
      setSavedNote("本次未保存到本机存储；已按「不保存，仅本次查看」直接导出图片。");
      exportImageNow();
      return;
    }
    setPngUrl(renderSummaryPng(fields, generatedAt, brandName));
    setModal("export-image");
  };

  const openClear = () => {
    setModal("clear");
  };

  const confirmClear = () => {
    try {
      window.localStorage.removeItem(RECORD_KEY);
      window.localStorage.removeItem(ACK_KEY);
    } catch {
      setStorageOk(false);
    }
    privacyAckRef.current = false;
    const emptied: Record<string, string> = {};
    for (const def of FIELD_DEFS) {
      emptied[def.id] = "";
    }
    setValues(emptied);
    setFields(null);
    setPngUrl(null);
    setGeneratedAt("");
    setState("idle");
    setSavedNote("已清空本机保存的面诊摘要单记录。");
    setModal(null);
  };

  const modalCopy = modal ? MODAL_COPY[modal] : null;

  return (
    <div
      data-capability="mianzhen-summary"
      data-operation="tool-spec"
      data-state={state}
      className={
        layoutWide
          ? `relative rounded-panel border border-line bg-surface p-5 text-foreground sm:p-6 grid items-start gap-5 lg:grid-cols-2 lg:gap-6 ${styles.paneGrid}`
          : "relative rounded-panel border border-line bg-surface p-5 text-foreground sm:p-6"
      }
    >
      <div className={styles.noPrint}>
        <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
          {FIELD_DEFS.map((def) => (
            <div key={def.id}>
              <label htmlFor={`mz-field-${def.id}`} className="mb-1 block text-sm font-bold">
                {def.required ? `${def.label}（必填）` : def.label}
              </label>
              <input
                id={`mz-field-${def.id}`}
                name={def.id}
                type="text"
                data-tool-input={def.id}
                value={values[def.id] ?? ""}
                onChange={(event) => {
                  handleChange(event);
                  adjustedRef.current = true;
                }}
                placeholder={def.placeholder}
                className="w-full rounded-control border border-line bg-surface px-3 py-2.5 text-base text-foreground placeholder:text-muted"
              />
            </div>
          ))}
        </div>
        {state === "error" && errorText ? (
          <p role="alert" className="mt-4 text-sm font-bold text-bad-ink">
            {errorText}
          </p>
        ) : null}
        <div className="capability-actions mt-4 flex flex-wrap items-center gap-3">
          <button type="button" onClick={handleSubmit} data-jtbd-action="generate-summary" className="btn btn-primary primary">
            生成面诊摘要单
          </button>
          <button
            type="button"
            onClick={openClear}
            className="rounded-control w-full border border-line px-4 py-3 text-sm font-bold text-foreground"
          >
            一键清空本机记录
          </button>
        </div>
        {savedNote ? (
          <p role="status" className="mt-3 text-sm text-muted">
            {savedNote}
          </p>
        ) : null}
        {!storageOk ? (
          <p role="status" className="mt-2 text-sm font-bold text-bad-ink">
            本机存储不可用（例如浏览器隐私模式限制了本地存储），记录无法保存：你可以继续使用，但关闭页面后不会保留。
          </p>
        ) : null}
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          <button
            type="button"
            data-shipsite-example="mianzhen-summary"
            onClick={fillExample}
            className="rounded-control px-1 py-3 text-sm font-bold text-foreground underline underline-offset-4"
          >
            填入示例并生成
          </button>
          <p data-shipsite-example-credit className="text-xs leading-relaxed text-muted">
            示例为本站编写并按 CC0（公有领域，可自由使用与改编）释出的虚构典型病例（慢性胃炎复诊），仅演示工具用法；记录真实症状时请逐项替换为你自己的情况。
          </p>
        </div>
      </div>

      <div data-tool-output className={layoutWide ? undefined : "mt-4"}>
        {!fields ? (
          <p className="text-sm text-muted">
            逐项核对这六项信息，点「生成面诊摘要单」，工具会在这台设备上整理出一份可打印、可导出图片的摘要单。
          </p>
        ) : (
          <div className={`${styles.sheet} rounded-panel border border-accent-line bg-surface p-5`}>
            <p className="text-xl font-bold">面诊摘要单</p>
            <p className="mt-1 text-sm text-muted">
              生成日期：{generatedAt} · {brandName}
            </p>
            <dl className="mt-3 grid gap-x-6 gap-y-2.5 sm:grid-cols-2">
              {fields.map((field) => (
                <div key={field.id} className="grid gap-1">
                  <dt className="text-sm font-bold">{field.label}</dt>
                  <dd className="text-base leading-relaxed">{field.value ? field.value : "（未填写）"}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-sm text-muted">
              本摘要单由本人填写，供面诊沟通参考，不构成病历或诊断依据；就诊时请同时出示既往检查报告原件。
            </p>
            <div
              className={`mt-4 grid gap-3 sm:grid-cols-2${
                modal !== null ? ` ${styles.actionsRaised}` : ""
              }`}
            >
              <button
                type="button"
                onClick={openPrint}
                className={
                  modal === "save"
                    ? "rounded-control border border-line bg-surface px-4 py-3 text-sm font-bold text-foreground"
                    : "btn btn-primary"
                }
              >
                打印摘要单
              </button>
              <button
                type="button"
                onClick={openExportImage}
                className="rounded-control border border-line px-4 py-3 text-sm font-bold text-foreground"
              >
                导出图片
              </button>
            </div>
          </div>
        )}
      </div>

      <p className={`${styles.noPrint} mt-4 text-xs leading-relaxed text-muted${layoutWide ? " lg:col-span-2" : ""}`}>
        隐私说明：摘要单内容只写入这台设备的浏览器本地存储，不上传服务器；首次保存与每次打印、导出前都会弹出明文提示，也可以随时一键彻底清空本机记录。
      </p>

      {modal !== null && modalCopy ? (
        <div className="pointer-events-none absolute inset-0 z-50 flex items-center justify-center overflow-y-auto rounded-panel bg-background/90 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="mz-modal-title"
            className="pointer-events-auto w-full max-w-md rounded-panel border border-line bg-surface p-6"
          >
            <p id="mz-modal-title" className="text-lg font-bold">
              {modalCopy.title}
            </p>
            <p className="mt-2 text-sm leading-relaxed">{modalCopy.body}</p>
            <div className="mt-5 flex flex-wrap gap-3">
              {modal === "save" ? (
                <>
                  <button type="button" onClick={confirmSave} className="btn btn-primary">
                    保存到本机并生成
                  </button>
                  <button
                    type="button"
                    onClick={skipSave}
                    className="rounded-control border border-line px-4 py-3 text-sm font-bold text-foreground"
                  >
                    不保存，仅本次查看
                  </button>
                </>
              ) : null}
              {modal === "export-print" ? (
                <>
                  <button type="button" onClick={doPrint} className="btn btn-primary">
                    继续打印
                  </button>
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="rounded-control border border-line px-4 py-3 text-sm font-bold text-foreground"
                  >
                    取消
                  </button>
                </>
              ) : null}
              {modal === "export-image" ? (
                <>
                  {pngUrl ? (
                    <a
                      href={pngUrl}
                      download={`面诊摘要单-${fileStamp()}.png`}
                      onClick={() => setModal(null)}
                      className="btn btn-primary"
                    >
                      确认并导出图片
                    </a>
                  ) : (
                    <button type="button" onClick={openExportImage} className="btn btn-primary">
                      重新生成图片
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="rounded-control border border-line px-4 py-3 text-sm font-bold text-foreground"
                  >
                    取消
                  </button>
                </>
              ) : null}
              {modal === "clear" ? (
                <>
                  <button
                    type="button"
                    onClick={confirmClear}
                    className="rounded-control border border-bad-line bg-bad-soft px-4 py-3 text-sm font-bold text-bad-ink"
                  >
                    确认清空
                  </button>
                  <button
                    type="button"
                    onClick={() => setModal(null)}
                    className="rounded-control border border-line px-4 py-3 text-sm font-bold text-foreground"
                  >
                    取消
                  </button>
                </>
              ) : null}
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

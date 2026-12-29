"use client";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import {
  PREP_EXAMS,
  addDays,
  buildPrepSchedule,
  formatIsoDate,
  parseExamDate,
  type PrepDayId,
  type PrepExam,
  type PrepSchedule,
} from "../../lib/health-tools";
import { formatMessage, type UiStrings } from "../../lib/ui-strings";
import LocalPrivacyModal from "../site/LocalPrivacyModal";
import { track, endJob, sendJob } from "../../lib/telemetry";

// 检查准备分日清单 (check-prep). The visitor picks the exam and the date; the
// tool lays out 检查前一周／前三天／前一天／当天 with real prep items, a
// three-segment progress meter (the site's scale motif) and checkable rows.
// Ticks persist only in this browser's localStorage — first write passes the
// local-privacy modal, and a one-click wipe clears every stored record.
const DAY_KEYS = {
  week: "cpDayWeek",
  three: "cpDayThree",
  eve: "cpDayEve",
  day: "cpDayOf",
} as const satisfies Record<PrepDayId, keyof UiStrings>;

const PROGRESS_KEY = "gut-prep-progress";
const CONSENT_KEY = "gut-local-consent-ok";
const EXPORT_KEY = "gut-export-noticed";

export default function CheckPrep({ t, defaultExam }: { t: UiStrings; defaultExam?: PrepExam }) {
  const [exam, setExam] = useState<PrepExam>(defaultExam ?? PREP_EXAMS[0]);
  // 默认检查日期：SSR 与首帧渲染用固定的未来日期 2027-01-12（服务器与客户端
  // 首渲染一致，避免水合不一致）；水合完成后客户端把输入自动设为「今天 + 14
  // 天」，访客打开工具看到的就是一个未来两周的有效预约日，而不是过期示例。
  const [dateText, setDateText] = useState("2027-01-12");

  useEffect(() => {
    setDateText(formatIsoDate(addDays(new Date(), 14)));
  }, []);
  const [shown, setShown] = useState(false);
  const startedRef = useRef(false);
  const completedRef = useRef(false);
  const hadScheduleRef = useRef(false);
  const adjustedRef = useRef(false);
  const [status, setStatus] = useState<string | null>(null);
  const [doneIds, setDoneIds] = useState<Set<string>>(new Set());
  const [modal, setModal] = useState<"local" | "export" | null>(null);
  const [pending, setPending] = useState<(() => void) | null>(null);
  const [wipeArmed, setWipeArmed] = useState(false);

  const parsed = parseExamDate(dateText);
  const examIso = parsed.ok ? parsed.iso : "";
  const schedule: PrepSchedule | null = useMemo(
    () => (shown && examIso ? buildPrepSchedule(exam, examIso) : null),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [shown, exam, examIso],
  );
  const storageKey = schedule ? `${schedule.exam}|${schedule.iso}` : "";

  useEffect(() => {
    if (!storageKey) return;
    try {
      const raw = window.localStorage.getItem(PROGRESS_KEY);
      const map = raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
      setDoneIds(new Set(map[storageKey] ?? []));
    } catch {
      setDoneIds(new Set());
    }
  }, [storageKey]);

  function persist(next: Set<string>) {
    if (!storageKey) return;
    try {
      const raw = window.localStorage.getItem(PROGRESS_KEY);
      const map = raw ? (JSON.parse(raw) as Record<string, string[]>) : {};
      map[storageKey] = [...next];
      window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(map));
    } catch {
      /* storage unavailable: the ticks stay in memory only */
    }
  }

  /** Runs the action, first showing the local-privacy modal once. */
  function withGate(action: () => void) {
    try {
      if (!window.localStorage.getItem(CONSENT_KEY)) {
        setPending(() => action);
        setModal("local");
        return;
      }
    } catch {
      /* storage unavailable: run in memory only */
    }
    action();
  }

  function onModalContinue() {
    try {
      if (modal === "local") window.localStorage.setItem(CONSENT_KEY, "1");
      if (modal === "export") window.localStorage.setItem(EXPORT_KEY, "1");
    } catch {
      /* ignore */
    }
    const run = pending;
    setModal(null);
    setPending(null);
    run?.();
  }

  function onModalCancel() {
    setModal(null);
    setPending(null);
  }

  function onToggle(itemKey: string, checked: boolean) {
    const next = new Set(doneIds);
    if (checked) next.add(itemKey);
    else next.delete(itemKey);
    setDoneIds(next);
    // 勾选是出结果后最常见的动作：上报上一个 job 的去向（无待报 job 时静默）。
    sendJob("adjust");
    withGate(() => persist(next));
  }

  function beginRun() {
    setShown(true);
    if (!parsed.ok) {
      // 核心动作失败：上报一次 task_error（短码，不含日期内容）。
      track("task_error", { reason: "invalid_date" });
      endJob({ outcome: "error", reason: "invalid_date" });
      return;
    }
    // 出结果后的第一次再生成：先上报上一个 job 的去向（adjust/retry）。
    if (hadScheduleRef.current) sendJob(adjustedRef.current ? "adjust" : "retry");
    // 站点事件记录：task_start / task_complete 各在事情发生的那一刻上报一次。
    if (!startedRef.current) {
      startedRef.current = true;
      track("task_start");
    }
    if (!completedRef.current) {
      completedRef.current = true;
      track("task_complete");
    }
    hadScheduleRef.current = true;
    adjustedRef.current = false;
    endJob({ outcome: "ok" });
    setStatus(null);
  }

  /** 示例：填一次常规检查预约（本页默认检查、约三周后的日期）并直接出清单。 */
  function fillExample() {
    const target = new Date(Date.now() + 18 * 86400000);
    const mm = `${target.getMonth() + 1}`.padStart(2, "0");
    const dd = `${target.getDate()}`.padStart(2, "0");
    setExam(defaultExam ?? PREP_EXAMS[0]);
    setDateText(`${target.getFullYear()}-${mm}-${dd}`);
    beginRun();
  }

  function onSubmit(event: FormEvent<Element>) {
    event.preventDefault();
    beginRun();
  }

  function onWipe() {
    if (!wipeArmed) {
      setWipeArmed(true);
      return;
    }
    setWipeArmed(false);
    try {
      window.localStorage.removeItem(PROGRESS_KEY);
    } catch {
      /* ignore */
    }
    setDoneIds(new Set());
    setStatus(t.wipedNote);
  }

  const done = doneIds.size;
  const total = schedule ? schedule.totalItems : 0;
  const progressText = formatMessage(t.cpProgressText, { done, total });
  const third = Math.ceil(total / 3);
  const countdown = schedule ? (schedule.daysUntil === 0 ? t.cpToday : formatMessage(t.cpCountdown, { n: schedule.daysUntil })) : "";
  const state = shown && !parsed.ok ? "error" : schedule ? "success" : "idle";

  return (
    <section className="tool-card" data-capability="check-prep" data-operation="tool-spec" data-state={state}>
      <h2 className="case-head">
        {t.cpHeadTitle}
        <span>{t.cpHeadNote}</span>
      </h2>
      <div className="case-form">
        <div className="tool-grid">
          <label className="field">
            <span>{t.cpLabelExam}</span>
            <select
              data-tool-input="exam"
              value={exam}
              onChange={(event) => {
                setExam(event.target.value as PrepExam);
                adjustedRef.current = true;
              }}
            >
              {PREP_EXAMS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>
          <label className="field">
            <span>{t.cpLabelDate}</span>
            <input
              type="text"
              data-tool-input="exam-date"
              inputMode="numeric"
              autoComplete="off"
              placeholder={t.cpPhDate}
              value={dateText}
              onChange={(event) => {
                setDateText(event.target.value);
                adjustedRef.current = true;
              }}
            />
          </label>
        </div>
        <button type="button" onClick={onSubmit} className="btn btn-primary" data-jtbd-action>
          {t.cpPrimary}
        </button>
        <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
          <button
            type="button"
            data-shipsite-example="check-prep"
            onClick={fillExample}
            className="rounded-control px-1 py-3 text-sm font-bold text-foreground underline underline-offset-4"
          >
            填入示例
          </button>
          <p data-shipsite-example-credit className="text-xs leading-relaxed text-muted">
            示例（约三周后的演示日期）为本站编写并按 CC0（公有领域，可自由使用与改编）释出的演示数据，清单条目按常见检查前准备说明编写；实际准备以你的医院书面须知为准。
          </p>
        </div>
        <div data-tool-output aria-live="polite">
          {schedule ? (
            <div className="result show">
              <p className="verdict">
                {schedule.exam} · <time dateTime={schedule.iso}>{schedule.iso}</time> · {countdown}
              </p>
              {schedule.daysUntil <= 0 && <p className="hint">{t.cpPastNote}</p>}
              <div
                role="progressbar"
                aria-label={t.ariaProgressbar}
                aria-valuemin={0}
                aria-valuemax={total}
                aria-valuenow={done}
                aria-valuetext={progressText}
              >
                <p className="scale-cap">{t.cpProgressCap}</p>
                <div className="meter" aria-hidden="true">
                  <i className={done >= 1 ? "on" : undefined} />
                  <i className={done >= third ? "on" : undefined} />
                  <i className={done >= total && total > 0 ? "on" : undefined} />
                </div>
                <p className="meter-label">{progressText}</p>
              </div>
              <div className="print-root">
                {schedule.days.map((day) => (
                  <div className="prep-day" key={day.id}>
                    <h4>
                      {t[DAY_KEYS[day.id]]}
                      <time dateTime={day.iso}>{day.iso}</time>
                    </h4>
                    <ul className="prep-list">
                      {day.items.map((item) => {
                        const itemKey = `${day.id}:${item.id}`;
                        return (
                          <li className="prep-item" key={itemKey}>
                            <input
                              type="checkbox"
                              id={`cp-${day.id}-${item.id}`}
                              checked={doneIds.has(itemKey)}
                              onChange={(event) => onToggle(itemKey, event.target.checked)}
                            />
                            <label htmlFor={`cp-${day.id}-${item.id}`}>
                              <span>{item.text}</span>
                              {item.drug && <span className="prep-flag">{t.cpFlag}</span>}
                            </label>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))}
              </div>
              <div className="sheet-actions noprint">
                <button type="button" className="link-quiet" onClick={onWipe}>
                  {wipeArmed ? t.wipeConfirm : t.wipeLabel}
                </button>
              </div>
              <p className="case-note">{t.cpPrivacyNote}</p>
              {status && <p className="hint">{status}</p>}
            </div>
          ) : shown && !parsed.ok ? (
            <p className="result-err" role="alert">
              {t.cpDateError}
            </p>
          ) : (
            <p className="hint">{t.cpIntro}</p>
          )}
        </div>
      </div>
      {modal && <LocalPrivacyModal t={t} kind={modal} onContinue={onModalContinue} onCancel={onModalCancel} />}
    </section>
  );
}

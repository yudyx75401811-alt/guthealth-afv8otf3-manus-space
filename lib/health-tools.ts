// Pure logic for the site's three tools. No React, no browser APIs —
// every function here is directly testable and shared by the client tool
// components. The hongqi-scan conclusion follows the ToolSpec's acceptance
// contract: any of 呕血／黑便／持续剧烈腹痛 (outu / heibian / futong) is an
// immediate-emergency flag; any two of the remaining three flags together
// are too; a single remaining flag alone is 消化科 within 24 hours; nothing
// flagged is routine follow-up.

export type HongqiFlagId = "outu" | "heibian" | "futong" | "tunyan" | "xiaoshou" | "tuoshui";
export const HONGQI_FLAG_IDS: HongqiFlagId[] = ["outu", "heibian", "futong", "tunyan", "xiaoshou", "tuoshui"];
const HONGQI_CRITICAL: HongqiFlagId[] = ["outu", "heibian", "futong"];

export type HongqiResult = {
  level: 1 | 2 | 3;
  flags: HongqiFlagId[];
};

/** values maps each flag id to "有" | "没有" (or any non-"有" string). */
export function hongqiConclusion(values: Record<string, string>): HongqiResult {
  const flagged = HONGQI_FLAG_IDS.filter((id) => values[id] === "有");
  const critical = flagged.some((id) => HONGQI_CRITICAL.includes(id));
  const others = flagged.filter((id) => !HONGQI_CRITICAL.includes(id)).length;
  const level: 1 | 2 | 3 = critical || others >= 2 ? 3 : others === 1 ? 2 : 1;
  return { level, flags: flagged };
}

// ---------------------------------------------------------------------------
// 检查准备清单 (check-prep): date handling and the day schedule.

export type PrepExam = "胃镜" | "肠镜";
export const PREP_EXAMS: PrepExam[] = ["胃镜", "肠镜"];

const pad2 = (n: number) => String(n).padStart(2, "0");

export function formatIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

/** Parses the two shapes the tool accepts — "YYYY-MM-DD" and "YYYY/M/D"
 * (month/day may be 1–2 digits) — into a local midnight date, always
 * normalizing the result to "YYYY-MM-DD". Anything else — "下周三", mixed
 * separators like "2026-01/20", impossible dates — fails, so the tool keeps
 * its original invalid-date error copy. */
export function parseExamDate(raw: string): { ok: true; date: Date; iso: string } | { ok: false } {
  const value = (raw || "").trim();
  const match =
    /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(value) ||
    /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/.exec(value);
  if (!match) return { ok: false };
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return { ok: false };
  }
  return { ok: true, date, iso: `${year}-${pad2(month)}-${pad2(day)}` };
}

export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

export function daysUntil(date: Date): number {
  const today = new Date();
  const todayMidnight = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((date.getTime() - todayMidnight.getTime()) / 86400000);
}

export type PrepDayId = "week" | "three" | "eve" | "day";

export type PrepDay = {
  id: PrepDayId;
  date: Date;
  iso: string;
  items: PrepItem[];
};

export type PrepItem = {
  id: string;
  text: string;
  /** true → the component appends the「通用科普参考，须与医生确认」flag. */
  drug?: boolean;
};

export type PrepSchedule = {
  exam: PrepExam;
  iso: string;
  daysUntil: number;
  days: PrepDay[];
  totalItems: number;
};

export function buildPrepSchedule(exam: PrepExam, iso: string): PrepSchedule {
  const parsed = parseExamDate(iso);
  const date = parsed.ok ? parsed.date : new Date();
  const offsets: { id: PrepDayId; offset: number }[] = [
    { id: "week", offset: -7 },
    { id: "three", offset: -3 },
    { id: "eve", offset: -1 },
    { id: "day", offset: 0 },
  ];
  const days = offsets.map(({ id, offset }) => ({
    id,
    date: addDays(date, offset),
    iso: formatIsoDate(addDays(date, offset)),
    items: prepItemsFor(exam, id),
  }));
  return {
    exam,
    iso: parsed.ok ? parsed.iso : formatIsoDate(date),
    daysUntil: daysUntil(date),
    days,
    totalItems: days.reduce((sum, day) => sum + day.items.length, 0),
  };
}

// The checklist data itself: real items of the kind a 胃肠镜 visitor prepares,
// written the way prep sheets read. Items the drug rule covers carry drug:true
// so the tool renders them with the「通用科普参考，须与医生确认」flag.
const GASTRO_ITEMS: Record<PrepDayId, PrepItem[]> = {
  week: [
    { id: "w1", text: "确认检查机构、时间与地点，安排一名家属陪同" },
    { id: "w2", text: "整理正在服用的药物清单（尤其抗凝药、抗血小板药、降糖药），就诊时交给医生确认", drug: true },
    { id: "w3", text: "按医生交代决定是否暂停相关药物及停药天数", drug: true },
  ],
  three: [
    { id: "t1", text: "避免饮酒，少吃辛辣、油腻和容易胀气的食物" },
    { id: "t2", text: "日常饮食可照常，无须提前节食" },
  ],
  eve: [
    { id: "e1", text: "晚餐选清淡易消化的食物，晚8点后不再进食" },
    { id: "e2", text: "确认第二天的禁食禁水安排，早点休息" },
  ],
  day: [
    { id: "d1", text: "检查前按机构要求禁食禁水（含清水、饮料、牛奶）" },
    { id: "d2", text: "有高血压等慢性病者，晨间药物可用一小口水送服", drug: true },
    { id: "d3", text: "取下活动假牙，穿宽松衣物" },
    { id: "d4", text: "按预约时间到达，携带既往检查报告与用药清单" },
  ],
};

const COLON_ITEMS: Record<PrepDayId, PrepItem[]> = {
  week: [
    { id: "w1", text: "开始低渣低纤维饮食：白米饭、面条、蛋类、去皮禽肉；暂避蔬菜、水果、全谷物、坚果" },
    { id: "w2", text: "如医生已交代，暂停铁剂等可能影响肠道准备的药物", drug: true },
    { id: "w3", text: "确认检查机构、时间与地点，安排一名家属陪同" },
  ],
  three: [
    { id: "t1", text: "继续低渣饮食，避免红色、紫色食物（可能干扰肠腔观察）" },
    { id: "t2", text: "确认肠道准备药物的领取与冲服方法", drug: true },
  ],
  eve: [
    { id: "e1", text: "午餐后只进清流质：清水、米汤、藕粉、无渣清汤" },
    { id: "e2", text: "按医嘱服用肠道准备药物（泻药），分次冲服并大量饮水", drug: true },
    { id: "e3", text: "服药后适当走动、轻揉腹部，直至排出清水样便" },
  ],
  day: [
    { id: "d1", text: "检查前4–6小时完成最后一次清肠剂", drug: true },
    { id: "d2", text: "全程禁食，按机构要求禁水" },
    { id: "d3", text: "确认排便已呈清水样；未排净请提前告知检查机构" },
    { id: "d4", text: "穿宽松衣物，检查后由家属陪同返程" },
  ],
};

export function prepItemsFor(exam: PrepExam, day: PrepDayId): PrepItem[] {
  const table = exam === "肠镜" ? COLON_ITEMS : GASTRO_ITEMS;
  return table[day] ?? [];
}

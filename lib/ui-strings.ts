// The words the site's own code writes, in every language the site serves.
//
// Page copy lives in content/*.json. Everything else a visitor reads comes
// from here: a tool's labels, buttons, placeholders, progress and result
// states, error messages and their fixes, aria-labels, the header's and the
// footer's own words. A component never writes a sentence inline.
//
// How a page uses it: the page (a server component) knows its language
// (the resolved locale's code, or siteConfig.language) and passes
// `uiStringsFor(language)` to its "use client" tool as a prop; the tool
// renders `t.someKey`. This module imports nothing, so a client component
// that does import it ships only these strings, never lib/site-config.json.
// A new language is then a data change: add its entry below and its pages
// under /{code}/, and no component changes.

/** Every string the site's code uses, in the primary language. */
const primary = {
  // Chrome
  skipToContent: "跳到主要内容",
  brandMarkLabel: "胃肠道健康知识站标",
  footSupplementTitle: "本站页面",
  footSignature: "内容由消化专科医师何亮署名核准，AI 辅助整理的图文有显著标识。",
  footCopyright: "© {year} 胃肠道健康知识",
  disclaimerLong:
    "全站内容仅供健康科普与就医准备参考，不构成医学诊断、处方或治疗建议；如有不适请及时前往正规医院就诊。",
  disclaimerShort:
    "本站仅供健康科普参考，不构成医学诊断或治疗建议；出现急重症表现请直接前往正规医院就诊。",

  // 红旗症状自查 (hongqi-scan)
  hongqiHeadTitle: "红旗症状自查",
  hongqiHeadNote: "本地即时计算 · 不上传任何信息",
  hongqiIntro: "逐项选择「有／没有」，点下方按钮，三级就医结论与建议会显示在这里。",
  hongqiPrimary: "查看就医结论",
  hongqiReset: "重新勾选",
  hongqiLabelOutu: "呕血或咖啡渣样呕吐",
  hongqiLabelHeibian: "黑便（柏油样黑亮大便）",
  hongqiLabelFutong: "持续剧烈腹痛",
  hongqiLabelTunyan: "吞咽困难",
  hongqiLabelXiaoshou: "不明原因消瘦",
  hongqiLabelTuoshui: "反复呕吐伴脱水表现",
  optYes: "有",
  optNo: "没有",
  hongqiScaleCap: "就医紧迫度（三级）",
  hongqiVerdict1: "可安排常规门诊",
  hongqiVerdict2: "建议尽快就诊消化科",
  hongqiVerdict3: "建议立即急诊",
  hongqiAdvice1:
    "当前勾选没有提示急重症表现，可安排常规门诊，到消化内科随访即可；若症状持续超过两周、明显加重或出现新的表现，请及时复诊并重新自查。日常可把症状与饮食记录下来，就诊时用面诊摘要单整理出示。",
  hongqiAdvice2:
    "请在24小时内前往消化内科门诊，尽快就诊消化科当面评估，不要拖延到症状自行消失。就诊前可先用本站的面诊摘要单整理症状经过；若在此期间出现呕血、黑便、剧烈腹痛加重或站立不稳，请改去急诊。",
  hongqiAdvice3:
    "现在就前往正规医院的急诊科，不必等待症状自行缓解，也不要先网上查询或自行服药。独自在家时请立即呼叫家人或拨打120；候诊期间尽量禁食禁水，携带正在服用的药物清单，以备急诊可能安排的检查。",
  hongqiPrivacyNote:
    "勾选项只在当前页面的内存里计算，不写入存储、不上传服务器；刷新即清空。",
  hongqiDisclaimer:
    "本自查仅供健康科普参考，不构成医学诊断或治疗建议；结论不替代医生面诊，症状严重时请直接前往医院。",

  // 面诊摘要单 (mianzhen-summary)
  mzHeadTitle: "面诊摘要单生成",
  mzHeadNote: "本地生成 · 可打印可导出",
  mzIntro: "逐项填写下面六栏，点「生成摘要单」，按医生问诊顺序整理成一张可打印的白纸摘要单。",
  mzPrimary: "生成摘要单",
  mzLabelQishi: "症状起止时间",
  mzPhQishi: "如：3天前／2024-05-01 晚餐后",
  mzLabelBianhua: "持续时间与变化",
  mzPhBianhua: "如：持续至今／间歇发作每次约半小时",
  mzLabelYouyin: "可能的诱因",
  mzPhYouyin: "如：进食辛辣、饮酒、情绪紧张",
  mzLabelJiqing: "加重与缓解因素",
  mzPhJiqing: "如：进食后加重，坐起后减轻",
  mzLabelJiancha: "既往检查",
  mzPhJiancha: "如：2024年胃镜：慢性胃炎",
  mzLabelYongyao: "正在服用的药物",
  mzPhYongyao: "药名、剂量、服用时间",
  mzRequiredError: "症状起止时间是摘要单的第一栏，请先填写它。",
  mzSheetTitle: "面诊摘要单",
  mzSheetGenerated: "生成于 {date}",
  mzEmptyValue: "（未填写，就诊时口头补充）",
  mzPrint: "打印",
  mzExportPng: "导出图片",
  mzSave: "保存到本机",
  mzSavedNote: "已保存到本浏览器的本地存储。",
  mzSheetFoot:
    "本摘要单由胃肠道健康知识在你自己的设备上生成，仅供就诊沟通参考，不构成医学诊断。",

  // 检查准备清单 (check-prep)
  cpHeadTitle: "检查准备分日清单",
  cpHeadNote: "按日倒推 · 进度存本机",
  cpIntro: "选择检查种类和日期，生成分日倒计时清单；勾选进度只保存在这台设备的浏览器里。",
  cpPrimary: "生成清单",
  cpLabelExam: "检查种类",
  cpLabelDate: "检查日期",
  cpPhDate: "如：2026-01-20",
  cpDateError: "请按 2026-01-20 的格式填写检查日期",
  cpPastNote: "该日期就是今天或已经过去。清单仍按倒推日期展示，若是在准备下一次检查，请填入未来的日期。",
  cpCountdown: "距检查还有 {n} 天",
  cpToday: "检查就在今天",
  cpProgressCap: "准备进度",
  cpProgressText: "已完成 {done} / {total} 项",
  cpDayWeek: "检查前一周",
  cpDayThree: "检查前三天",
  cpDayEve: "检查前一天",
  cpDayOf: "检查当天",
  cpFlag: "通用科普参考，须与医生确认",
  cpPrivacyNote:
    "清单与勾选进度只存在你浏览器的本地存储里，不上传服务器；可一键彻底清空本机记录。",

  // 本地隐私弹窗与记录操作（两个工具共用）
  modalLocalTitle: "先看一眼本地隐私提示",
  modalLocalBody:
    "接下来的操作会把你在本工具填写或勾选的内容，写进这台设备的浏览器本地存储（localStorage），方便下次打开时恢复。数据不会上传到任何服务器；换设备、清除浏览器数据，或点「彻底清空本机记录」后即消失。",
  modalExportTitle: "导出前请知悉",
  modalExportBody:
    "导出的图片和打印件是明文文件，任何拿到它的人都能读到里面的症状、检查与用药信息。请像保管病历一样保管导出内容；确认后将继续。",
  modalContinue: "我知道了，继续",
  modalCancel: "先不进行",
  wipeLabel: "彻底清空本机记录",
  wipeConfirm: "确认清空？",
  wipedNote: "已清空这台设备上保存的本工具记录。",
  ariaModalClose: "关闭提示",
  ariaProgressbar: "清单完成进度",

  // 首页图片与快捷入口
  ariaQuickLinks: "快速入口",
  homeHeroAlt: "深夜的书桌：台灯下摊开一本笔记本，正在记录症状",
  homeHeroCaption: "睡不着的那几个小时，先把症状和经过写下来——见医生前的一步。",
  homeIntroAlt: "诊室里医生与患者面对面交流",
  homeIntroCaption: "面诊沟通：把整理好的摘要单直接交给医生。",
  homeFaqAlt: "医院门诊走廊，指示牌指向各科室",
  homeFaqCaption: "门诊与检查动线：多数胃肠不适的首诊在消化内科。",

  // 首页付费方案：方案与价格数据全部来自站点 plan contract（lib/site-config.json），
  // 这里只有骨架措辞；合约未开启销售（publicSalesAllowed 为 false）时整块不渲染。
  plansHeading: "结果之后：付费方案",
  plansIntro:
    "以下方案与价格由站点合约设定，最终以结算页为准；免费自查工具与全部科普内容不受影响。",
  planCta: "查看此方案",

  // 红旗自查页
  faqTitle: "常见问题",
  hongqiListAlt: "医院急诊等候区，座位上的人在等叫号",
  hongqiListCaption: "急诊分诊台按症状轻重安排顺序：结论是第一级时，直接向分诊台说明症状。",

  // 面诊清单页
  mzListAlt: "一本手写笔记与钢笔，页面记着症状条目",
  mzListCaption: "面诊前的几分钟，把症状经过誊成一张单子——递给医生前，先给自己看一遍。",

  // 检查准备页
  tableCheckedPrefix: "来源核查于",
  wjListAlt: "一碗白粥与小菜，清淡易消化的准备期饮食",
  wjListCaption: "检查前三天把餐桌换成温软易消化的食物，让胃里不留难排空的残留。",
  cjListAlt: "一杯清水和一只空药杯，肠道准备后留下的饮具",
  cjListCaption: "肠道准备的关键是喝够、排净——清单把它拆到前一天与当天，逐项可勾。",

  // 站务联系表单（/lianxi/ 与 /contact/）
  navAriaLabel: "站点导航",
  formSubjectLabel: "主题",
  formSubjectPh: "如：工具结果疑问",
  formPageLabel: "页面位置（选填）",
  formPagePh: "如：/weijing-zhunbei/",
  formMessageLabel: "留言内容",
  formMessagePh: "请具体说明要反馈的内容或问题",
  formEmailLabel: "回复邮箱（选填）",
  formEmailPh: "name@example.com",
  formSubmit: "发送留言",
  formSending: "发送中…",
  statusOk: "留言已发出，我们会尽快查看。",
  statusRate: "提交太频繁，请一小时后再试。",
  statusInvalid: "请检查填写：主题与留言内容为必填项。",
  statusNetwork: "发送失败，请检查网络后重试。",
  statusServerError: "暂时没有保存成功，请稍后再试。",
  contactNoMedical: "本表单不回答病情问题；出现急重症表现请立即前往急诊。",
} satisfies Record<string, string>;

export type UiStringKey = keyof typeof primary;
export type UiStrings = Record<UiStringKey, string>;

/** Each secondary language, keyed by its locale code ("es", "pt"). Written
 * for that market, not translated word for word: its examples, units and
 * genres are the ones its visitors know. A key left out shows the primary
 * text, which QA reports on that locale's pages. */
const translations: Record<string, Partial<UiStrings>> = {};

/** The strings of one language, the primary text filling any key it lacks. */
export function uiStringsFor(language: string): UiStrings {
  const code = (language || "").trim().toLowerCase();
  const own = translations[code] ?? translations[code.split("-")[0]] ?? {};
  return { ...primary, ...own } as UiStrings;
}

/** Fill "{name}" slots: formatMessage(t.cpCountdown, { n: 5 }). */
export function formatMessage(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (slot, name: string) => (name in values ? String(values[name]) : slot));
}

/** A number as this language writes it (1,234.5 or 1.234,5). */
export function formatNumber(value: number, language: string, options?: Intl.NumberFormatOptions): string {
  return new Intl.NumberFormat(language || "en", options).format(value);
}

/** A price in its own currency, as this language writes it (R$ 29,90, 9,99 €). */
export function formatPrice(amount: number, currency: string, language: string): string {
  return new Intl.NumberFormat(language || "en", { style: "currency", currency }).format(amount);
}

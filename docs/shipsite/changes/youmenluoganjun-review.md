# /youmenluoganjun 质量审查记录

- 审查对象：新增科普页「幽门螺杆菌阳性怎么办」（路由 `/youmenluoganjun/`）
- 任务：task_9dc333c3c94f43038581（质量审查与构建验证），run #1
- 基准提交：16dc8ab5d6d6c1e7950150b87a9ecdfa5bb9cc92
- 审查方式：静态审查（内容、链接、结构化数据与代码路径）；未代跑构建，`build` 为运行时必检项

## 结论

审查通过（含 4 处缺陷修复，见下文）。修复后满足 Change 验收：六主题内容齐备、互链双向成立、sitemap 条目 lastModified 取自内容 `updatedAt`。

## 六主题核对

`content/youmenluoganjun.json` 的 sections 与 Change 要求一一对应：

| 要求主题 | section id | 状态 |
| --- | --- | --- |
| 感染意味着什么 | `meaning` | 通过 |
| 阳性后第一步做什么 | `first-step` | 通过 |
| 什么情况需要根除治疗 | `indications` | 通过（修复表述错误后） |
| 治疗流程与注意事项 | `treatment` | 通过 |
| 家人是否需要筛查 | `family` | 通过（修复重复字后） |
| 停药后如何复查 | `recheck` | 通过 |

另有 FAQ 4 条（抗体检测、症状消失不等于根除、家庭共餐等高频问题）。正文以真实科普为主，含具体数字（14 天疗程、复查满 4 周、抑酸药停 2 周）与场景化建议，非模板薄页。

## 医学准确性核对要点

与通行共识（中国幽门螺杆菌感染相关指南/共识、Maastricht 框架的患者教育口径）一致：

- 传播途径（口口/粪口）、不治疗通常终身携带、自行服抗生素催生耐药。
- 抗体（抽血）阳性不能区分现症与既往感染，呼气试验/粪便抗原/胃镜活检确认现症感染。
- 根除指征清单：消化性溃疡、胃 MALT 淋巴瘤、早期胃癌内镜切除后、一级亲属胃癌家族史、长期阿司匹林/NSAID、不明原因缺铁性贫血、特发性血小板减少性紫癜、本人知情要求。
- 四联疗法（PPI＋两种抗生素＋铋剂）14 天；铋剂致黑便属正常；漏服/自行停药是失败主因。
- 无症状儿童不常规筛查与根除；家庭以分餐公筷减少传播，不做恐慌式隔离。
- 复查须停药满 4 周做呼气试验或粪便抗原；抑酸药停 2 周，避免假阴性。
- 修复：原文把「胃镜」与「根除治疗」先后写反（"根除治疗最好在胃镜检查之前……避免药物影响检查所见"），已改为胃镜评估先于根除治疗，并补充抗生素/铋剂/抑酸药影响检查所见与活检结果的依据。

## 链接完整性（双向）

新页出链：

- 首页：CTA「了解胃肠道健康知识」→ `/`。
- `/hongqi-zhengzhuang/`：CTA（primary）＋ first-step 条目内正文链接。
- `/changjing-zhunbei/`：recheck 正文链接 `[肠镜检查前准备](/changjing-zhunbei/)`。

回链（三个页面均回到新页）：

- `content/home.json`：CTA「幽门螺杆菌阳性怎么办」→ `/youmenluoganjun/`。
- `content/hongqi-zhengzhuang.json`：FAQ「查出幽门螺杆菌阳性怎么填写？」内链接。
- `content/changjing-zhunbei.json`：「先说结论」正文链接。

## sitemap 与 lastModified

- `app/sitemap.ts` 对每条路由优先读取内容 JSON 的 `updatedAt` 作为 `lastModified`（代码注释明确"never the build time"）。
- `content/youmenluoganjun.json` 记录 `"updatedAt": "2026-11-28"`，与内容撰写及本次修订同日；后续再改正文须同步更新该字段。
- `components/native/registry.tsx` 已注册 `"/youmenluoganjun/"` → `YoumenluoganYangxingPage`，构建会产出该静态页（trailingSlash 与路由契约一致）。

## 构建与控制台

- 本次改动仅为 content JSON 的字符串值与一处 schema 字段名，不触及 TypeScript；组件为纯服务端渲染、无客户端脚本，页面自身不存在引出控制台报错的运行时路径。
- `build`/类型检查由运行时必检执行，本审查不代跑、不代报；如必检失败，按返回的错误定位后续修复。

## 本轮发现并修复的缺陷

文件：`content/youmenluoganjun.json`

1. indications 正文残留英文碎片 " plans "（"……非甾体抗炎药、 plans 不明原因缺铁性贫血……"）→ 删除。
2. family 段 "感染者建议建议同住家属" 重复"建议" → 改为 "建议感染者同住家属……"。
3. indications 条目胃镜与根除治疗先后顺序写反 → 改为胃镜评估安排在开始根除治疗之前，并写明药物影响活检结果的原因。
4. schema FAQPage 第二个 Question 使用非标准字段 `answer` → 改为标准 `acceptedAnswer`（`@type: Answer` + `text`），保证结构化数据可解析。

## 备注

- 路由契约（`route.lastModified`、`index` 标志）位于 `lib/site-config.ts`，超出本任务可读范围；此处以 registry、`app/sitemap.ts` 与内容 `updatedAt` 三点交叉验证，未发现矛盾。
- 预览可访问性与控制台实测以运行时的部署/预览检查为准，静态审查未发现会阻断它们的因素。

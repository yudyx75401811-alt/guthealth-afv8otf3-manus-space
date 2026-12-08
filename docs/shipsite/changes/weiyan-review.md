# /weiyan 质量审查记录

- 审查对象：新增科普页「胃炎症状识别与就医指引」（路由 `/weiyan/`）
- 任务：task_a88ea2e880e347da98af（质量评审与验证），run #1（首次尝试的 scope 请求被运行时拒绝后，按恢复指示续作）
- 基准提交：74684fc96584（change 分支已集成 /weiyan 实现补丁与「互链回链与 sitemap lastModified」补丁）
- 审查方式：静态审查（内容完整性、互链、sitemap 逻辑、组件与注册路径）；未代跑构建与预览，`repository build` 为运行时必检项
- 程序说明：首轮曾申请读取 `content/changjing-zhunbei.json`，被运行时以 `agent_scope_request_not_readable` 拒绝；本次按恢复指示不再申请，相关回链以集成记录佐证，核对缺口在下文如实标注

## 结论

内容完整性、可读范围内的互链、sitemap lastModified 三项静态验证全部通过；但发现 1 处会阻断构建的语法缺陷（`components/native/registry.tsx`，见「阻断缺陷」一节）。该文件不在本任务可写范围，本审查未越权修复。该缺陷修复并重跑必检构建后，预期满足 Change 验收；修复前，必检项 `repository build` 预期失败（语法错误，静态可判定）。

## 内容完整性（Change 要求主题逐一核对）

`content/weiyan.json` 的 sections 与 Change 要求一一对应：

| 要求主题 | section id | 状态 |
| --- | --- | --- |
| 胃炎是什么与常见症状 | `what-is` ＋ `symptoms` | 通过 |
| 急性与慢性胃炎的区别 | `acute-vs-chronic` | 通过 |
| 什么情况必须就医 | `when-to-see-doctor` | 通过 |
| 医生可能做的检查（胃镜、幽门螺杆菌检测） | `tests` | 通过 |
| 饮食与生活注意 | `lifestyle` | 通过 |

- `symptoms` 下五个条目恰好覆盖 Change 点名的五类表现：上腹痛、腹胀、恶心与呕吐、反酸与烧心、食欲差与消瘦；每条均区分「普通版本」与「警示版本」，并写明就医升级条件。
- 另有 `faq` 引导段＋4 条 FAQ（上腹痛是否等于胃炎、癌变风险、自行长期买胃药、是否需要分餐），以及 `sources` 参考来源段（MedlinePlus 与 NHS 患者说明，标注 2026-12-08 读取，与「本页最近更新：2026-12-08」一致）。
- 正文为真实科普而非模板薄页：含可操作数字与分级（检测前抑酸药停 2 周、抗生素和铋剂停 4 周；普通症状持续超两周面诊；40 岁以上首发症状建议胃镜评估；呕血、黑便、咖啡渣样呕吐物立即急诊）。
- 署名与免责齐备：description 与正文均注明消化专科医师何亮署名核准、仅供科普不构成诊断；lifestyle 段含免责声明条目。
- 结构化数据为 WebPage ＋ FAQPage，两处 Question 均使用标准 `acceptedAnswer` 字段（沿用 youmenluoganjun 审查修复后的规范写法），可正常解析。

## 医学准确性核对要点

- 警示症状分层（出血、吞咽困难、不明原因消瘦、剧烈持续腹痛、发热伴腹痛按急症处理）与通行患者教育口径一致。
- 急性（诱因明确：饮酒、伤胃药物、不洁饮食、应激；多数数天缓解）与慢性（幽门螺杆菌长期感染为主；重在查因与随访）的区分准确，并给出可操作的判断口诀。
- 幽门螺杆菌检测口径与已上线的 `/youmenluoganjun` 页一致：呼气试验/粪便抗原确认现症感染、抽血抗体只提示既往感染；检测前停药要求两页数字一致，未发现矛盾表述。
- 胃镜定位（直视黏膜、可取活检、判断炎症程度并排除溃疡与肿瘤）准确；「先查菌还是先做胃镜」的顺序说明与 youmenluoganjun 页修订后的口径一致（胃镜评估先于用药）。
- 非阻断观察：FAQ「胃炎患者需要和别人分餐吗」答案以文字提及「幽门螺杆菌阳性怎么办一页」但未带链接；该页在 CTA 与正文均已有链接入口，可留待下次内容更新顺手补链。

## 链接完整性

新页出链（全部在 `content/weiyan.json` 内逐条核对）：

- 首页 `/`：CTA「了解胃肠道健康知识」。
- `/hongqi-zhengzhuang/`：CTA（primary）＋正文链接三处（symptoms 段「上腹痛」「食欲差与消瘦」、when-to-see-doctor 段）。
- `/youmenluoganjun/`：CTA「查出幽门螺杆菌阳性怎么办」＋正文链接两处（what-is 段「和幽门螺杆菌的关系」、tests 段）。
- `/changjing-zhunbei/`：tests 段正文链接（肠镜合并安排场景）。
- 另有 `/weijing-zhunbei/`（tests 段）与 `/mianzhen-qingdan/`（「就诊前做什么准备」条目）正文链接，属 Change 未要求的合理内链。

回链（本任务可读范围内逐条核对）：

- `content/home.json`：CTA「胃炎症状识别与就医指引」→ `/weiyan/`，成立。
- `content/youmenluoganjun.json`：`meaning` 段「感染后的常见表现」条目内 `[胃炎症状识别与就医指引](/weiyan/)`，与新页出链构成双向互链，成立。
- `content/hongqi-zhengzhuang.json`、`content/changjing-zhunbei.json`：不在本任务 Readable 范围，无法静态复核。佐证：owner 集成记录显示「互链回链与 sitemap lastModified」任务补丁（2 文件、2 处编辑，commit 71c692a14091）已解析、通过校验并集成进 change 分支。此缺口如实记录，最终以运行时验收为准。

## sitemap 与 lastModified

- `app/sitemap.ts` 对每条路由优先读取内容 JSON 的 `updatedAt` 作为 `lastModified`（代码注释明确 “never the build time”），无内容 `updatedAt` 时才回退路由契约的 `lastModified`。
- `content/weiyan.json` 记录 `"updatedAt": "2026-12-08"`，与 Change 阶梯日期、`sources` 段「本页最近更新：2026-12-08」三处一致：`/weiyan/` 的 sitemap 条目 `lastModified` 将为 `2026-12-08`，即内容最后修改日期而非构建时间，满足 Change 要求。
- sitemap 收录条件是路由存在且 `index !== false`；路由契约位于 `lib/site-config.ts`（超出可读范围）。沿用 youmenluoganjun 审查的三点交叉验证：registry 已注册 `"/weiyan/"` → `WeiyanPage`、内容 JSON 存在且字段齐全、组件可完整渲染，未发现矛盾。

## 组件与控制台报错风险

- `components/native/registry.tsx` 已 import 并注册 `WeiyanPage`。
- `components/native/WeiyanPage.tsx` 为纯服务端组件：无 `"use client"`、无事件处理器与副作用；渲染时对 `sections`、`faq`、`ctas` 均做空值兜底（`?? []`），列表 key 使用稳定的 id/href/question。页面自身不存在引出控制台报错的运行时路径。
- 「预览与线上可访问 /weiyan」的实测以运行时预览检查为准；静态层面（注册、内容、组件）未发现阻断访问的因素。

## 阻断缺陷（本轮发现；超出本任务可写范围，未修复）

`components/native/registry.tsx` 中 `"/yinsi/"` 一行以分号结尾：

```
  "/yinsi/": YinsiPage;
```

对象字面量成员必须以逗号分隔，此为语法错误，TypeScript/Next 构建解析必然失败，即必检项 `repository build` 预期因此失败。修复为单字符改动：

```
  "/yinsi/": YinsiPage,
```

该文件不在本任务 Writable 范围（本任务仅可写 `docs/shipsite/changes/weiyan-review.md`），本审查不越权改动；请由具有该文件写权限的实现任务应用上述修复（或运行时扩权后由本任务续作），再重跑必检构建。除此一处外，静态审查未发现其他会阻断构建或引出控制台报错的因素。

## 构建与控制台

- 本审查不代跑、不代报构建与质量检查结果；`build`/类型检查由运行时必检执行。如必检失败，应首先对照上文「阻断缺陷」一节定位。
- 除 registry 分隔符一处外，静态审查未发现其余阻断构建或引出控制台报错的因素。

## 备注

- 两个兄弟页回链的静态核对缺口已在「链接完整性」一节如实标注，不影响已验证项的结论。
- Change 说明阶梯首位候选「按词条命名的症状或检查名词」为模板占位词（ring 2 未开放、无真实搜索需求），按说明跳过；本页未做该词布局，符合预期。

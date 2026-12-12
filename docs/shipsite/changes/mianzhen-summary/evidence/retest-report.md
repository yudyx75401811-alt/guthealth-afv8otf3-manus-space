# 面诊摘要单修复 · 复测报告与证据索引

本报告归档在 `docs/shipsite/changes/mianzhen-summary/evidence/`，对应质量任务「在修复预览重跑失败检查并保存对照证据」。全部测试资料为标注「测试」的虚构串（见 `test-plan.md`），不含任何真实病史。撰写本报告的质量代理没有浏览器执行环境，浏览器回归由 ShipSite 运行时必检项执行：相关项在本报告如实标记为「阻塞（待运行时执行）」，不自行代报通过；执行后按 `test-plan.md` §六 命名回填证据，并更新第四节状态。

## 一、原失败检查标识

- 原失败版本：预览版 `ver_51a27ea7-f45`（变更说明明确以其为基准）。
- 该次失败的独立 check id 不在本任务可读范围内，以版本标识 `ver_51a27ea7-f45` 定位；复测范围即 `preview.md`「质量任务复测清单」1–4 项。
- 原失败项：
  1. 首页与就诊准备页的摘要单把示例内容（placeholder 文案）当作访客病史输出，未读取访客实际填写的表单值。
  2. 就诊准备页桌面布局中，打印、导出按钮与生成结果不在同一屏内。

## 二、修复预览版本

- 修复代码：变更分支 `shipsite/change-chg-485fac9b3d7942579a23-v1`；本任务快照为 pinned base `53c323687e209c72501860804bea7fa8d38a3c2b`，其中 `components/native/MianzhenSummary.tsx`、`components/native/MianzhenQingdanPage.tsx`、`components/native/mianzhen-summary.module.css` 已是修复后实现（静态核对见第三节）。
- 平台分配的修复预览版本号：待预览构建后按变更目录部署记录回填：`（待回填）`。
- 预览地址：`https://shipsite-site-prj-f1838f4fb2b4492c50f8c3d9-gut-preview.yudyx75401811.workers.dev`
- 入口一：首页站点根路径 `/`（`#mianzhen-summary` 区块）；入口二：就诊准备页 `/mianzhen-qingdan/`（依据 `HomePage.tsx` 的 CTA 链接与 `MianzhenQingdanPage.tsx` 文件头注释；如与导航实际链接不符，以导航为准）。
- 部署目标保持 `[env.preview]`，不触碰生产（沿用 `preview.md` 约束）。

## 三、静态源码核对（代码层证据，不替代浏览器必检项）

以下结论来自对本快照源码的阅读，只回答「代码是否仍会把示例当病史、是否具备同屏布局」，不回答「实测渲染是否同屏」。

1. 取值来源：`MianzhenSummary.tsx` 的 `handleSubmit` 用 `new FormData(event.currentTarget)` 读取提交时刻的表单值构造摘要字段；`FIELD_DEFS` 的示例文案只经输入框 `placeholder` 呈现，组件内注释明确「示例只用于 placeholder，不参与草稿、摘要或保存记录的取值」。原失败项①的根因已不在当前源码。
2. 再生成覆盖：每次提交整体 `setSheet({ fields, generatedAt })` 并同步 `setValues(...)`，结果不与旧值或示例合并。
3. 空栏输出：页面渲染与导出画布 `renderSummaryPng` 均为 `field.value ? field.value : '（未填写）'`；示例串不在任何取值路径上。
4. 打印确认与内容：`openPrint` 先弹「打印前的明文提示」，「继续打印」才走 `window.print()`；`@media print` 隐藏 `.noPrint`，确认后仅 `.printing .sheet`（当前生成摘要）进入打印件；「取消」仅关闭弹窗、不触发打印。
5. 导出确认与内容：`openExportImage` 用当前 `sheet.fields` 现场绘制 PNG；只有「确认并导出图片」锚点带 `download`；「取消」不产生下载。
6. 保存隐私确认：首次写本地存储前弹「保存前的明文提示」，「不保存，仅本次查看」不写入；本机存储不可用时明文提示，不伪造保存成功。
7. 桌面布局：`@media screen and (min-width: 72rem)` 将 `.prepHero` 分为两栏（1fr｜2.5fr），`.prepTool > [data-capability]` 再分为「表单｜输出」两栏且输出 `margin-top: 0`，就诊准备页桌面端输入区与结果同排；是否在 1440×900 内无滚动同屏五目标，须由浏览器按元素边界实测（第四节 #6）。

## 四、逐项复测状态与证据路径

浏览器回归列的「阻塞」= 待运行时必检项执行，非已通过；步骤见 `test-plan.md` 对应节。

| # | 复测项（关联原失败项/清单条目） | 代码层结论 | 浏览器回归 | 证据路径（归档于本目录） |
| --- | --- | --- | --- | --- |
| 1 | 原失败项①·首页：一轮填写生成逐字核对；改两栏再生成只显示新值；空栏无示例文字 | 通过（三.1–3） | 阻塞：待运行时执行（test-plan §二） | `home-round1-input-result.md`、`home-round2-input-result.md` |
| 2 | 原失败项①·就诊准备页：同上（资料与首页可区分） | 通过（三.1–3） | 阻塞：待运行时执行（test-plan §二） | `prep-round1-input-result.md`、`prep-round2-input-result.md` |
| 3 | 清单2·打印：取消不执行输出；确认后打印件仅含当前摘要 | 通过（三.4） | 阻塞：待运行时执行（test-plan §三） | `output-cancel-assertions.md`、`home-print-sample.pdf`、`prep-print-sample.pdf` |
| 4 | 清单2·导出：取消无下载；确认后图片逐字等于当前摘要 | 通过（三.5） | 阻塞：待运行时执行（test-plan §三） | `home-export-round2.png`、`prep-export-round2.png` |
| 5 | 清单2·既有隐私确认仍有效（保存/打印/导出弹窗与取消路径） | 通过（三.4–6） | 阻塞：待运行时执行（test-plan §二–三） | `output-cancel-assertions.md` |
| 6 | 原失败项②/清单3·就诊准备页 1440×900 生成后无额外滚动同屏五目标（输入区、生成按钮、结果、打印按钮、导出按钮） | 布局就绪（三.7），是否同屏须实测 | 阻塞：待运行时执行（test-plan §四） | `prep-desktop-1440x900-samescreen.png`、`prep-desktop-1440x900-bounds.json` |
| 7 | 清单3·手机端（390×844）两页填写、生成并可达两个输出按钮 | 常规文档流（无桌面媒体查询干预） | 阻塞：待运行时执行（test-plan §五） | `mobile-390x844-home.png`、`mobile-390x844-prep.png`、`mobile-check.md` |
| 8 | 两个预览入口可访问（HTTP 200，非 404 回退） | — | 阻塞：随预览部署验证记录 | 变更目录部署记录 |

## 五、阻塞与说明

- 「阻塞（待运行时执行）」的含义：本质量代理输出本报告时没有浏览器、截图与文件下载能力，这些检查不是「已通过」，而是待 ShipSite 运行时必检项执行；步骤、逐字预期与证据命名已备于 `test-plan.md`，执行后可直接回填第四节与本目录。
- 修复预览的平台版本号尚未产生，第二节留「待回填」；原失败的独立 check id 不在本任务可读范围，按 `preview.md` 以 `ver_51a27ea7-f45` 定位。
- 浏览器打印对话框属系统 UI、无法截图：打印证据以打印媒体渲染样本（emulated print 截图或 `page.pdf()`）为准，采集方式见 `test-plan.md` §三。
- 桌面 1440×900 同屏是本次复测最主要的待实测项：静态布局就绪，最终以元素边界数据与未滚动原始视口截图为准；测试值刻意保持一行以内，避免换行加压。
- 全程不使用真实病史；本任务只写入 `evidence/**`，未改任何页面代码，`preview.md` 不在可写范围内故未改动（其「修复预览版本」行由部署记录回填）。

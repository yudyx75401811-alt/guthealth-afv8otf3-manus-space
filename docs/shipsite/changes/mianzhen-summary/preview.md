# 面诊摘要单修复 · 仅预览核对记录

本文件供质量任务复测与部署核对使用。本次修复只发布到 preview 环境，不触碰生产 Worker、域名路由或数据库。

## 版本关系

- **原失败版本**：`ver_51a27ea7-f45`（以本文件所在 change 的预览版为准）。
- **基线（修复源）SHA**：`e281df3a4233248b60db49681e9a3b12ad71e381` —— 已包含修复任务的补丁（前序任务分支 `shipsite/task-42579a23-4db39250-a2`，Commit `7c12c8030415`，经 `shipsite/change-chg-485fac9b3d7942579a23-v1-on-1d575407` 集成）。该集成提交即本核对任务的固定基线。
- **修复预览版本标识**：以本次 preview 部署记录为准（部署时由 Cloudflare 版本元数据 `CF_VERSION_METADATA` 与 ShipSite 部署记录给出）；本文件记录的是部署目标与环境约束，复测时须以部署记录中的版本号回填核对。

## 原失败检查

- **检查标识**：`route-3:tool-loop-needs-scroll`（来自 `run_51a27ea7-f45-infra-qa`，见 `.shipsite/memory.md` Open issues，已见 2 次）。
- **失败内容**：在 1440×900 桌面视口生成摘要后，工具循环本身高约 991px（153–1144px），超过 900px 屏幕，任何滚动位置都无法完整同屏显示输入区、生成按钮、结果及打印/导出按钮；操作按钮落在首屏之下。
- **本次修复对应项**：就诊准备页桌面布局收紧，使生成后输入区、生成按钮、结果及打印/导出按钮在 1440×900 下同屏可见；同时两页摘要改为读取访客此刻填写的表单值（症状起止时间、加重缓解因素等），不再把示例内容当作访客病史；未填写的可选栏不混入示例。隐私确认与本机处理方式保持不变。

## 部署目标（仅 preview）

- **环境**：`preview`（`wrangler.toml` `[env.preview]`，`SHIPSITE_ENVIRONMENT = "preview"`）。
- **Worker 名**：`shipsite-site-prj-f1838f4fb2b4492c50f8c3d9-gut-preview`。
- **部署命令形状**（沿用仓库既有脚本，未改动）：`npm run build && npx wrangler deploy --env preview`。禁止使用 `--env production` 或默认（无 env）部署命令。
- **预期可访问地址**：`https://shipsite-site-prj-f1838f4fb2b4492c50f8c3d9-gut-preview.yudyx75401811.workers.dev/`（预览 `workers.dev` 子域与生产记录一致）。复测时以实际部署记录回填。

## 复测入口

- **首页**：`/` —— 含面诊摘要单工具面（生成后逐字显示所填的症状起止时间与加重缓解因素，重新生成只含新值，无旧值或示例文字）。
- **就诊准备页**：含同一面诊摘要单工具面及同屏的打印/导出按钮；具体路径以部署版本的导航为准，复测截图须保留两页的输入与结果对照，以及桌面 1440×900 同屏证据。

## 边界确认

- 仅部署 preview Worker；不改生产 Worker、不加域名路由（`weichangbaoweizhang.com` 相关 production routes 保持原样不生效）、不动 D1 数据库（preview 库 `gut-health-db-preview` 绑定照旧，无新迁移）。
- 不发布正式站；生产 Worker（`shipsite-site-prj-f1838f4fb2b4492c50f8c3d9-gut`）保持既有目标不变。
- 保留现有打印/导出前的首次隐私确认与本机处理方式，不改其他科普内容。

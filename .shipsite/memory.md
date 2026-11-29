# Site memory

<!-- site-memory/1 -->

What this site's agents (the engineer, its repairs, the designer and the maker) decided and learned, so a mistake fixed once stays fixed.
Every build, repair and design run reads it first. It is your file: edit, add or delete any line, and add sections of your own.
One line per entry: `- date · what — why: reason (from where)`.
An owner decision that relays your words reads `- date · intent — owner's words: "…" — examples, not rules: … — why: …`: your words kept verbatim, the intent in one sentence, and what you named only as an example.

## Owner decisions
_(none yet)_

## Never do
- 2026-11-28 · 三个工具的输入框字必须 16px、下拉/输入/按钮 ≥44px；每屏只有一枚实心按钮；朱红 #c22b2b 只许出现在「立即急诊」那一格和方标折角，绝不做按钮、链接或装饰。 — why: 手机 16px 以下会触发 iOS 自动缩放；实测 42px 的下拉低于 44px 触控下限；朱红一旦变成按钮色，红旗分级就退化成促销色。 (from run_2157570b-cbe-design)

## Product decisions
- 2026-11-29 · Maker chose build: 本版过 QA：1) 面诊摘要单「导出图片」修复 D02 导出流——保留「首次写入与导出前明文隐私提示」承诺，但弹窗不得挡死导出：弹窗开着时按「导出图片」必须先确认（保存到本机并生成 / 不保存，仅本次查看）或在确认后入队执行导出，「不保存，仅本次查看」之后导出必须真正触发图片下载；Chromium 与 WebKit 都 — why: 三个阻塞项全部是已建页面的工程缺陷，QA 也全部路由给 frontend：面诊摘要单的导出按钮被首存隐私弹窗遮挡（Chromium+WebKit 同根因），红旗页存在间歇停顿；上一轮的补面与署名修复已被 QA 确认成立（repair claims held，check-prep 死复选框判定为仪器误读不成立）。不需要动上游：PRD、文案、设计均未被本轮证据否定。 (from run_50e37d0b-98e)
- 2026-11-29 · 本轮 build 的四项验收基线：首页 / 必须同时有 [data-capability="hongqi-scan"]、[data-capability="mianzhen-summary"]、[data-capability="check-prep"] 三个可本地跑通的工具面（D02/D03 在首页测）；红旗结论必须随任一输入变更即时重算（不许只按按钮才算）；/mianzhen-qingdan/ 工具循环连同打印/导出按钮须在一屏 1 — why: run_c5371147-3c8 QA 全部阻塞项与 diff-1 缺失都源于这四条没在页面里兑现；PRD 与文案早已承诺，属构建缺口，不是上游改版。 (from run_c5371147-3c8-infra-qa)
- 2026-11-28 · 胃镜准备页与肠镜准备页共用 components/native/PrepPageLayout.tsx 是计划的设计（肠镜页图纸原话「气质同胃镜页，是同一张日程表换了一栏」），两页只差 defaultExam（胃镜/肠镜）与配图；不要当作「页面不同却共用一个布局」的违例去拆分。 — why: The no-shared-layout rule targets pages the design drew differently; the plan drew these two the same, so sharing is the approved composition. (from run_a5e8105a-f67)
- 2026-11-28 · 本站的设计方向是「晨间诊台」：满幅深青 #0e3b45 的诊台带 + 一张白纸工具卡 + 一条三级就医刻度带；朱红 #c22b2b 只给「立即急诊」和方标折角，绝不做按钮或装饰色；正文用思源黑体一个家族（Noto Sans SC 400/700），不用宋体。 — why: 首屏必须五秒内让人看出这是「勾六项就有三级结论」的自查，而不是文章或问诊页；三级刻度带是本站唯一的签名元素，它必须在工具结果、红旗页结论说明和检查清单进度里重复出现，任何改版都不能把它换成仪表盘或卡片墙。 (from run_2157570b-cbe-design)

## Open issues
- 2026-11-29 · manus.space→weichangbaoweizhang.com 的 copy 移交已 3 次入队（最新 2026-11-28 本 run 第 4 次尝试成功），文件里仍有 19 处旧域名，已判定版本与 main（9d572a3）暂含旧域名。下个 run 先 grep manus.space 确认 copy 修复已落地；落地后需一次新 build check 把域名修正纳入版本。 — why: content schema 节点在 mergeJsonLdGraph 里「页面自己的字段赢」，旧域名会盖住 NEXT_PUBLIC_SITE_URL 生成的正确节点；这是 copy owner 的文件，工程侧只能移交不能代改。 (from run_c5371147-3c8)
- 2026-11-29 · 仓库供给已完成：yudyx75401811-alt/guthealth-afv8otf3-manus-space（public）已建并绑定，默认分支 main 已推到通过判定的提交 9d572a3（run_c5371147-3c8-bc22）。不要再试建库或 report_repository 流程。 — why: 「Maker chose build：先解决仓库供给再编译判定」的决策已完全落地；本 run 用 1/10 build check 一次通过。 (from run_c5371147-3c8)
- 2026-11-29 · D1 占位 open issue 已解决并实测关闭：preview 库 gut-health-db-preview（bd8d049b-6fcd-40c6-bf35-c95240641437）、production 库 gut-health-db（51c5f342-c91f-4fa6-999e-23d34928ec02）已建，0001_contact_messages 已对两环境 --remote 应用；dev worker（--env  — why: 关闭 run_c5371147-3c8 的建库 open issue；wrangler deploy 不再因占位 id 失败，deploy agent 的命令（npm run build && npx wrangler deploy --env preview）已照原样跑通。 (from run_c5371147-3c8)

## Lessons
- 2026-11-29 · 首次保存隐私弹窗绝不能挡死本页后续动作：「导出图片」「打印」在弹窗开着时被按下，必须先经弹窗确认（保存到本机并生成 / 不保存，仅本次查看）再入队执行，而不是让按钮一直不可点——run_50e37d0b QA 因此在 Chromium 与 WebKit 都拿不到导出下载（D02 阻塞）。 — why: 隐私提示是产品承诺，但它盖住操作行等于把承诺的功能锁死；正确形状是「确认后继续/入队」，不是「遮住等手动关」。 (from run_50e37d0b-98e)
- 2026-11-29 · Scripting the site's tools: MianzhenSummary pops the P26 first-save privacy modal on 生成面诊摘要单 (settle it by clicking 保存到本机并生成 or 不保存，仅本次查看) before any later click; HongqiScan's six answers are <select data-tool-input="<it — why: Playwright runs in this repair stalled on the modal and clicked nonexistent radios; retests only passed once the real control shapes were used. (from run_2b3b6076-aac)
- 2026-11-29 · On this workspace's runner, *.workers.dev hosts are unreachable from curl (000) and the QA/browser pool (run_qa_checks, browse, recheck_item) is a shared pool that can refuse with site_browser_busy for a whole round — re — why: run_qa_checks failed twice and browse refused in run_c5371147's repair round on site_browser_busy; curl to the dev Worker returned 000 from the runner. All B1–B7 evidence had to come from local Playwright instead. (from run_2b3b6076-aac)
- 2026-11-29 · hand_off 偶发误拒「path, problem and change are all required」，与字段是否齐全无关（去掉 owner 再发会改报 owner 缺失，证明三字段已解析）；原样重发或改用与历史成功文本同形的纯 ASCII 措辞即可成功。 — why: 2026-11-28 同一移交 4 次尝试：前 3 次被误拒，第 4 次纯 ASCII、仿 t1.13/t2.25 形状的文本成功入队；别把它当成字段缺失去重写全部参数。 (from run_c5371147-3c8)
- 2026-11-28 · 供给死锁期间唯一可用的写入通道是 hand_off（copy owner 正常接收并排期修改）；github_api/report_repository/run_command/quick_check/verify_live 全被拒，run_build_check 只跑静态扫描但照常计预算（本 run 用掉 3/10）。 — why: 五次确认（turn 1/3/5）结论一致：copy 类缺陷走 hand_off，别再烧 github_api 调用或重复试探执行类工具。 (from run_c5371147-3c8)
- 2026-11-28 · On this imported site github_api/report_repository/run_command all refuse ("imported site: changed only through its Changes" / site_repository_missing) — no terminal and no GitHub access — but run_build_check now runs pl — why: The 2026-11-28 lesson recorded a total deadlock; retrying github_api/report_repository again this run (4 calls) confirmed those stay refused, while run_build_check answered — so do not burn turns re-proving github_api, and do plan around having no shell: no lo (from run_c5371147-3c8)
- 2026-11-28 · On this imported site, run_command/quick_check/run_build_check refuse with site_repository_missing while github_api refuses every call ("imported site: changed only through its Changes") — a provisioning deadlock no stag — why: Two engineer turns in run_a5e8105a-f67 (2026-11-28, site-engineer 19:00 and build-repair-agent 19:12) each burned all their rounds re-proving the same contradiction; the complete tree (11 pages, 3 tools, chrome fix included) never compiled or deployed for that (from run_a5e8105a-f67)
- 2026-11-28 · The platform's site_chrome_contract binds components/site/SiteChrome.tsx and is named every build round until it holds: SiteHeader must be a client component that calls usePathname for aria-current (props: config require — why: The 2026-11-28 build check failed on exactly these three rules; the client conversion is what satisfies "SiteHeader must call usePathname", and the local helper is the only way to keep the file's rule that a client component never value-imports lib/site-config (from run_a5e8105a-f67)
- 2026-11-28 · Long write_file calls were three times corrupted: the file was written as ~223 chars of "[read earlier in this turn and set aside…]" placeholder instead of the sent content. After every write_file, read the file back and — why: Three files in run_2157570b-cbe-build (MianzhenQingdanPage, WeijingZhunbeiPage, ChangjingZhunbeiPage, PrepPageLayout) were silently written as placeholders and had to be rewritten; a corrupted file registered to a route would fail the build at an unknown later (from run_a5e8105a-f67)

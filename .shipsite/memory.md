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
- 2026-11-28 · Maker chose build: Get this imported site's complete tree compiled, judged and deployed: first resolve the repository/working-copy provisioning (retry github_api GET /user → POST — why: The build check failed only on site_repository_missing: the complete site (11 pages, 3 tools, contact backend + migration, wrangler.toml) is written and self-verified, and the repair agent already fixed the one code finding (all three site_ (from run_a5e8105a-f67)
- 2026-11-28 · 胃镜准备页与肠镜准备页共用 components/native/PrepPageLayout.tsx 是计划的设计（肠镜页图纸原话「气质同胃镜页，是同一张日程表换了一栏」），两页只差 defaultExam（胃镜/肠镜）与配图；不要当作「页面不同却共用一个布局」的违例去拆分。 — why: The no-shared-layout rule targets pages the design drew differently; the plan drew these two the same, so sharing is the approved composition. (from run_a5e8105a-f67)
- 2026-11-28 · 本站的设计方向是「晨间诊台」：满幅深青 #0e3b45 的诊台带 + 一张白纸工具卡 + 一条三级就医刻度带；朱红 #c22b2b 只给「立即急诊」和方标折角，绝不做按钮或装饰色；正文用思源黑体一个家族（Noto Sans SC 400/700），不用宋体。 — why: 首屏必须五秒内让人看出这是「勾六项就有三级结论」的自查，而不是文章或问诊页；三级刻度带是本站唯一的签名元素，它必须在工具结果、红旗页结论说明和检查清单进度里重复出现，任何改版都不能把它换成仪表盘或卡片墙。 (from run_2157570b-cbe-design)

## Open issues
- 2026-11-28 · 站点域名仍指向 Manus 导入源：lib/site-config.json 的 domain 与 8 个 content 文件里 18 条 schema URL 写着 guthealth-afv8otf3.manus.space；已于 2026-11-28 hand_off 给 copy owner 改为 weichangbaoweizhang.com（由 [env.production.vars] NEXT_PUBLIC_SITE_ — why: content schema 节点在 mergeJsonLdGraph 里先加入且「页面自己的字段赢」，旧域名会盖住渲染器按 NEXT_PUBLIC_SITE_URL 生成的正确节点；下个 run 先确认移交已落地，未落地就再移交一次。 (from run_c5371147-3c8)
- 2026-11-28 · wrangler.toml 的两个 D1 绑定仍是全零占位 database_id：首次真部署前必须建库——npx wrangler d1 create gut-health-db-preview 与 gut-health-db，把真实 id 回填 wrangler.toml，再对 preview/production 各跑一次 d1 migrations apply（migrations/0001_contact_messages.s — why: 占位 id 会让任何 wrangler deploy 因找不到数据库而失败；本 run 终端被 site_repository_missing 拒绝，建库这一步只能等有 shell 时做（wrangler.toml 里有对应注释标记）。 (from run_c5371147-3c8)

## Lessons
- 2026-11-28 · 供给死锁期间唯一可用的写入通道是 hand_off（copy owner 正常接收并排期修改）；github_api/report_repository/run_command/quick_check/verify_live 全被拒，run_build_check 只跑静态扫描但照常计预算（本 run 用掉 3/10）。 — why: 五次确认（turn 1/3/5）结论一致：copy 类缺陷走 hand_off，别再烧 github_api 调用或重复试探执行类工具。 (from run_c5371147-3c8)
- 2026-11-28 · On this imported site github_api/report_repository/run_command all refuse ("imported site: changed only through its Changes" / site_repository_missing) — no terminal and no GitHub access — but run_build_check now runs pl — why: The 2026-11-28 lesson recorded a total deadlock; retrying github_api/report_repository again this run (4 calls) confirmed those stay refused, while run_build_check answered — so do not burn turns re-proving github_api, and do plan around having no shell: no lo (from run_c5371147-3c8)
- 2026-11-28 · On this imported site, run_command/quick_check/run_build_check refuse with site_repository_missing while github_api refuses every call ("imported site: changed only through its Changes") — a provisioning deadlock no stag — why: Two engineer turns in run_a5e8105a-f67 (2026-11-28, site-engineer 19:00 and build-repair-agent 19:12) each burned all their rounds re-proving the same contradiction; the complete tree (11 pages, 3 tools, chrome fix included) never compiled or deployed for that (from run_a5e8105a-f67)
- 2026-11-28 · The platform's site_chrome_contract binds components/site/SiteChrome.tsx and is named every build round until it holds: SiteHeader must be a client component that calls usePathname for aria-current (props: config require — why: The 2026-11-28 build check failed on exactly these three rules; the client conversion is what satisfies "SiteHeader must call usePathname", and the local helper is the only way to keep the file's rule that a client component never value-imports lib/site-config (from run_a5e8105a-f67)
- 2026-11-28 · Long write_file calls were three times corrupted: the file was written as ~223 chars of "[read earlier in this turn and set aside…]" placeholder instead of the sent content. After every write_file, read the file back and — why: Three files in run_2157570b-cbe-build (MianzhenQingdanPage, WeijingZhunbeiPage, ChangjingZhunbeiPage, PrepPageLayout) were silently written as placeholders and had to be rewritten; a corrupted file registered to a route would fail the build at an unknown later (from run_a5e8105a-f67)

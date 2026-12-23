# 增长日志（2026-12-19）：修复三个断链，外链 0/10

## 一、修复内容：三个断链

发布质量检查发现首页与科普页共三个断链，本轮全部修复。改动仅限 lib/site-config.json（路由登记）与 content/home.json（链接地址）两个数据文件，未改任何组件与渲染逻辑：

1. 「胃肠健康常识」（/changshi/）：页面组件与 content/changshi.json 早已就绪，但站点路由表漏登记，线上点击返回「页面不存在」。已在 lib/site-config.json 的 routes 中按现有条目格式登记 /changshi/，title、description 取自 content/changshi.json，canonical 为 /changshi/（带尾斜杠，线上绝对地址为 https://weichangbaoweizhang.com/changshi/）。
2. 「肠胃不好挂什么科」（/guake/）：与上一条同因。已按同一格式登记 /guake/ 路由，内容对应 content/guake.json，canonical 为 /guake/（线上绝对地址为 https://weichangbaoweizhang.com/guake/）。
3. 首页「胃食管反流症状：判断与就医节奏」链接：原指向 /guanshifanliu-zhengzhuang/，该地址线上不存在。已改为线上实际存在的 /weishiguan-fanliu/（胃食管反流症状识别与缓解专页）。

以上修复随本轮发布提交，待发布质量检查重跑通过后自动上线。

## 二、外链建设 0/10 的原因

今天外链确认数为 0/10，原因有两层：

1. 主因：发布被断链质量检查卡住。三个断链使本轮发布（含首页与科普页互链改动）无法通过质量检查、合并上线，外链要指向的落地页状态不确定，当天增长动作的铺量节奏被打断。
2. 次因：已提交但未获公开确认。今天已向 4 个目标站点提交外链请求，均尚无公开确认，按「已确认」口径仍计 0 条。

收录数据：Search Console 近 7 天展示 0、点击 0。

## 三、明天（2026-12-20）复查与推进计划

1. 链接复核：上线后核对 /changshi/、/guake/ 与首页胃食管反流链接（应为 /weishiguan-fanliu/）均返回 HTTP 200 且内容正确；再核对首页、红旗症状自查页、面诊清单页、胃镜准备页上「胃肠健康常识」「肠胃不好挂什么科」两个入口的互链完整。
2. 外链跟进：逐条确认今天已提交的 4 条外链是否公开可访问；48 小时内仍无确认的记录下来，必要时更换目标站点补提交，把确认数向 10 条推进。
3. 收录复查：复查 Search Console 展示/点击数据与两个新登记页面（/changshi/、/guake/）的收录情况；若仍未收录，通过站点地图与首页 CTA 内链加速发现。
4. 节奏：保持每天 1–2 条新提交，优先指向 /changshi/、/guake/ 与 /weishiguan-fanliu/ 三个内容页。

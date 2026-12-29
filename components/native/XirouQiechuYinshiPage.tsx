// /changshi/xirou-qiechu-yinshi/ — 直答型词条页：肠息肉切除后饮食。
// 与肠镜检查后饮食页（/changjing-yinshi/）、肠镜检查前准备页
// （/changjing-zhunbei/）互补不重名：本页只直答「息肉切除后多久能吃饭、
// 能吃什么、不能吃什么、什么情况提示出血要立即就医」这一件事。正文、
// 时间线、禁食清单、出血红旗与医师署名全部来自
// content/xirou-qiechu-yinshi.json（catch-all 页按 contentKey 读入后经
// content prop 传入）。唯一例外是页尾「相关阅读」块：指向直答词条
// /changshi/changshi-chifan/ 的互链链接按互链任务要求写在本组件内
// （对方词条页的速读入口已指向本页，两页互为相关阅读）。版式沿用
// ChangshiJinshiPage 的栏目约定：band 头部 +
// read-col 阅读栏 + steps-list 时间线 + flag-band 红旗带 + 常见问题，纯
// 服务端渲染，无客户端脚本。
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { RichText } from "../../lib/rich-text";
import HongqiScan from "./HongqiScan";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";

export default function XirouQiechuYinshiPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const sections = content.sections ?? [];
  const faq = content.faq ?? [];
  // 医师署名：内容 JSON 的 reviewedBy 字段（本站署名医师：消化专科何亮），
  // 随正文一起保留，页面尾部可见渲染。
  const reviewedBy = (content as { reviewedBy?: string }).reviewedBy;
  return (
    <>
      <SiteHeader config={config} routePath={route.path} />
      <main id="main">
        <div className="band">
          <div className="container">
            <div className="band-grid">
              <div className="lead-col">
                <h1>{content.h1}</h1>
                <p className="band-lede"><RichText text={content.heroText} /></p>
                <ul className="link-row" aria-label={t.ariaQuickLinks}>
                  {(content.ctas ?? []).map((cta) => (
                    <li key={cta.href}>
                      <a className="link-quiet" href={cta.href}>{cta.label}</a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
        {sections.map((section, index) => (
          <section
            className={index % 2 === 1 ? "section section--tint" : "section"}
            id={section.id}
            key={section.id}
          >
            <div className="container">
              <div className="read-col">
                {section.id === "red-flags" ? (
                  <div className="flag-band">
                    <h2>{section.title}</h2>
                    <RichText text={section.body} />
                    {/* 出血就医红旗接本站红旗症状自查本地工具（HongqiScan）:
                        六项「有／没有」在浏览器本地对照，给出立即急诊／尽快
                        就诊消化科／可安排常规门诊三级就医层级；只在内存计算，
                        不上传、刷新即清空。沿用 case-wrap 既有版式。 */}
                    <div className="case-wrap">
                      <HongqiScan />
                    </div>
                    {(section.items ?? []).length ? (
                      <div className="stack">
                        {(section.items ?? []).map((item) => (
                          <div className="stack-item" key={item.title}>
                            <h3>{item.title}</h3>
                            <p><RichText text={item.body} /></p>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                ) : (
                  <>
                    <h2>{section.title}</h2>
                    <p><RichText text={section.body ?? ""} /></p>
                    {(section.steps ?? []).length ? (
                      <ol className="steps-list">
                        {(section.steps ?? []).map((step) => (
                          <li key={step.title}>
                            <strong>{step.title}</strong>
                            <RichText text={step.body} />
                          </li>
                        ))}
                      </ol>
                    ) : null}
                    {(section.items ?? []).length ? (
                      <div className="stack">
                        {(section.items ?? []).map((item) => (
                          <div className="stack-item" key={item.title}>
                            <h3>{item.title}</h3>
                            <p><RichText text={item.body} /></p>
                          </div>
                        ))}
                      </div>
                    ) : null}
                    {section.id === "faq" ? (
                      <div className="faq-list">
                        {faq.map((item) => (
                          <div className="faq-item" key={item.question}>
                            <h3>{item.question}</h3>
                            <p><RichText text={item.answer} /></p>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </>
                )}
              </div>
            </div>
          </section>
        ))}
        {/* 相关阅读：与直答词条「肠息肉切除后多久能吃饭」双向互链——对方页
            的速读入口已指向本页，本块回指对方；链接按互链任务要求写在本
            组件内（内容 JSON 不在本任务可写范围），沿用 read-col 既有版式，
            不新增样式、不改路由与统计埋点。 */}
        <section className="section" id="related-reading">
          <div className="container read-col">
            <h2>相关阅读</h2>
            <p>
              只想知道「切除后多久能吃饭、按什么节奏从流食过渡回普食」？见直答词条
              <a href="/changshi/changshi-chifan/">肠息肉切除后多久能吃饭</a>
              ：术后禁食 6–24 小时后的分日过渡表、忌口要点与就医警示，与本页互补不重复。
            </p>
          </div>
        </section>
        {reviewedBy ? (
          <section className="section" id="reviewed-by">
            <div className="container read-col">
              <p className="case-note">{reviewedBy}；内容仅供健康科普，不构成诊断或治疗建议。</p>
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter config={config} routePath={route.path} />
    </>
  );
}

// /hongqi-zhengzhuang/ — 红旗症状自查页：晨间诊台带里的自查卡（H1 之后只保留
// 一句短提示，快捷链接与导语移到卡下方）+ 六条红旗条目释义 + 三级结论去向卡
// + 专名小节（红旗自查问答、本页参考来源与更新日期、表现对照、黑便辨析等），
// 全部小节按 content JSON 的记录顺序渲染。
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import HongqiScan from "./HongqiScan";
import { RichText } from "../../lib/rich-text";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";
import PageUpdated from "./PageUpdated";

export default function HongqiZhengzhuangPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const sections = content.sections ?? [];
  const faq = content.faq ?? [];
  return (
    <>
      <SiteHeader config={config} routePath={route.path} />
      <main id="main">
        <div className="band">
          <div className="container">
            <div className="band-grid">
              <div className="lead-col">
                <h1>{content.h1}</h1>
                <p className="band-lede">
                  浏览器本地红旗症状自查：在下方逐项勾选六条警示条目，即时得出三级就医结论，不上传任何信息。
                </p>
                <PageUpdated date={content.dateModified} />
              </div>
              <div className="case-wrap">
                <HongqiScan t={t} />
              </div>
            </div>
            <ul className="link-row" aria-label={t.ariaQuickLinks}>
              {(content.ctas ?? []).map((cta) => (
                <li key={cta.href}>
                  <a className="link-quiet" href={cta.href}>{cta.label}</a>
                </li>
              ))}
            </ul>
            <p className="band-lede"><RichText text={content.heroText} /></p>
          </div>
        </div>

        {sections.map((section) => {
          if (section.id === "tool") {
            return (
              <section className="section" id={section.id} key={section.id}>
                <div className="container">
                  <div className="read-col">
                    <h2>{section.title}</h2>
                    <p><RichText text={section.body ?? ""} /></p>
                  </div>
                </div>
              </section>
            );
          }
          if (section.id === "hongqi-list") {
            return (
              <section className="section section--tint" id={section.id} key={section.id}>
                <div className="container two-col">
                  <div className="prose">
                    <h2>{section.title}</h2>
                    <p><RichText text={section.body ?? ""} /></p>
                    <div className="stack">
                      {(section.items ?? []).map((item) => (
                        <div className="stack-item" key={item.title}>
                          <h3>{item.title}</h3>
                          <p><RichText text={item.body} /></p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <figure className="media media--fit">
                    <img src="/images/hongqi-dengdai.png" alt={t.hongqiListAlt} loading="lazy" />
                    <figcaption>{t.hongqiListCaption}</figcaption>
                  </figure>
                </div>
              </section>
            );
          }
          if (section.id === "care-path") {
            return (
              <section className="section" id={section.id} key={section.id}>
                <div className="container">
                  <div className="read-col">
                    <h2>{section.title}</h2>
                    <p><RichText text={section.body ?? ""} /></p>
                    <div className="steps">
                      {(section.items ?? []).map((item, index) => {
                        const level = 3 - index;
                        return (
                          <div className="card step-card" key={item.title}>
                            <div className="scale scale--card" aria-hidden="true">
                              <span data-fill={level === 1 ? 1 : undefined} />
                              <span data-fill={level === 2 ? 2 : undefined} />
                              <span data-fill={level === 3 ? 3 : undefined} />
                            </div>
                            <h3 className={item.title === "立即急诊" ? "lv3" : undefined}>{item.title}</h3>
                            <p><RichText text={item.body} /></p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </section>
            );
          }
          if (section.id === "closing") {
            return (
              <section className="section" id={section.id} key={section.id}>
                <div className="container prose closing">
                  <p><RichText text={section.body ?? ""} /></p>
                  <a className="btn btn-primary" href={section.cta?.href ?? "#tool"}>
                    {section.cta?.label ?? "查看就医结论"}
                  </a>
                </div>
              </section>
            );
          }
          if (section.id === "faq") {
            return (
              <section className="section" id={section.id} key={section.id}>
                <div className="container">
                  <div className="read-col">
                    <h2>{section.title}</h2>
                    <p><RichText text={section.body ?? ""} /></p>
                    <div className="faq-list">
                      {faq.map((item) => (
                        <div className="faq-item" key={item.question}>
                          <h3>{item.question}</h3>
                          <p><RichText text={item.answer} /></p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            );
          }
          return (
            <section className="section" id={section.id} key={section.id}>
              <div className="container">
                <div className="read-col">
                  <h2>{section.title}</h2>
                  <p><RichText text={section.body ?? ""} /></p>
                  {(section.items ?? []).length > 0 && (
                    <div className="stack">
                      {(section.items ?? []).map((item) => (
                        <div className="stack-item" key={item.title}>
                          <h3>{item.title}</h3>
                          <p><RichText text={item.body} /></p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </section>
          );
        })}
      </main>
      <SiteFooter config={config} routePath={route.path} />
    </>
  );
}

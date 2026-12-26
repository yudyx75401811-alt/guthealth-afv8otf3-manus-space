// /hongqi-zhengzhuang/ — 红旗症状自查页：晨间诊台带里的自查卡 + 六条红旗条目释义
// + 红旗页专属问答 + 本页参考来源 + 表现对照／黑便易混淆辨析／鲜红便血处置／
// 服抗凝药人群等专名小节 + 三级结论去向卡（每张顶上一段迷你刻度带，只填落点那格）。
// 版式契约：自查工具保持首屏，H1 之后只跟一句短提示；六项输入在 320×568
// 与桌面端都完整可见；三级结论渲染在工具下方；小节按内容数组的记录顺序
// 渲染，不再出现与其他页同名的「常见问题」模板列。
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
                  在下方工具逐项勾选六条警示条目，即时得出急诊、尽快就诊消化科、常规门诊三级结论。
                </p>
                <ul className="link-row" aria-label={t.ariaQuickLinks}>
                  {(content.ctas ?? []).map((cta) => (
                    <li key={cta.href}>
                      <a className="link-quiet" href={cta.href}>{cta.label}</a>
                    </li>
                  ))}
                </ul>
                <PageUpdated date={content.dateModified} />
              </div>
              <div className="case-wrap">
                <HongqiScan t={t} />
              </div>
            </div>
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
          // 红旗页专属问答：小节标题取自本页内容数组（专名），问答条目来自
          // content.faq；不再使用与其他页同名的「常见问题」模板标题。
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
          // 其余专名小节（本页参考来源、表现对照、黑便易混淆辨析、鲜红便血
          // 处置、服抗凝药人群、复发重新自查）：按内容数组的记录顺序原样
          // 渲染；带条目的小节以 stack 列出，层级保持 h2 小节、h3 条目。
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

// /gengxin/ — 更新记录：上半（首办范围要点卡 | 更新原则，浅底并列）→
// 下半（计划）→ 常见问题。章节按数组顺序渲染，FAQ 在最后。
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { RichText } from "../../lib/rich-text";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";

const TINT_IDS = new Set(["gengxin-yuanze"]);
const LATE_IDS = new Set(["jihua"]);

export default function GengxinPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const sections = content.sections ?? [];
  const early = sections.filter((s) => !TINT_IDS.has(s.id) && !LATE_IDS.has(s.id));
  const tint = sections.filter((s) => TINT_IDS.has(s.id));
  const late = sections.filter((s) => LATE_IDS.has(s.id));
  const faq = content.faq ?? [];

  return (
    <>
      <SiteHeader config={config} routePath={route.path} />
      <main id="main">
        <div className="page-head">
          <div className="container read-col">
            <h1>{content.h1}</h1>
            {content.heroText ? <p className="band-lede"><RichText text={content.heroText} /></p> : null}
          </div>
        </div>
        {early.map((section) => (
          <div className="section" id={section.id} key={section.id}>
            <div className="container">
              <div className="read-col">
                <h2>{section.title}</h2>
                {section.body ? <p><RichText text={section.body} /></p> : null}
              </div>
              {section.items ? (
                <div className="cards">
                  {section.items.map((item) => (
                    <div className="card step-card" key={item.title}>
                      <h3>{item.title}</h3>
                      <p><RichText text={item.body} /></p>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        ))}
        {tint.map((section) => (
          <div className="section section--tint" id={section.id} key={section.id}>
            <div className="container">
              <div className="read-col">
                <h2>{section.title}</h2>
                {section.body ? <p><RichText text={section.body} /></p> : null}
              </div>
              {section.items ? (
                <div className="stack">
                  {section.items.map((item) => (
                    <div className="step-card" key={item.title}>
                      <h3>{item.title}</h3>
                      <p><RichText text={item.body} /></p>
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        ))}
        {late.map((section) => (
          <div className="section" id={section.id} key={section.id}>
            <div className="container read-col prose">
              <h2>{section.title}</h2>
              {section.body ? <p><RichText text={section.body} /></p> : null}
              {section.items ? (
                <ul className="steps-list">
                  {section.items.map((item) => (
                    <li key={item.title}>
                      <strong>{item.title}</strong>
                      <span><RichText text={item.body} /></span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
          </div>
        ))}
        {faq.length > 0 ? (
          <div className="section section--tint">
            <div className="container read-col">
              <h2>{t.faqTitle}</h2>
              <dl className="faq-list">
                {faq.map((item) => (
                  <div className="faq-item" key={item.question}>
                    <dt>{item.question}</dt>
                    <dd><RichText text={item.answer} /></dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        ) : null}
      </main>
      <SiteFooter config={config} routePath={route.path} />
    </>
  );
}

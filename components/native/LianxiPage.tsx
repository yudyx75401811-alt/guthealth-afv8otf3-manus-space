// /lianxi/ — 联系我们：留言、纠错与隐私请求。
// 晨间诊台的站务版：深青带左栏放导语与快捷链接，右栏是白纸留言卡；
// 下面按 content 顺序：能写什么（卡片）、不协助什么（浅底）、
// 如何提高回复效率（编号步骤）、回复范围（阅读栏）。
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import ContactForm from "../site/ContactForm";
import { RichText } from "../../lib/rich-text";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";
import PageUpdated from "./PageUpdated";

export default function LianxiPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const sections = content.sections ?? [];

  const renderSection = (section: (typeof sections)[number]) => {
    if (section.id === "xie-shenme") {
      return (
        <section className="section" id={section.id} key={section.id} aria-labelledby={`${section.id}-heading`}>
          <div className="container prose">
            <h2 id={`${section.id}-heading`}>{section.title}</h2>
            {section.body ? <p><RichText text={section.body} /></p> : null}
            {section.items && (
              <div className="cards">
                {section.items.map((item) => (
                  <div className="card" key={item.title}>
                    <h3>{item.title}</h3>
                    <p><RichText text={item.body} /></p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      );
    }
    if (section.id === "wufa-xiezhu") {
      return (
        <section className="section section--tint" id={section.id} key={section.id} aria-labelledby={`${section.id}-heading`}>
          <div className="container read-col">
            <h2 id={`${section.id}-heading`}>{section.title}</h2>
            {section.body ? <p><RichText text={section.body} /></p> : null}
            {section.items && (
              <div className="stack">
                {section.items.map((item) => (
                  <div key={item.title}>
                    <h3>{item.title}</h3>
                    <p><RichText text={item.body} /></p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      );
    }
    if (section.id === "ruhe-xiaolu") {
      return (
        <section className="section" id={section.id} key={section.id} aria-labelledby={`${section.id}-heading`}>
          <div className="container read-col">
            <h2 id={`${section.id}-heading`}>{section.title}</h2>
            {section.body ? <p><RichText text={section.body} /></p> : null}
            {section.steps && (
              <ol className="steps-list">
                {section.steps.map((step) => (
                  <li key={step.title}>
                    <strong>{step.title}</strong>
                    <span> — <RichText text={step.body} /></span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </section>
      );
    }
    return (
      <section className="section" id={section.id} key={section.id} aria-labelledby={`${section.id}-heading`}>
        <div className="container read-col prose">
          <h2 id={`${section.id}-heading`}>{section.title}</h2>
          {section.body ? <p><RichText text={section.body} /></p> : null}
        </div>
      </section>
    );
  };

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
                <PageUpdated date={content.dateModified} />
              </div>
              <div className="case-wrap case-wrap case-wrap--wide">
                <ContactForm t={t} defaultPage="/lianxi/" />
              </div>
            </div>
          </div>
        </div>
        {sections.map(renderSection)}
      </main>
      <SiteFooter config={config} routePath={route.path} />
    </>
  );
}

// /contact/ — 平台标准联系页：表单在首屏右侧可用，旁边一列写清三条边界。
// 与 /lianxi/（留言与纠错中心）不同：这页更短，只回答「现在就有一条站务
// 消息要发」的访客——表单 + 适合写的事 + 无法协助的事。
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import ContactForm from "../site/ContactForm";
import { RichText } from "../../lib/rich-text";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";

export default function ContactPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const sections = content.sections ?? [];

  const renderSection = (section: (typeof sections)[number]) => {
    if (section.id === "shihexie") {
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
    return (
      <section className="section section--tint" id={section.id} key={section.id} aria-labelledby={`${section.id}-heading`}>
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
                      <a className="link-quiet" href={cta.href}>
                        {cta.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="case-wrap case-wrap case-wrap--wide">
                <ContactForm t={t} defaultPage="/contact/" />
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

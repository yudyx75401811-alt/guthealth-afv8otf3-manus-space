// The home page: the 晨间诊台 first screen — a full-width dark-teal band with
// the approved hero copy, the hongqi self-check on its white paper card, then
// the intro and FAQ rows, each paired with one photo from the clinic world.
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import CheckPrep from "./CheckPrep";
import HongqiScan from "./HongqiScan";
import MianzhenSummary from "./MianzhenSummary";
import PageUpdated from "./PageUpdated";
import { RichText } from "../../lib/rich-text";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";

export default function HomePage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const ctas = content.ctas ?? [];
  const faq = content.faq ?? [];
  return (
    <>
      <SiteHeader config={config} routePath={route.path} />
      <main id="main" className="page-home">
        <div className="band">
          <div className="container">
            <div className="band-grid">
              <div className="lead-col">
                <h1>{content.h1}</h1>
                <p className="band-lede"><RichText text={content.heroText} /></p>
                <div className="case-wrap" id="tool">
                  <HongqiScan />
                </div>
                <p className="case-note">{t.disclaimerShort}</p>
                <ul className="link-row" aria-label={t.ariaQuickLinks}>
                  {ctas.map((cta) => (
                    <li key={cta.href}>
                      <a className="link-quiet" href={cta.href}>
                        {cta.label}
                      </a>
                    </li>
                  ))}
                </ul>
                <PageUpdated date={content.dateModified} />
              </div>
              <figure className="media">
                <img src="/images/shouye-dengji.png" alt={t.homeHeroAlt} loading="eager" />
                <figcaption>{t.homeHeroCaption}</figcaption>
              </figure>
            </div>
          </div>
        </div>
        {(content.sections ?? []).map((section) => {
          if (section.id === "intro") {
            return (
              <section className="section" key={section.id} id={section.id}>
                <div className="container two-col">
                  <div className="prose">
                    <h2>{section.title}</h2>
                    <p>
                      <RichText text={section.body ?? ""} />
                    </p>
                    {section.items ? (
                      <div className="cards">
                        {section.items.map((item) => (
                          <div className="card" key={item.title}>
                            <h3>{item.title}</h3>
                            <p>
                              <RichText text={item.body} />
                            </p>
                          </div>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <figure className="media">
                    <img src="/images/zhensuo-jiaoliu.png" alt={t.homeIntroAlt} loading="lazy" />
                    <figcaption>{t.homeIntroCaption}</figcaption>
                  </figure>
                </div>
              </section>
            );
          }
          if (section.id === "mianzhen-tool") {
            return (
              <section className="section" key={section.id} id={section.id}>
                <div className="container">
                  <div className="read-col">
                    <h2>{section.title}</h2>
                    <p>
                      <RichText text={section.body ?? ""} />
                    </p>
                  </div>
                  <div className="mx-auto w-full max-w-3xl">
                    <MianzhenSummary brandName={config.brandName} />
                  </div>
                </div>
              </section>
            );
          }
          if (section.id === "checkprep-tool") {
            return (
              <section className="section" key={section.id} id={section.id}>
                <div className="container">
                  <div className="read-col">
                    <h2>{section.title}</h2>
                    <p>
                      <RichText text={section.body ?? ""} />
                    </p>
                  </div>
                  <div className="mx-auto w-full max-w-3xl">
                    <CheckPrep t={t} />
                  </div>
                </div>
              </section>
            );
          }
          if (section.id === "faq") {
            return (
              <section className="section" key={section.id} id={section.id}>
                <div className="container two-col">
                  <div className="prose">
                    <h2>{section.title}</h2>
                    {section.body ? (
                      <p>
                        <RichText text={section.body} />
                      </p>
                    ) : null}
                    <div className="faq-list">
                      {faq.map((item) => (
                        <div className="faq-item" key={item.question}>
                          <h3>{item.question}</h3>
                          <p>
                            <RichText text={item.answer} />
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <figure className="media">
                    <img src="/images/zoulang.png" alt={t.homeFaqAlt} loading="lazy" />
                    <figcaption>{t.homeFaqCaption}</figcaption>
                  </figure>
                </div>
              </section>
            );
          }
          if (section.id === "closing") {
            // 页末收尾：一行话加一枚回到本页工具的动作，让被页面说服的访客
            // 从原地开始用工具，而不是跳去别的页面。
            return (
              <section className="section" key={section.id} id={section.id}>
                <div className="container prose">
                  <h2>{section.title}</h2>
                  <p>
                    <RichText text={section.body ?? ""} />
                  </p>
                  <a className="btn btn-primary" href="#tool">
                    查看就医结论
                  </a>
                </div>
              </section>
            );
          }
          return (
            <section className="section" key={section.id} id={section.id}>
              <div className="container prose">
                <h2>{section.title}</h2>
                <p>
                  <RichText text={section.body ?? ""} />
                </p>
              </div>
            </section>
          );
        })}
      </main>
      <SiteFooter config={config} routePath={route.path} />
    </>
  );
}

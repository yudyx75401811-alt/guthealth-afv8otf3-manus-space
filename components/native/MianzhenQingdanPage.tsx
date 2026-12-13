// /mianzhen-qingdan/ — 面诊问题清单与面诊摘要单工具页。
// hero 通栏在上、面诊摘要单工具通栏在下（工具面板内部桌面端表单在左、摘要单在右，
// 输入区、生成按钮、结果与打印／导出同屏；手机端上下自然顺序），下面是
// 清单指南（7 | 照片 5）、就诊路径与常见问题（8 | 4）。文案全部来自 content/mianzhen-qingdan.json；
// 冻结散文（heroText、步骤正文等）一律经 RichText 渲染，行内 [label](/path/) 链接
// 输出为真实 <a>，绝不把方括号原文打印成可见文字。
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import MianzhenSummary from "./MianzhenSummary";
import { RichText } from "../../lib/rich-text";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";
import type { ReactNode } from "react";

export default function MianzhenQingdanPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);

  const sectionById = (id: string): ReactNode => {
    const section = (content.sections ?? []).find((s) => s.id === id);
    if (!section) return null;
    switch (id) {
      case "tool":
        return (
          <section className="section" id="tool" key={id}>
            <div className="container read-col">
              <h2>{section.title}</h2>
              <p><RichText text={section.body ?? ""} /></p>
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
      case "checklist-guide":
        return (
          <section className="section section--tint" id="checklist-guide" key={id}>
            <div className="container two-col">
              <div className="prose">
                <h2>{section.title}</h2>
                <p><RichText text={section.body ?? ""} /></p>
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
              <figure className="media">
                <img src="/images/mianzhen-biji.png" alt={t.mzListAlt} loading="lazy" />
                <figcaption>{t.mzListCaption}</figcaption>
              </figure>
            </div>
          </section>
        );
      case "care-path":
        return (
          <section className="section" id="care-path" key={id}>
            <div className="container two-col two-col--wide">
              <div className="prose">
                <h2>{section.title}</h2>
                <p><RichText text={section.body ?? ""} /></p>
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
              <div className="faq-col">
                <h2>{t.faqTitle}</h2>
                {(content.faq ?? []).map((item) => (
                  <div className="faq-item" key={item.question}>
                    <h3>{item.question}</h3>
                    <p><RichText text={item.answer} /></p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        );
      default:
        return (
          <section className="section" id={id} key={id}>
            <div className="container read-col">
              <h2>{section.title}</h2>
              <p><RichText text={section.body ?? ""} /></p>
            </div>
          </section>
        );
    }
  };

  return (
    <>
      <SiteHeader config={config} routePath={route.path} />
      <main id="main">
        <div className="band">
          <div className="container">
            {/* 就诊准备页桌面布局：hero 通栏在上、工具通栏在下；工具面板内部
                lg 起表单在左、摘要单在右，打印和导出按钮紧邻结果，1440×900
                下输入区、生成按钮、结果与两个输出按钮同屏。手机端保持上下
                自然阅读与操作顺序。 */}
            <div className="grid gap-6">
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
              <div className="case-wrap case-wrap--wide">
                <MianzhenSummary brandName={config.brandName} layoutWide />
              </div>
            </div>
          </div>
        </div>
        {(content.sections ?? []).map((section) => sectionById(section.id))}
      </main>
      <SiteFooter config={config} routePath={route.path} />
    </>
  );
}

// 肠镜检查后饮食 (/changjing-yinshi/): a direct-answer reference page — no
// prep tool on it. The band answers 「检查后多久能吃饭」 in its first breath,
// then a day-by-day diet timeline, a 普通/无痛/活检 branch section, a red-flag
// band and the FAQ render from content/changjing-yinshi.json in array order.
// Frozen prose goes through RichText so inline links survive; structure
// mirrors PrepPageLayout's band + reading sections without CheckPrep.
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { RichText } from "../../lib/rich-text";
import { uiStringsFor } from "../../lib/ui-strings";
import type { PageSection } from "../../lib/content";
import type { NativeRouteProps } from "./registry";
import type { ReactNode } from "react";

export default function ChangjingYinshiPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const sections = content.sections ?? [];
  const faq = content.faq ?? [];

  // 页面级入口（互跳回准备清单与常识栏目）作安静链接排在导语下。
  const ctas = content.ctas ?? [];
  const ctaRow =
    ctas.length > 0 ? (
      <nav className="link-row" aria-label={t.ariaQuickLinks}>
        {ctas.map((cta) => (
          <a key={`${cta.href}-${cta.label}`} className="link-quiet" href={cta.href}>
            {cta.label}
          </a>
        ))}
      </nav>
    ) : null;

  // 每类区块一种处理；渲染顺序完全跟随 content.sections 数组。
  const renderSection = (s: PageSection): ReactNode => {
    switch (s.id) {
      // 直答块：浅一层底色，居中阅读栏。
      case "answer-first":
        return (
          <section className="section section--tint" id={s.id} key={s.id}>
            <div className="container read-col">
              <h2>{s.title}</h2>
              <RichText text={s.body} />
              <Stack items={s.items} />
            </div>
          </section>
        );

      // 逐日时间线：编号列表，与准备页的 prep-steps 同款样式。
      case "day-timeline":
        return (
          <section className="section" id={s.id} key={s.id}>
            <div className="container read-col">
              <h2>{s.title}</h2>
              <RichText text={s.body} />
              <ol className="steps-list">
                {(s.steps ?? []).map((step) => (
                  <li key={step.title}>
                    <strong>{step.title}</strong>
                    <RichText text={step.body} />
                  </li>
                ))}
              </ol>
              {/* 词条互链：息肉切除后的直答词条入口，与 JSON 正文同走 RichText 内联链接。 */}
              <p>
                <RichText text="做了息肉切除的人，恢复节奏整体更保守：切除后多久能吃饭、能吃什么、忌口清单与出血就医红旗，见词条[肠息肉切除后饮食](/changshi/xirou-qiechu-yinshi/)。" />
              </p>
            </div>
          </section>
        );

      // 页尾问答：标题、引语与页面级 faq 问答对。
      case "faq":
        return (
          <section className="section section--tint" id={s.id} key={s.id}>
            <div className="container read-col">
              <h2>{s.title}</h2>
              <RichText text={s.body} />
              {faq.length > 0 ? (
                <div className="faq-list">
                  {faq.map((item) => (
                    <div className="faq-item" key={item.question}>
                      <h3>{item.question}</h3>
                      <RichText text={item.answer} />
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </section>
        );

      // 分支、红旗、来源等：标题+正文+条目的常规阅读分节。
      default:
        return (
          <section className="section" id={s.id} key={s.id}>
            <div className="container read-col">
              <h2>{s.title}</h2>
              <RichText text={s.body} />
              <Stack items={s.items} />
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
            <h1>{content.h1}</h1>
            <p className="band-lede">
              <RichText text={content.heroText} />
            </p>
            {ctaRow}
            <p className="case-note">{t.disclaimerShort}</p>
          </div>
        </div>
        {sections.map((s) => renderSection(s))}
      </main>
      <SiteFooter config={config} routePath={route.path} />
    </>
  );
}

function Stack({ items }: { items?: PageSection["items"] }): ReactNode {
  if (!items || items.length === 0) return null;
  return (
    <div className="stack">
      {items.map((item) => (
        <div key={item.title}>
          <h3>{item.title}</h3>
          <RichText text={item.body} />
        </div>
      ))}
    </div>
  );
}

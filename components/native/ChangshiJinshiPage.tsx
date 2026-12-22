// /changshi/jinshijinshui/ — 直答型词条页：胃镜检查前禁食禁水时间。
// 复用 ChangshiPage 的栏目样式约定（band + section + read-col），文案全部
// 来自 content/changshi-jinshi.json：首屏 lede 直接给出可执行的答案（禁食、
// 禁水各需多久），正文展开检查前的准备细节与就医提醒，末尾是常见问题。
// 快捷入口与正文链接负责回 /changshi/ 栏目与胃镜准备页的互链。
// 纯服务端渲染，无客户端脚本。
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { RichText } from "../../lib/rich-text";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";

export default function ChangshiJinshiPage({ route, content, config }: NativeRouteProps) {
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
                <h2>{section.title}</h2>
                <p><RichText text={section.body ?? ""} /></p>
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
              </div>
            </div>
          </section>
        ))}
      </main>
      <SiteFooter config={config} routePath={route.path} />
    </>
  );
}

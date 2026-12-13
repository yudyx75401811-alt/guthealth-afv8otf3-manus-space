// /changshi/ — 胃肠健康常识科普栏目页：按主题汇总最常见的胃肠健康误区与
// 正解（饮食、幽门螺杆菌、胃炎、胃食管反流、胃镜肠镜检查准备、就医时机），
// 最后是常见问题与参考来源。全部文案来自 content/changshi.json；页内通过
// 快捷入口与正文链接指向首页（枢纽）、红旗症状自查页与肠镜检查前准备页
// 两个兄弟页，并与胃炎、幽门螺杆菌阳性、胃食管反流三个专题页互链。
// 纯服务端渲染，无客户端脚本。
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { RichText } from "../../lib/rich-text";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";

export default function ChangshiPage({ route, content, config }: NativeRouteProps) {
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

// /weiyan/ — 胃炎症状识别与就医指引科普页：胃炎是什么、常见症状逐条识别
// （上腹痛、腹胀、恶心、反酸、食欲差）、急性与慢性胃炎的区别、什么情况必须
// 就医、医生可能安排的检查（胃镜、幽门螺杆菌检测）、饮食与生活注意，最后是
// 常见问题与参考来源。全部文案来自 content/weiyan.json；页内通过快捷入口与
// 正文链接指向首页、红旗症状自查页、肠镜检查前准备页与幽门螺杆菌阳性页。
// 纯服务端渲染，无客户端脚本。
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { RichText } from "../../lib/rich-text";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";

export default function WeiyanPage({ route, content, config }: NativeRouteProps) {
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

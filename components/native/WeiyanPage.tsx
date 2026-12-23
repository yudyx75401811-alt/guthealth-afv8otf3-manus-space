// /weiyan/ — 胃炎症状识别与就医指引科普页：胃炎是什么、常见症状逐条识别
// （上腹痛、腹胀、恶心、反酸、食欲差）、急性与慢性胃炎的区别、什么情况必须
// 就医、医生可能安排的检查（胃镜、幽门螺杆菌检测）、饮食与生活注意，以及
// 危险信号逐条、嗳气与口苦、检查前要告诉医生的事与两条问答小节，最后是
// 常见问题与参考来源。H1 下有一句短提示；其后依次内嵌红旗症状自查、面诊
// 准备清单与胃镜准备三个本机工具，位于全部问答与正文小节之上。全部文案
// 来自 content/weiyan.json；三个工具为客户端组件，正文仍为服务端渲染。
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { RichText } from "../../lib/rich-text";
import { uiStringsFor } from "../../lib/ui-strings";
import HongqiScan from "./HongqiScan";
import MianzhenSummary from "./MianzhenSummary";
import CheckPrep from "./CheckPrep";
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
                <p className="mt-2 text-sm text-muted">先对照「红旗症状自查」分级，再用下方本机工具生成胃炎面诊摘要单与检查清单；工具结论不构成诊断。</p>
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
        <section className="section section--tint" id="tools">
          <div className="container">
            <div className="grid gap-6">
              <HongqiScan />
              <div className="case-wrap">
                <h2 className="case-head">面诊准备清单<span>逐项填写，在本机生成可打印的摘要单</span></h2>
                <MianzhenSummary brandName={config.brandName} />
              </div>
              <CheckPrep t={t} defaultExam="胃镜" />
            </div>
          </div>
        </section>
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

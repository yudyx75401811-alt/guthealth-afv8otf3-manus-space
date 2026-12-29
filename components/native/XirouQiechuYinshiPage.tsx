// /changshi/xirou-qiechu-yinshi/ — 直答型词条页：肠息肉切除后饮食。
// 与肠镜检查后饮食页（/changjing-yinshi/）、肠镜检查前准备页
// （/changjing-zhunbei/）互补不重名：本页只直答「息肉切除后多久能吃饭、
// 能吃什么、不能吃什么、什么情况提示出血要立即就医」这一件事。正文、
// 分日过渡表、时间线、禁食清单、出血红旗与医师署名全部来自
// content/xirou-qiechu-yinshi.json（catch-all 页按 contentKey 读入后经
// content prop 传入）。分日过渡表原属直答词条页
// /changshi/changshi-chifan/：该页合并进本页后，旧路由条目已从
// components/native/registry.tsx 移除，worker.mjs 对旧路径 301 到本页。
// 版式沿用 ChangshiJinshiPage 的栏目约定：band 头部 +
// read-col 阅读栏 + data-table 分日过渡表 + steps-list 时间线 +
// flag-band 红旗带 + 常见问题，纯服务端渲染，无客户端脚本。
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { RichText } from "../../lib/rich-text";
import HongqiScan from "./HongqiScan";
import { uiStringsFor } from "../../lib/ui-strings";
import type { NativeRouteProps } from "./registry";

export default function XirouQiechuYinshiPage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const sections = content.sections ?? [];
  const faq = content.faq ?? [];
  // 医师署名：内容 JSON 的 reviewedBy 字段（本站署名医师：消化专科何亮），
  // 随正文一起保留，页面尾部可见渲染。
  const reviewedBy = (content as { reviewedBy?: string }).reviewedBy;
  // transition-table 的 step.title 写成「时间：阶段」，拆成表格前两列，
  // step.body 进第三列（与被合并的直答词条页同一拆法）。
  const splitStepTitle = (title: string): [string, string] => {
    const sep = title.indexOf("：");
    return sep >= 0 ? [title.slice(0, sep), title.slice(sep + 1)] : [title, ""];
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
                {section.id === "red-flags" ? (
                  <div className="flag-band">
                    <h2>{section.title}</h2>
                    <RichText text={section.body} />
                    {/* 出血就医红旗接本站红旗症状自查本地工具（HongqiScan）:
                        六项「有／没有」在浏览器本地对照，给出立即急诊／尽快
                        就诊消化科／可安排常规门诊三级就医层级；只在内存计算，
                        不上传、刷新即清空。沿用 case-wrap 既有版式。 */}
                    <div className="case-wrap">
                      <HongqiScan />
                    </div>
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
                  </div>
                ) : (
                  <>
                    <h2>{section.title}</h2>
                    <p><RichText text={section.body ?? ""} /></p>
                    {section.id === "transition-table" && (section.steps ?? []).length ? (
                      <div className="table-wrap">
                        <table className="data-table">
                          <caption>肠息肉切除后分日饮食过渡表（通用参考，以医嘱为准）</caption>
                          <thead>
                            <tr>
                              <th scope="col">时间</th>
                              <th scope="col">饮食阶段</th>
                              <th scope="col">怎么吃、注意什么</th>
                            </tr>
                          </thead>
                          <tbody>
                            {(section.steps ?? []).map((step) => {
                              const [time, stage] = splitStepTitle(step.title);
                              return (
                                <tr key={step.title}>
                                  <th scope="row">{time}</th>
                                  <td>{stage}</td>
                                  <td><RichText text={step.body} /></td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    ) : null}
                    {(section.steps ?? []).length > 0 && section.id !== "transition-table" ? (
                      <ol className="steps-list">
                        {(section.steps ?? []).map((step) => (
                          <li key={step.title}>
                            <strong>{step.title}</strong>
                            <RichText text={step.body} />
                          </li>
                        ))}
                      </ol>
                    ) : null}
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
                  </>
                )}
              </div>
            </div>
          </section>
        ))}
        {reviewedBy ? (
          <section className="section" id="reviewed-by">
            <div className="container read-col">
              <p className="case-note">{reviewedBy}；内容仅供健康科普，不构成诊断或治疗建议。</p>
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter config={config} routePath={route.path} />
    </>
  );
}

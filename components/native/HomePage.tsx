// The home page: the 晨间诊台 first screen — a full-width dark-teal band with
// the approved hero copy and the hongqi self-check on its white paper card,
// then the seven science chapters in order (本站定位与免责声明／胃肠健康常见问题
// 一览／红旗症状自查工具（第一入口）／胃镜/肠镜检查准备工具（第二入口）／规范就医
// 指引：肠胃不适该挂什么科／关于医师与执业信息公示页指引／常见问题), with the
// hongqi, mianzhen and check-prep tools embedded in the reading flow and one
// photo from the clinic world where the design calls for it. The paid entry
// after the tool results is rendered from the site plan contract
// (lib/site-config.json); no price is written in this file.
import { Fragment } from "react";
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import CheckPrep from "./CheckPrep";
import HongqiScan from "./HongqiScan";
import MianzhenSummary from "./MianzhenSummary";
import { RichText } from "../../lib/rich-text";
import { formatPrice, uiStringsFor } from "../../lib/ui-strings";
import type { SiteConfig } from "../../lib/site-config";
import type { NativeRouteProps } from "./registry";

/** One plan as the site plan contract records it in lib/site-config.json.
 *  The contract owns every plan's name, price and copy; this page only
 *  formats what is there (formatPrice from lib/ui-strings) and renders
 *  nothing when the contract allows no sales or lists no plans. */
type PlanContractEntry = {
  name?: string;
  price?: number;
  currency?: string;
  period?: string;
  description?: string;
  href?: string;
};

function contractPlans(config: SiteConfig): PlanContractEntry[] {
  if (config.publicSalesAllowed !== true) return [];
  const plans = (config as SiteConfig & { plans?: PlanContractEntry[] }).plans ?? [];
  return plans.filter((plan) => typeof plan.price === "number" && typeof plan.currency === "string");
}

/** The paid entry the conversion path shows after a tool result. Fully
 *  data-driven: under today's contract (publicSalesAllowed false, no plans)
 *  it renders nothing; the moment the contract carries plans and allows
 *  sales, the section appears with prices formatted from the contract. */
function PaidEntry({ config }: { config: SiteConfig }) {
  const t = uiStringsFor(config.language);
  const plans = contractPlans(config);
  if (!plans.length) return null;
  return (
    <section className="section" id="paid-entry">
      <div className="container prose">
        <h2>{t.plansHeading}</h2>
        <p>{t.plansIntro}</p>
        <div className="cards">
          {plans.map((plan, index) => (
            <div className="card" key={plan.name ?? `plan-${index}`}>
              {plan.name ? <h3>{plan.name}</h3> : null}
              <p>
                <strong>{formatPrice(plan.price as number, plan.currency as string, config.language)}</strong>
              </p>
              {plan.period ? <p className="case-note">{plan.period}</p> : null}
              {plan.description ? (
                <p>
                  <RichText text={plan.description} />
                </p>
              ) : null}
              {plan.href ? (
                <p>
                  <a href={plan.href}>{t.planCta}</a>
                </p>
              ) : null}
            </div>
          ))}
        </div>
        <p className="case-note">{t.disclaimerShort}</p>
      </div>
    </section>
  );
}

export default function HomePage({ route, content, config }: NativeRouteProps) {
  const t = uiStringsFor(config.language);
  const ctas = content.ctas ?? [];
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
                <p className="case-note">不知道眼前的症状要不要紧？先用下方红旗自查工具逐项对照判断轻重，再按下方三步路径与示例安排就医。</p>
                <div className="case-wrap" id="tool">
                  <HongqiScan />
                </div>
                <p className="band-lede"><RichText text={content.heroText} /></p>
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
          if (section.id === "hongqi-tool") {
            return (
              <section className="section section--tint" key={section.id} id={section.id}>
                <div className="container">
                  <div className="read-col">
                    <h2>{section.title}</h2>
                    <p>
                      <RichText text={section.body ?? ""} />
                    </p>
                  </div>
                </div>
              </section>
            );
          }
          if (section.id === "mianzhen-prep") {
            return (
              <section className="section section--tint" key={section.id} id={section.id}>
                <div className="container">
                  <div className="read-col">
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
                  <div className="mx-auto w-full max-w-3xl">
                    <MianzhenSummary brandName={config.brandName} />
                  </div>
                </div>
              </section>
            );
          }
          if (section.id === "closing") {
            return (
              <section className="section section--tint" key={section.id} id={section.id}>
                <div className="container prose closing">
                  <p>
                    <RichText text={section.body ?? ""} />
                  </p>
                  <a className="btn btn-primary" href={section.cta?.href ?? "#tool"}>
                    {section.cta?.label ?? "查看就医结论"}
                  </a>
                </div>
              </section>
            );
          }
          if (section.id === "checkprep-tool") {
            return (
              <Fragment key={section.id}>
                <section className="section" id={section.id}>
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
                {/* 工具结果之后：付费入口，价格与文案全部来自 plan contract */}
                <PaidEntry config={config} />
              </Fragment>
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
          return (
            <section className="section" key={section.id} id={section.id}>
              <div className="container prose">
                <h2>{section.title}</h2>
                <p>
                  <RichText text={section.body ?? ""} />
                </p>
                {section.table ? (
                  <div className="table-wrap">
                    <table className="data-table">
                      {section.table.caption ? <caption>{section.table.caption}</caption> : null}
                      <thead>
                        <tr>
                          {section.table.columns.map((column) => (
                            <th key={column} scope="col">{column}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {section.table.rows.map((row) => (
                          <tr key={row.cells.join("｜")}>
                            {row.cells.map((cell, cellIndex) => (
                              <td key={`${cellIndex}-${cell}`}>{cell}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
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
            </section>
          );
        })}
      </main>
      <SiteFooter config={config} routePath={route.path} />
    </>
  );
}

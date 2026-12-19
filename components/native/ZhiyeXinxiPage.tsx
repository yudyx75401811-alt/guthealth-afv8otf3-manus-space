// /zhiye-xinxi/ — 执业信息客观公示：上行（公示性质 + 机构状态卡 | 官方核实
// 步骤）→ 中行（工具如何运行 | 本站不做什么，浅底卡）→ 下行（内容核准，
// 全宽阅读栏）。章节按数组顺序进位。
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { RichText } from "../../lib/rich-text";
import type { NativeRouteProps } from "./registry";
import PageUpdated from "./PageUpdated";

const LEFT_A = new Set(["gongshi-xingzhi", "zhiye-jigou"]);
const RIGHT_A = new Set(["guanfang-jiansuo"]);
const LEFT_B = new Set(["gongju-yunzuo"]);
const AFTER = new Set(["neirong-hezhun"]);

function Prose({ title, body }: { title: string; body?: string }) {
  return (
    <>
      <h2>{title}</h2>
      {body ? <p><RichText text={body} /></p> : null}
    </>
  );
}

export default function ZhiyeXinxiPage({ route, content, config }: NativeRouteProps) {
  const sections = content.sections ?? [];
  const pick = (ids: Set<string>) => sections.filter((s) => ids.has(s.id));
  const tailSections = sections.filter((s) => !LEFT_A.has(s.id) && !RIGHT_A.has(s.id) && !LEFT_B.has(s.id) && !AFTER.has(s.id));
  const leftA = pick(LEFT_A);
  const rightA = pick(RIGHT_A);
  const leftB = pick(LEFT_B);
  const afterSections = pick(AFTER);

  return (
    <>
      <SiteHeader config={config} routePath={route.path} />
      <main id="main">
        <div className="page-head">
          <div className="container read-col">
            <h1>{content.h1}</h1>
            {content.heroText ? <p className="band-lede"><RichText text={content.heroText} /></p> : null}
            {(content.ctas ?? []).length > 0 ? (
              <p className="link-row">
                {(content.ctas ?? []).map((cta) => (
                  <a key={cta.href} className="link-quiet" href={cta.href}>{cta.label}</a>
                ))}
              </p>
            ) : null}
            <PageUpdated date={content.dateModified} />
          </div>
        </div>
        <div className="section">
          <div className="container two-col">
            <div className="prose">
              {leftA.map((section) => (
                section.id === "zhiye-jigou" ? (
                  <section className="note-card" id={section.id} key={section.id}>
                    <Prose title={section.title} body={section.body} />
                  </section>
                ) : (
                  <section id={section.id} key={section.id}>
                    <Prose title={section.title} body={section.body} />
                  </section>
                )
              ))}
            </div>
            <div className="prose">
              {rightA.map((section) => (
                <section id={section.id} key={section.id}>
                  <h2>{section.title}</h2>
                  {section.body ? <p><RichText text={section.body} /></p> : null}
                  {section.steps ? (
                    <ol className="steps-list">
                      {section.steps.map((step) => (
                        <li key={step.title}>
                          <strong>{step.title}</strong>
                          <span><RichText text={step.body} /></span>
                        </li>
                      ))}
                    </ol>
                  ) : null}
                </section>
              ))}
            </div>
          </div>
        </div>
        <div className="section section--tint">
          <div className="container two-col">
            <div className="prose">
              {leftB.map((section) => (
                <section id={section.id} key={section.id}>
                  <Prose title={section.title} body={section.body} />
                </section>
              ))}
            </div>
            <div className="prose">
              {[...tailSections].map((section) => (
                <section id={section.id} key={section.id}>
                  <Prose title={section.title} body={section.body} />
                </section>
              ))}
            </div>
          </div>
        </div>
        <div className="section">
          <div className="container read-col prose">
            {afterSections.map((section) => (
              <section id={section.id} key={section.id}>
                <Prose title={section.title} body={section.body} />
              </section>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter config={config} routePath={route.path} />
    </>
  );
}

// /mianze/ — 免责声明：科普定位（阅读栏）→ 急重症警示（深青警示带，本页
// 唯一的强调时刻）→ 内容来源与责任界限（并排两栏）。
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { RichText } from "../../lib/rich-text";
import type { NativeRouteProps } from "./registry";

const AFTER_IDS = new Set(["neirong-laiyuan", "zeren-jiexian"]);

export default function MianzePage({ route, content, config }: NativeRouteProps) {
  const sections = content.sections ?? [];
  const lead = sections.filter((s) => !AFTER_IDS.has(s.id));
  const after = sections.filter((s) => AFTER_IDS.has(s.id));

  return (
    <>
      <SiteHeader config={config} routePath={route.path} />
      <main id="main">
        <article>
        <div className="page-head">
          <div className="container read-col">
            <h1>{content.h1}</h1>
            {content.heroText ? <p className="band-lede"><RichText text={content.heroText} /></p> : null}
          </div>
        </div>
        {lead.map((section) =>
          section.id === "jizhen-jingshi" ? (
            <section className="flag-band" id={section.id} key={section.id}>
              <div className="container read-col">
                <h2>{section.title}</h2>
                {section.body ? <p><RichText text={section.body} /></p> : null}
              </div>
            </section>
          ) : (
            <section className="section" id={section.id} key={section.id}>
              <div className="container read-col prose">
                <h2>{section.title}</h2>
                {section.body ? <p><RichText text={section.body} /></p> : null}
              </div>
            </section>
          ),
        )}
        <div className="section">
          <div className="container two-col two-col--prose">
            {after.map((section) => (
              <section id={section.id} key={section.id}>
                <h2>{section.title}</h2>
                {section.body ? <p><RichText text={section.body} /></p> : null}
              </section>
            ))}
          </div>
        </div>
        </article>
      </main>
      <SiteFooter config={config} routePath={route.path} />
    </>
  );
}

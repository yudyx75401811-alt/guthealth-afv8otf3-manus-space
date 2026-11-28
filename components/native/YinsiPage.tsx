// /yinsi/ — 隐私说明：法务页的安静版式。
// 左主栏（8）：数据存放、不上传服务器两段；右栏（4）：清空导出、
// 第三方服务两节做成浅底提示卡。章节按 content 数组顺序进各自的栏。
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { RichText } from "../../lib/rich-text";
import type { NativeRouteProps } from "./registry";

const MAIN_IDS = new Set(["shuju-cunchu", "shangchuan-shouji"]);

export default function YinsiPage({ route, content, config }: NativeRouteProps) {
  const sections = content.sections ?? [];
  const mainSections = sections.filter((s) => MAIN_IDS.has(s.id));
  const asideSections = sections.filter((s) => !MAIN_IDS.has(s.id));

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
          <div className="section">
            <div className="container two-col">
              <div className="prose">
                {mainSections.map((section) => (
                  <section id={section.id} key={section.id}>
                    <h2>{section.title}</h2>
                    {section.body ? <p><RichText text={section.body} /></p> : null}
                  </section>
                ))}
              </div>
              <aside className="stack">
                {asideSections.map((section) => (
                  <section className="note-card" id={section.id} key={section.id}>
                    <h2>{section.title}</h2>
                    {section.body ? <p><RichText text={section.body} /></p> : null}
                  </section>
                ))}
              </aside>
            </div>
          </div>
        </article>
      </main>
      <SiteFooter config={config} routePath={route.path} />
    </>
  );
}

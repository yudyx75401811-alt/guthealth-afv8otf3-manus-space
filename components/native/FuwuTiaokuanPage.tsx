// /fuwutiaokuan/ — 服务条款：与免责声明页同一套安静版式。开头两节
// （服务性质、不构成诊疗建议）走阅读栏；「使用规则与责任」「条款更新
// 与联系」并排两栏收尾。本页无急重症内容，故不使用警示带，样式全部
// 沿用既有法务页类名与 app/globals.css。
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import { RichText } from "../../lib/rich-text";
import type { NativeRouteProps } from "./registry";

const AFTER_IDS = new Set(["shiyong-guize", "tiaokuan-gengxin"]);

export default function FuwuTiaokuanPage({ route, content, config }: NativeRouteProps) {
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
          {lead.map((section) => (
            <section className="section" id={section.id} key={section.id}>
              <div className="container read-col prose">
                <h2>{section.title}</h2>
                {section.body ? <p><RichText text={section.body} /></p> : null}
              </div>
            </section>
          ))}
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

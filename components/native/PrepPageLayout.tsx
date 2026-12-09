// 胃镜(/weijing-zhunbei/)与肠镜(/changjing-zhunbei/)共用这张「分日准备日程表」。
// 计划把两页画成同一布局（同一张日程表换一栏检查种类、换一张配图），只换
// defaultExam 与配图；全部文案来自各自 content/<key>.json，按 sections 数组
// 顺序渲染（红旗带随饮食用药卡并排成同一行，落在数组里它俩的位置）。冻结
// 散文（导语、步骤、条目、表格单元格）一律经 RichText 渲染行内链接；工具是
// 本地运行的 CheckPrep，uiStringsFor(language) 以 props 传入，不 import
// lib/site-config（页面收到的是编译好的 config 值）。
import { SiteHeader, SiteFooter } from "../site/SiteChrome";
import CheckPrep from "./CheckPrep";
import { RichText } from "../../lib/rich-text";
import { uiStringsFor, type UiStringKey, type UiStrings } from "../../lib/ui-strings";
import type { PrepExam } from "../../lib/health-tools";
import type { PageSection, PageTable } from "../../lib/content";
import type { NativeRouteProps } from "./registry";
import type { ReactNode } from "react";

type PrepPhoto = { src: string; altKey: UiStringKey; captionKey: UiStringKey };

export default function PrepPageLayout({
  route,
  content,
  config,
  defaultExam,
  photo,
  embedTool = true,
}: NativeRouteProps & {
  defaultExam: PrepExam;
  photo: PrepPhoto;
  /** 指南页（如胃镜准备页）只讲方法、把读者引到工具自己的页面；
   *  肠镜页仍是工具页，embedTool 保持 true。 */
  embedTool?: boolean;
}) {
  const t = uiStringsFor(config.language);
  // 胃镜页首屏：要点 6 | 工具 6；肠镜页首屏：要点 5 | 工具 7（图纸的两处栏差）。
  // embedTool=false 时带里不再放工具卡，导语独占整行。
  const weijing = defaultExam === "胃镜";
  const bandGrid = embedTool
    ? weijing
      ? "band-grid band-grid--even"
      : "band-grid band-grid--tool-wide"
    : undefined;
  const sections = content.sections ?? [];
  const flags = sections.find((s) => s.id === "red-flags");
  const faq = content.faq ?? [];

  const ctas = content.ctas ?? [];
  // 指南页（embedTool=false）：第一条入口升级为页面的实心主按钮，把准备好
  // 动手的读者直接送到工具所在处；其余仍是安静链接。工具页（true）维持原样：
  // 首屏唯一实心按钮是工具卡里的「生成清单」，页面级入口一律安静链接。
  const ctaRow =
    ctas.length > 0 ? (
      <nav className="link-row" aria-label={t.ariaQuickLinks}>
        {ctas.map((cta, i) =>
          !embedTool && i === 0 ? (
            <a key={`${cta.href}-${cta.label}`} className="btn btn-primary" href={cta.href}>
              {cta.label}
            </a>
          ) : (
            <a key={`${cta.href}-${cta.label}`} className="link-quiet" href={cta.href}>
              {cta.label}
            </a>
          ),
        )}
      </nav>
    ) : null;

  // 每类区块一种处理；渲染顺序完全跟随 content.sections 数组。
  const renderSection = (s: PageSection): ReactNode => {
    switch (s.id) {
      // 要点 | 配图（胃镜：文左图右；肠镜：图左文右，同图纸）。
      case "answer-first":
        return (
          <section className="section" id={s.id} key={s.id}>
            <div className="container">
              {weijing ? (
                <div className="two-col">
                  <div className="prose">
                    <h2>{s.title}</h2>
                    <RichText text={s.body} />
                    <Stack items={s.items} />
                  </div>
                  <Media photo={photo} t={t} />
                </div>
              ) : (
                <div className="two-col two-col--rev">
                  <Media photo={photo} t={t} />
                  <div className="prose">
                    <h2>{s.title}</h2>
                    <RichText text={s.body} />
                    <Stack items={s.items} />
                  </div>
                </div>
              )}
            </div>
          </section>
        );

      // 分日清单：全页的中枢，浅一层底色，居中阅读栏，编号与标题同字号。
      case "prep-steps":
        return (
          <section className="section section--tint" id={s.id} key={s.id}>
            <div className="container read-col">
              <h2>{s.title}</h2>
              <RichText text={s.body} />
              <ol className="steps-list">
                {(s.steps ?? []).map((step) => (
                  <li key={step.title}>
                    <strong>{step.title}</strong>
                    <RichText text={step.body} />
                  </li>
                ))}
              </ol>
            </div>
          </section>
        );

      // 饮食用药 | 红旗带：同一行两半，红旗带与左侧内容同高（深青底警示带）。
      case "diet-med-notes":
        return (
          <section className="section" id={s.id} key={s.id}>
            <div className="container">
              <div className="row--halves">
                <div className="note-card">
                  <h2>{s.title}</h2>
                  <RichText text={s.body} />
                  {s.table ? <PrepTable table={s.table} t={t} /> : null}
                  <Stack items={s.items} />
                </div>
                {flags ? (
                  <div className="flag-band" id={flags.id}>
                    <h2>{flags.title}</h2>
                    <RichText text={flags.body} />
                    <Stack items={flags.items} />
                  </div>
                ) : null}
              </div>
            </div>
          </section>
        );

      // 红旗带已随 diet-med-notes 并排渲染，这里不再单独出现。
      case "red-flags":
        return null;

      // 页尾问答：标题、引语与（若该页有）faq 问答对。
      case "faq":
        return (
          <section className="section section--tint" id={s.id} key={s.id}>
            <div className="container read-col">
              <h2>{s.title}</h2>
              <RichText text={s.body} />
              {faq.length > 0 ? (
                <div className="faq-list">
                  {faq.map((item) => (
                    <div className="faq-item" key={item.question}>
                      <h3>{item.question}</h3>
                      <RichText text={item.answer} />
                    </div>
                  ))}
                </div>
              ) : null}
            </div>
          </section>
        );

      // 兜底：数组里出现任何别的区块，照常按标题+正文渲染，顺序不乱。
      default:
        return (
          <section className="section" id={s.id} key={s.id}>
            <div className="container read-col">
              <h2>{s.title}</h2>
              <RichText text={s.body} />
              <Stack items={s.items} />
            </div>
          </section>
        );
    }
  };

  return (
    <>
      <SiteHeader config={config} routePath={route.path} />
      <main id="main">
        <div className="band">
          <div className="container">
            <div className={bandGrid}>
              <div className="lead-col">
                <h1>{content.h1}</h1>
                <p className="band-lede">
                  <RichText text={content.heroText} />
                </p>
                {ctaRow}
                <p className="case-note">{t.disclaimerShort}</p>
              </div>
              {embedTool ? <CheckPrep t={t} defaultExam={defaultExam} /> : null}
            </div>
          </div>
        </div>
        {sections.map((s) => renderSection(s))}
      </main>
      <SiteFooter config={config} routePath={route.path} />
    </>
  );
}

// —— 同文件内的小件，保持这张日程表一处可读 ——

function Stack({ items }: { items?: PageSection["items"] }): ReactNode {
  if (!items || items.length === 0) return null;
  return (
    <div className="stack">
      {items.map((item) => (
        <div key={item.title}>
          <h3>{item.title}</h3>
          <RichText text={item.body} />
        </div>
      ))}
    </div>
  );
}

function Media({ photo, t }: { photo: PrepPhoto; t: UiStrings }): ReactNode {
  return (
    <figure className="media">
      <img src={photo.src} alt={t[photo.altKey]} loading="lazy" />
      <figcaption>{t[photo.captionKey]}</figcaption>
    </figure>
  );
}

function PrepTable({ table, t }: { table: PageTable; t: UiStrings }): ReactNode {
  return (
    <div className="table-wrap">
      <table className="data-table">
        {table.caption ? <caption>{table.caption}</caption> : null}
        <thead>
          <tr>
            {table.columns.map((col) => (
              <th key={col} scope="col">
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {table.rows.map((row, i) => (
            <tr key={i}>
              {row.cells.map((cell, j) => {
                const isSource = j === row.cells.length - 1;
                return (
                  <td key={j}>
                    {isSource && row.sourceUrl ? (
                      <a href={row.sourceUrl} target="_blank" rel="noreferrer">
                        <RichText text={cell} />
                      </a>
                    ) : (
                      <RichText text={cell} />
                    )}
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
      {table.lastCheckedAt ? (
        <p className="table-time">
          <time dateTime={table.lastCheckedAt}>
            {t.tableCheckedPrefix} {table.lastCheckedAt}
          </time>
        </p>
      ) : null}
    </div>
  );
}

import type { ComponentType } from "react";
import Link from "next/link";

import { SiteFooter, SiteHeader } from "../site/SiteChrome";

import type { Route, SiteConfig } from "../../lib/site-config";

import type { PageContent } from "../../lib/content";

import HomePage from "./HomePage";
import AsipilinHuweiPage from "./AsipilinHuweiPage";
import BianxueFenzhenPage from "./BianxueFenzhenPage";
import BianxueZhichuangHaishiChangaiPage from "./BianxueZhichuangHaishiChangaiPage";
import ChanghuashengFuchaPage from "./ChanghuashengFuchaPage";
import ChangjingYinshiPage from "./ChangjingYinshiPage";
import ChangjingZhunbeiPage from "./ChangjingZhunbeiPage";
import ChangshiChifanPage from "./ChangshiChifanPage";
import ChangshiJinshiPage from "./ChangshiJinshiPage";
import ChangshiPage from "./ChangshiPage";
import ContactPage from "./ContactPage";
import DabianYinxueYangxingPage from "./DabianYinxueYangxingPage";
import FuwuTiaokuanPage from "./FuwuTiaokuanPage";
import GengxinPage from "./GengxinPage";
import GuakePage from "./GuakePage";
import HongqiZhengzhuangPage from "./HongqiZhengzhuangPage";
import JisuiChangweijingShaichaPage from "./JisuiChangweijingShaichaPage";
import KangningyaoTingyaoPage from "./KangningyaoTingyaoPage";
import LianxiPage from "./LianxiPage";
import ManxingBianmiPage from "./ManxingBianmiPage";
import MianzePage from "./MianzePage";
import MianzhenQingdanPage from "./MianzhenQingdanPage";
import NeijingHouFanyingPage from "./NeijingHouFanyingPage";
import PpiChangqiYongyaoPage from "./PpiChangqiYongyaoPage";
import Tan13ShuzhiPage from "./Tan13ShuzhiPage";
import WeijingHuojianPage from "./WeijingHuojianPage";
import WeijingZhunbeiPage from "./WeijingZhunbeiPage";
import WeishiguanFanliuPage from "./WeishiguanFanliuPage";
import WeiyanPage from "./WeiyanPage";
import WutongMazuiPingguPage from "./WutongMazuiPingguPage";
import XirouBingliFuchaPage from "./XirouBingliFuchaPage";
import XirouQiechuYinshiPage from "./XirouQiechuYinshiPage";

import YanhouFanliuPage from "./YanhouFanliuPage";
import YinsiPage from "./YinsiPage";
import YouweiaijiashiCongjiSuiZuoWeijingPage from "./YouweiaijiashiCongjiSuiZuoWeijingPage";
import YoumenluoganYangxingPage from "./YoumenluoganYangxingPage";
import ZhiyeXinxiPage from "./ZhiyeXinxiPage";

// AUTO-COMPOSED by the per-route native authoring pass — entries are
// merged per route from each accepted patch; hand edits are overwritten.
// An unregistered route renders the deterministic composition.

export type NativeRouteProps = {
  route: Route;
  content: PageContent;
  config: SiteConfig;
};

/**
 * Shared pure-SSR renderer for the site's trust-basis pages (/guanyu/ and
 * /fangfa-laiyuan/). Both pages are static prose plus one comparison table:
 * no tool and no client island, so one server component renders each page
 * straight out of its content JSON. They are registered inline because the
 * two routes share identical markup; a per-route authoring pass may split
 * them into their own components later. No "use client" here: the page is
 * fully prerendered, and the client chrome comes from SiteHeader/SiteFooter.
 */
function StaticArticlePage({ route, content, config }: NativeRouteProps) {
  return (
    <>
      <SiteHeader config={config} routePath={route.path} />
      <main id="main">
        <header className="section">
          <div className="container">
            <h1>{content.h1}</h1>
            <p>{content.heroText}</p>
            {content.ctas.map((cta) => (
              <p key={cta.href}>
                <Link href={cta.href}>{cta.label}</Link>
              </p>
            ))}
          </div>
        </header>
        {content.sections.map((section) => (
          <section key={section.id} className="section">
            <div className="container">
              <h2>{section.title}</h2>
              {section.body ? <p>{section.body}</p> : null}
              {section.items?.map((item) => (
                <article key={item.title}>
                  <h3>{item.title}</h3>
                  <p>{item.body}</p>
                </article>
              ))}
              {section.table ? (
                <table>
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
              ) : null}
            </div>
          </section>
        ))}
        {content.faq?.length ? (
          <section className="section">
            <div className="container">
              <h2>常见问答</h2>
              <dl>
                {content.faq.map((entry) => (
                  <div key={entry.question}>
                    <dt>{entry.question}</dt>
                    <dd>{entry.answer}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        ) : null}
        {content.dateModified ? (
          <div className="container">
            <p>
              <time dateTime={content.dateModified}>内容核准日期：{content.dateModified}</time>
            </p>
          </div>
        ) : null}
      </main>
      <SiteFooter config={config} routePath={route.path} />
    </>
  );
}

export const nativeRoutes: Record<string, ComponentType<NativeRouteProps>> = {
  "/": HomePage,
  "/changjing-yinshi/": ChangjingYinshiPage,
  "/changjing-zhunbei/": ChangjingZhunbeiPage,
  "/changshi/": ChangshiPage,
  "/changshi/asipilin-huwei/": AsipilinHuweiPage,
  "/changshi/bianxue-fenzhen/": BianxueFenzhenPage,
  "/changshi/bianxue-zhichuang-haishi-changai/": BianxueZhichuangHaishiChangaiPage,
  "/changshi/changhuasheng-fucha/": ChanghuashengFuchaPage,
  "/changshi/dabian-yinxue-yangxing/": DabianYinxueYangxingPage,
  "/changshi/jinshijinshui/": ChangshiJinshiPage,
  "/changshi/jisui-changweijing-shaicha/": JisuiChangweijingShaichaPage,
  "/changshi/kangningyao-tingyao/": KangningyaoTingyaoPage,
  "/changshi/manxing-bianmi/": ManxingBianmiPage,
  "/changshi/neijing-hou-fanying/": NeijingHouFanyingPage,
  "/changshi/ppi-changqi-yongyao/": PpiChangqiYongyaoPage,
  "/changshi/tan13-shuzhi/": Tan13ShuzhiPage,
  "/changshi/wutong-mazui-pinggu/": WutongMazuiPingguPage,
  "/changshi/weijing-huojian/": WeijingHuojianPage,
  "/changshi/xirou-bingli-fucha/": XirouBingliFuchaPage,
  "/changshi/xirou-qiechu-duojiu-chi-fan/": ChangshiChifanPage,
  "/changshi/xirou-qiechu-yinshi/": XirouQiechuYinshiPage,
  "/changshi/yanhou-fanliu/": YanhouFanliuPage,
  "/contact/": ContactPage,
  "/fangfa-laiyuan/": StaticArticlePage,
  "/fuwutiaokuan/": FuwuTiaokuanPage,
  "/gengxin/": GengxinPage,
  "/guake/": GuakePage,
  "/guanyu/": StaticArticlePage,
  "/hongqi-zhengzhuang/": HongqiZhengzhuangPage,
  "/lianxi/": LianxiPage,
  "/mianze/": MianzePage,
  "/mianzhen-qingdan/": MianzhenQingdanPage,
  "/weijing-zhunbei/": WeijingZhunbeiPage,
  "/weishiguan-fanliu/": WeishiguanFanliuPage,
  "/weiyan/": WeiyanPage,
  "/yinsi/": YinsiPage,
  "/yinsizhengce/": YinsiPage,
  "/youmenluoganjun/": YoumenluoganYangxingPage,
  "/youweiaijiashi-congji-sui-zuo-weijing/": YouweiaijiashiCongjiSuiZuoWeijingPage,
  "/zhiye-xinxi/": ZhiyeXinxiPage,
};

// 已退役（内容并入他页）的路由：旧路径 → 新路径。这些路由不再有原生组件
// （nativeRoutes 条目已删），worker.mjs 对旧路径做 301；PageRenderer 据此为
// 静态导出渲染一张 noindex 的 meta-refresh 跳转占位页，而不是抛
// native_route_missing 让构建失败。
export const retiredNativeRoutes: Record<string, string> = {
  "/weiyan-zhengzhuang/": "/weiyan/",
  "/changshi/changshi-chifan/": "/changshi/xirou-qiechu-yinshi/",
  "/changshi/changhuasheng-shishenme/": "/changshi/changhuasheng-fucha/",
};


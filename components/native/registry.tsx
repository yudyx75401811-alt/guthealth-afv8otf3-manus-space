import type { ComponentType } from "react";

import type { Route, SiteConfig } from "../../lib/site-config";

import type { PageContent } from "../../lib/content";

import HomePage from "./HomePage";
import ChangjingYinshiPage from "./ChangjingYinshiPage";
import ChangjingZhunbeiPage from "./ChangjingZhunbeiPage";
import ChangshiJinshiPage from "./ChangshiJinshiPage";
import ChangshiPage from "./ChangshiPage";
import ContactPage from "./ContactPage";
import FuwuTiaokuanPage from "./FuwuTiaokuanPage";
import GengxinPage from "./GengxinPage";
import GuakePage from "./GuakePage";
import HongqiZhengzhuangPage from "./HongqiZhengzhuangPage";
import LianxiPage from "./LianxiPage";
import MianzePage from "./MianzePage";
import MianzhenQingdanPage from "./MianzhenQingdanPage";
import WeijingZhunbeiPage from "./WeijingZhunbeiPage";
import WeishiguanFanliuPage from "./WeishiguanFanliuPage";
import WeiyanPage from "./WeiyanPage";
import XirouQiechuYinshiPage from "./XirouQiechuYinshiPage";

import YinsiPage from "./YinsiPage";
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

export const nativeRoutes: Record<string, ComponentType<NativeRouteProps>> = {
  "/": HomePage,
  "/changjing-yinshi/": ChangjingYinshiPage,
  "/changjing-zhunbei/": ChangjingZhunbeiPage,
  "/changshi/": ChangshiPage,
  "/changshi/jinshijinshui/": ChangshiJinshiPage,
  "/changshi/xirou-qiechu-yinshi/": XirouQiechuYinshiPage,
  "/contact/": ContactPage,
  "/fuwutiaokuan/": FuwuTiaokuanPage,
  "/gengxin/": GengxinPage,
  "/guake/": GuakePage,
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
  "/zhiye-xinxi/": ZhiyeXinxiPage,
};

// 已退役（内容并入他页）的路由：旧路径 → 新路径。这些路由不再有原生组件
// （nativeRoutes 条目已删），worker.mjs 对旧路径做 301；PageRenderer 据此为
// 静态导出渲染一张 noindex 的 meta-refresh 跳转占位页，而不是抛
// native_route_missing 让构建失败。
export const retiredNativeRoutes: Record<string, string> = {
  "/weiyan-zhengzhuang/": "/weiyan/",
  "/changshi/changshi-chifan/": "/changshi/xirou-qiechu-yinshi/",
};


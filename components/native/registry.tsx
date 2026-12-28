import type { ComponentType } from "react";

import type { Route, SiteConfig } from "../../lib/site-config";

import type { PageContent } from "../../lib/content";

import HomePage from "./HomePage";
import ChangjingYinshiPage from "./ChangjingYinshiPage";
import ChangjingZhunbeiPage from "./ChangjingZhunbeiPage";
import ChangshiChifanPage from "./ChangshiChifanPage";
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
  "/changshi/changshi-chifan/": ChangshiChifanPage,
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


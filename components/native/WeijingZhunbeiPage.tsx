// 胃镜检查前准备 (weijing-zhunbei): the check-prep variant page preset to
// 胃镜, with the porridge photo beside the answer-first section. All copy
// comes from content/weijing-zhunbei.json via the shared prep layout.
import PrepPageLayout from "./PrepPageLayout";
import type { NativeRouteProps } from "./registry";

export default function WeijingZhunbeiPage({ route, content, config }: NativeRouteProps) {
  return (
    <PrepPageLayout
      route={route}
      content={content}
      config={config}
      defaultExam="胃镜"
      embedTool={false}
      photo={{
        src: "/images/qingdan-yinshi.png",
        altKey: "wjListAlt",
        captionKey: "wjListCaption",
      }}
    />
  );
}

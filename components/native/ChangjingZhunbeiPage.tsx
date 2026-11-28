// 肠镜检查前准备 (changjing-zhunbei): the check-prep variant page preset to
// 肠镜, with the water-glass photo beside the answer-first section. Its
// diet/medication section carries the sourced preparation table. All copy
// comes from content/changjing-zhunbei.json via the shared prep layout.
import PrepPageLayout from "./PrepPageLayout";
import type { NativeRouteProps } from "./registry";

export default function ChangjingZhunbeiPage({ route, content, config }: NativeRouteProps) {
  return (
    <PrepPageLayout
      route={route}
      content={content}
      config={config}
      defaultExam="肠镜"
      photo={{
        src: "/images/changjing-yinshui.png",
        altKey: "cjListAlt",
        captionKey: "cjListCaption",
      }}
    />
  );
}

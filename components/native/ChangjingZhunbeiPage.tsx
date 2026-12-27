// 肠镜检查前准备 (changjing-zhunbei): the check-prep variant page preset to
// 肠镜, with the water-glass photo beside the answer-first section. Its
// diet/medication section carries the sourced preparation table. All copy
// comes from content/changjing-zhunbei.json via the shared prep layout; this
// wrapper additionally injects one inline link to the 肠息肉切除后饮食 entry
// page into the after-exam section body (词条互链) without touching the JSON.
import PrepPageLayout from "./PrepPageLayout";
import type { NativeRouteProps } from "./registry";

export default function ChangjingZhunbeiPage({ route, content, config }: NativeRouteProps) {
  // 词条互链：在「检查后进食恢复与腹胀处理」小节正文末尾补一条指向直答
  // 词条「肠息肉切除后饮食」的内链；content JSON 不动，由本组件注入。
  const withPolypEntryLink = {
    ...content,
    sections: (content.sections ?? []).map((section) =>
      section.id === "after-exam"
        ? {
            ...section,
            body: `${section.body ?? ""}做了息肉切除的人，切除后多久能吃饭、能吃什么、忌口与出血就医红旗，见词条[肠息肉切除后饮食](/changshi/xirou-qiechu-yinshi/)。`,
          }
        : section,
    ),
  };
  return (
    <PrepPageLayout
      route={route}
      content={withPolypEntryLink}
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

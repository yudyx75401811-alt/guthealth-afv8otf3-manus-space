// One visible "page last updated" line, shared by every page that commits to
// showing its update date (the 更新记录 FAQ and the P26 dated-pages rule).
// A real <time dateTime=…> element, so visitors, screen readers and the
// freshness check all read the same date from the rendered page.
export default function PageUpdated({ date }: { date?: string }) {
  if (!date) return null;
  return (
    <p className="band-updated">
      <time dateTime={date}>本页更新于 {date}</time>
    </p>
  );
}

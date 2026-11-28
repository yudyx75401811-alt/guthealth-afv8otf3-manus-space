import type { ReactNode } from "react";

// Approved copy is written in light markdown: the only inline syntax the
// pages use is [text](href). This renders those links without a markdown
// dependency, keeping every other character as plain text.
const LINK_PATTERN = /\[([^\]]+)\]\(([^)\s]+)\)/g;

export function RichText({ text }: { text: string }): ReactNode {
  const parts: ReactNode[] = [];
  let cursor = 0;
  let key = 0;
  for (const match of text.matchAll(LINK_PATTERN)) {
    const index = match.index ?? 0;
    if (index > cursor) {
      parts.push(<span key={key++}>{text.slice(cursor, index)}</span>);
    }
    const [, label, href] = match;
    const external = /^https?:\/\//i.test(href);
    parts.push(
      external ? (
        <a key={key++} href={href} rel="noreferrer">
          {label}
        </a>
      ) : (
        <a key={key++} href={href}>
          {label}
        </a>
      ),
    );
    cursor = index + match[0].length;
  }
  if (cursor < text.length) {
    parts.push(<span key={key++}>{text.slice(cursor)}</span>);
  }
  return parts;
}

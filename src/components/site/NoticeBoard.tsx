import type { NewsItem } from "@/lib/api";
import { MoreLink } from "./ui";

function splitDateLabel(title: string): [dateLabel: string, rest: string] {
  const colon = title.indexOf(": ");
  return colon < 0 ? ["", title] : [title.slice(0, colon + 1), title.slice(colon + 1)];
}

export default function NoticeBoard({ news }: { news: NewsItem[] }) {
  return (
    <div className="overflow-hidden rounded-photo border border-line">
      <h2 id="notice-board-title" className="bg-royal font-serif text-lede font-medium text-white">
        <a href="/notices" className="block px-5 py-4 focus-visible:-outline-offset-4">
          New &amp; Noteworthy
        </a>
      </h2>
      <div
        tabIndex={0}
        role="region"
        aria-labelledby="notice-board-title"
        className="max-h-[26rem] overflow-y-auto overscroll-contain mask-b-from-80% focus-visible:-outline-offset-4"
      >
        <ul className="pb-16">
          {news.map((n) => {
            const [dateLabel, rest] = splitDateLabel(n.title ?? "");
            return (
              <li key={n.id} className="border-b border-line">
                <a href="/notices" className="block px-5 py-3.5 text-small text-ink hover:bg-mist focus-visible:-outline-offset-4">
                  {dateLabel && <b className="text-royal">{dateLabel}</b>}
                  {rest}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
      <div className="px-5 py-1">
        <MoreLink href="/notices">Read More..</MoreLink>
      </div>
    </div>
  );
}

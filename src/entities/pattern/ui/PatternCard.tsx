import { Link } from "react-router";

import { useLocale } from "@/shared/i18n/locale";
import { useMessages } from "@/shared/i18n/messages";
import { Highlight } from "@/shared/ui/Highlight";

import {
  patternHeadword,
  patternPath,
  patternSecondaryName,
  type Pattern,
} from "@/entities/pattern/model/pattern";
import { ThumbnailFrame } from "@/entities/pattern/ui/ThumbnailFrame";

/**
 * Game collection card: a chunky rounded tile on a hard shadow that lifts on hover.
 * The thumbnail sits in an inset frame; a learned pattern wears a stamp badge.
 * Shared by pattern and comparison cards.
 */
export const catalogCardClassName =
  "group relative flex h-full flex-col overflow-hidden rounded-card border-2 border-rule bg-surface p-2.5 shadow-card transition-all hover:-translate-y-1.5 hover:border-marker hover:shadow-card-hover motion-reduce:transition-none motion-reduce:hover:translate-y-0";
export const catalogCardBodyClassName = "flex-1 px-2.5 pt-3.5 pb-2.5";
export const catalogCardHeadwordClassName = "text-headword font-semibold group-hover:text-marker";

export interface PatternCardProps {
  readonly pattern: Pattern;
  /** Current search text; matching parts of the name and summary are highlighted. */
  readonly query?: string;
  /** Matched alias or domain shown when the query does not appear in the visible copy. */
  readonly matchHint?: string | null;
  /** Catalog search string to restore when the user comes back from the detail page. */
  readonly returnSearch?: string;
  /** The player has learned this pattern in the game; shows the stamp badge. */
  readonly learned?: boolean;
}

/**
 * Dictionary-style entry: a live miniature of the pattern, the Korean headword with
 * its English term, and a one-line definition. The whole entry is one link.
 */
export function PatternCard({
  pattern,
  query = "",
  matchHint,
  returnSearch,
  learned = false,
}: PatternCardProps) {
  const locale = useLocale();
  const messages = useMessages();
  const secondaryName = patternSecondaryName(pattern, locale);
  return (
    <Link to={patternPath(pattern)} state={{ returnSearch }} className={catalogCardClassName}>
      <span className="relative block overflow-hidden rounded-surface">
        <ThumbnailFrame load={pattern.loadThumbnail} />
        {learned ? (
          <span className="absolute top-2.5 right-2.5 flex -rotate-6 items-center gap-1 rounded-full bg-mint px-2.5 py-1 text-micro font-semibold text-mint-ink shadow-card">
            <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="size-3.5">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M16.7 5.3a1 1 0 0 1 0 1.4l-7 7a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4l3.3 3.3 6.3-6.3a1 1 0 0 1 1.4 0Z"
              />
            </svg>
            {messages.catalog.learnedStamp}
          </span>
        ) : null}
      </span>
      <div className={catalogCardBodyClassName}>
        <h3 className="flex flex-col">
          <span className={catalogCardHeadwordClassName}>
            <Highlight text={patternHeadword(pattern, locale)} query={query} />
          </span>
          {secondaryName ? (
            <>
              {" "}
              <span className="text-caption font-normal text-graphite">
                <Highlight text={secondaryName} query={query} />
              </span>
            </>
          ) : null}
        </h3>
        {pattern.example ? (
          <p className="mt-2 text-caption font-medium text-graphite">
            <Highlight
              text={`${pattern.example.service} · ${pattern.example.title}`}
              query={query}
            />
          </p>
        ) : null}
        <p
          className={
            pattern.example ? "mt-1 text-body-sm text-ink/80" : "mt-2 text-body-sm text-ink/80"
          }
        >
          <Highlight text={pattern.summary} query={query} />
        </p>
        {matchHint ? (
          <p className="mt-2 truncate text-micro text-graphite">
            <span className="mr-1 font-medium">{messages.search.matchedBy}</span>{" "}
            <Highlight text={matchHint} query={query} />
          </p>
        ) : null}
      </div>
      <span className="sr-only">{messages.catalog.demo}</span>
    </Link>
  );
}

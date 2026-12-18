import { useEffect, useState } from "react";
import { patternPath } from "@/entities/pattern/model/pattern";
import { Link, useParams } from "react-router";

import { COMPARISON_GUIDES } from "@/entities/pattern/catalog/comparisons/comparisonGuides";
import {
  COMPARISON_TOPIC,
  catalogCategoryHref,
  comparisonSlug,
  type RoadmapEntry,
} from "@/entities/pattern/catalog/roadmap";
import { findPatternByTerm } from "@/entities/pattern/catalog/roadmapLinks";
import type { ComparisonBreakdown } from "@/entities/pattern/catalog/comparisons/comparisonBreakdowns";
import {
  comparisonBreakdown,
  comparisonGroupName,
  comparisonQuestion,
  comparisonScenario,
  comparisonTitle,
  roadmapEntryText,
} from "@/entities/pattern/i18n/catalogText";
import { patternHeadword } from "@/entities/pattern/model/pattern";
import { normalizeSearchText } from "@/features/search-patterns/model/searchPatterns";
import { roadmapEntryMatcher } from "@/features/search-patterns/model/searchRoadmap";
import { NotFoundView } from "@/shared/ui/feedback/NotFoundView";
import { CatalogBreadcrumb } from "@/entities/pattern/ui/CatalogBreadcrumb";
import { useLocale, type Locale } from "@/shared/i18n/locale";
import { useMessages } from "@/shared/i18n/messages";
import { Highlight } from "@/shared/ui/Highlight";
import { Button } from "@/shared/ui/primitives/Button";
import { textLinkClassName } from "@/shared/ui/primitives/textLink";
import { PatternPreview } from "@/widgets/pattern-detail/ui/PatternPreview";

const comparisons = COMPARISON_TOPIC?.entries ?? [];

function pairDescription(pair: RoadmapEntry, locale: Locale) {
  return COMPARISON_TOPIC
    ? roadmapEntryText(COMPARISON_TOPIC, pair, locale).description
    : pair.description;
}

function pairQuestion(slug: string, locale: Locale) {
  return comparisonQuestion(slug, COMPARISON_GUIDES[slug]?.question ?? "", locale);
}

/** True when any whitespace-separated search token appears in the normalized description. */
function matchesDescription(description: string, query: string): boolean {
  const tokens = query.split(/\s+/).map(normalizeSearchText).filter(Boolean);
  if (tokens.length === 0) return false;
  const normalized = normalizeSearchText(description);
  return tokens.some((token) => normalized.includes(token));
}

const groupNames = [...new Set(comparisons.map((pair) => pair.group))];

export function ComparisonPage() {
  const { slug } = useParams();
  return slug ? <ComparisonDetail slug={slug} /> : <ComparisonIndex />;
}

function ComparisonIndex() {
  const locale = useLocale();
  const messages = useMessages();
  const [query, setQuery] = useState("");
  const trimmedQuery = query.trim();
  const matches = roadmapEntryMatcher(query, locale);
  const topic = COMPARISON_TOPIC;
  const matching = topic ? comparisons.filter((pair) => matches(topic, pair)) : [];

  return (
    <div className="mx-auto max-w-page px-4 pt-8 pb-24 sm:px-6">
      <title>{`${messages.comparison.title} · YEDI UI GAME`}</title>
      <CatalogBreadcrumb
        parents={[{ label: messages.comparison.title, to: catalogCategoryHref("ui-comparison") }]}
        current={messages.comparison.index}
      />
      <h1 className="mt-8 text-display font-semibold">{messages.comparison.title}</h1>
      <p className="mt-3 text-lead text-graphite">{messages.comparison.lead}</p>
      <label className="mt-8 grid max-w-search gap-1 text-caption">
        {messages.comparison.search}
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="min-h-11 rounded-input border border-rule-strong bg-paper px-3 text-body"
        />
      </label>
      {trimmedQuery !== "" && matching.length > 0 ? (
        <p role="status" className="mt-2 text-caption text-graphite">
          {messages.comparison.count(matching.length)}
        </p>
      ) : null}
      {groupNames.map((group) => {
        const pairs = matching.filter((pair) => pair.group === group);
        if (pairs.length === 0) return null;
        return (
          <section key={group} className="mt-10 border-t border-rule pt-6">
            <h2 className="text-title font-medium">{comparisonGroupName(group, locale)}</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {pairs.map((pair) => {
                const slug = comparisonSlug(pair);
                const title = comparisonTitle(pair, locale);
                const question = pairQuestion(slug, locale);
                const description = pairDescription(pair, locale);
                const showDescription =
                  trimmedQuery !== "" && matchesDescription(description, trimmedQuery);
                return (
                  <li key={pair.name}>
                    <Link
                      to={`/compare/${slug}`}
                      className="group block h-full rounded-surface bg-field p-4 hover:bg-field-hover"
                    >
                      <h3 className="flex flex-col">
                        <span className="text-headword font-semibold underline-offset-4 group-hover:underline">
                          <Highlight text={title} query={query} />
                        </span>
                        {locale === "en" ? null : (
                          <>
                            {" "}
                            <span className="text-caption font-normal text-graphite">
                              <Highlight text={pair.name} query={query} />
                            </span>
                          </>
                        )}
                      </h3>
                      {question ? (
                        <p className="mt-2 text-body-sm text-ink/80">
                          <Highlight text={question} query={query} />
                        </p>
                      ) : null}
                      {showDescription ? (
                        <p className="mt-2.5 border-t border-rule pt-2 text-caption text-graphite">
                          <span className="mr-1.5 text-micro font-medium text-graphite">
                            {messages.comparison.descriptionLabel}
                          </span>
                          <Highlight text={description} query={query} />
                        </p>
                      ) : null}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
      {matching.length === 0 && (
        <p role="status" className="mt-8 text-body">
          {messages.comparison.empty}
        </p>
      )}
    </div>
  );
}

type Breakdowns = Readonly<Record<string, ComparisonBreakdown>>;

type BreakdownsState =
  | { readonly status: "ready"; readonly breakdowns: Breakdowns }
  | { readonly status: "loading" | "failed"; readonly breakdowns?: never };

let loadedBreakdowns: Breakdowns | undefined;

/**
 * The Korean breakdowns, loaded once on the first comparison page so the catalog stays small.
 * A failed load is not cached; `retry` starts a new attempt.
 */
function useBreakdowns(): BreakdownsState & { readonly retry: () => void } {
  const [attempt, setAttempt] = useState(0);
  const [state, setState] = useState<BreakdownsState>(() =>
    loadedBreakdowns ? { status: "ready", breakdowns: loadedBreakdowns } : { status: "loading" },
  );
  const ready = state.status === "ready";
  useEffect(() => {
    // Check this page's state, not the cache: another page may fill the cache after this one
    // read it. Importing a module that already loaded resolves at once.
    if (ready) return;
    let live = true;
    import("@/entities/pattern/catalog/comparisons/comparisonBreakdowns").then(
      (module) => {
        loadedBreakdowns = module.COMPARISON_BREAKDOWNS;
        if (live) setState({ status: "ready", breakdowns: loadedBreakdowns });
      },
      () => {
        if (live) setState({ status: "failed" });
      },
    );
    return () => {
      live = false;
    };
  }, [attempt, ready]);
  return {
    ...state,
    retry: () => {
      setState({ status: "loading" });
      setAttempt((count) => count + 1);
    },
  };
}

const CHECK_PATH =
  "M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z";

const tableRow = "grid grid-cols-2 sm:grid-cols-[9rem_minmax(0,1fr)_minmax(0,1fr)]";
const sideCell = "px-4 sm:border-l sm:border-rule sm:px-5";

/** What both sides share, a table of what sets them apart, and the question that decides. */
function Breakdown({
  pair,
  breakdown,
}: {
  readonly pair: RoadmapEntry;
  readonly breakdown: ComparisonBreakdown;
}) {
  const locale = useLocale();
  const messages = useMessages();
  const names = (locale === "en" ? pair.name : pair.nameKo).split(" / ");
  // Link each pattern once; both sides of "Required / Optional" are the same pattern.
  const patterns = pair.name
    .split(" / ")
    .map(findPatternByTerm)
    .map((pattern, index, all) => (all.indexOf(pattern) === index ? pattern : undefined));
  const picks = [breakdown.summary.first, breakdown.summary.second];
  return (
    <>
      <section aria-labelledby="comparison-shared" className="mt-10 border-t border-rule pt-6">
        <h2 id="comparison-shared" className="text-title font-medium">
          {messages.comparison.shared}
        </h2>
        <ul className="mt-5 space-y-3">
          {breakdown.shared.map((item) => (
            <li key={item} className="flex gap-3 text-body">
              <svg
                viewBox="0 0 20 20"
                fill="currentColor"
                aria-hidden="true"
                className="mt-1.5 size-4 shrink-0 text-positive"
              >
                <path d={CHECK_PATH} />
              </svg>
              {item}
            </li>
          ))}
        </ul>
      </section>
      <section aria-labelledby="comparison-differences" className="mt-10 border-t border-rule pt-6">
        <h2 id="comparison-differences" className="text-title font-medium">
          {messages.comparison.differences}
        </h2>
        {/* ARIA roles keep the table semantics while small screens stack each row's label. */}
        <div
          role="table"
          aria-labelledby="comparison-differences"
          className="mt-5 overflow-hidden rounded-surface border border-rule"
        >
          <div role="row" className={`${tableRow} bg-field`}>
            <span role="columnheader" className="max-sm:sr-only">
              <span className="sr-only">{messages.comparison.aspect}</span>
            </span>
            {names.map((name) => (
              <span
                key={name}
                role="columnheader"
                className={`${sideCell} py-3 text-headword font-semibold`}
              >
                {name}
              </span>
            ))}
          </div>
          {breakdown.differences.map((row) => (
            <div key={row.label} role="row" className={`${tableRow} border-t border-rule`}>
              <span
                role="rowheader"
                className="col-span-2 px-4 pt-3 text-caption text-graphite sm:col-span-1 sm:px-5 sm:py-3.5 sm:text-body-sm"
              >
                {row.label}
              </span>
              {[row.first, row.second].map((value, index) => (
                <span
                  key={index}
                  role="cell"
                  className={`${sideCell} pt-1 pb-3 text-body-sm sm:py-3.5 sm:text-body`}
                >
                  {value}
                </span>
              ))}
            </div>
          ))}
        </div>
      </section>
      <section aria-labelledby="comparison-summary" className="mt-10 border-t border-rule pt-6">
        <h2 id="comparison-summary" className="text-title font-medium">
          {messages.comparison.summary}
        </h2>
        <p className="mt-3 text-lead">{breakdown.summary.question}</p>
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {names.map((name, index) => {
            const pattern = patterns[index];
            return (
              <li
                key={name}
                className="flex items-center justify-between gap-4 rounded-surface bg-field px-5 py-4"
              >
                <p className="text-body-sm text-graphite">
                  {picks[index]}
                  <span className="block text-headword font-semibold text-ink">{name}</span>
                </p>
                {pattern ? (
                  <Link
                    to={patternPath(pattern)}
                    className={`${textLinkClassName} shrink-0 text-body-sm`}
                  >
                    {messages.comparison.pattern(patternHeadword(pattern, locale))}
                  </Link>
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>
    </>
  );
}

function ComparisonDetail({ slug }: { readonly slug: string }) {
  const locale = useLocale();
  const messages = useMessages();
  const { status, breakdowns, retry } = useBreakdowns();
  const pair = comparisons.find((entry) => comparisonSlug(entry) === slug);
  if (!pair) return <NotFoundView />;
  const demo = COMPARISON_GUIDES[slug];
  const title = comparisonTitle(pair, locale);
  const korean = breakdowns?.[slug];
  const breakdown = korean && comparisonBreakdown(slug, korean, locale);
  return (
    <div className="mx-auto max-w-page px-4 pt-8 pb-24 sm:px-6">
      <title>{`${title} · YEDI UI GAME`}</title>
      <CatalogBreadcrumb
        parents={[{ label: messages.comparison.title, to: catalogCategoryHref("ui-comparison") }]}
        current={title}
      />
      <header className="mt-8">
        <p className="text-caption text-graphite">{comparisonGroupName(pair.group, locale)}</p>
        <h1 className="mt-2 text-display font-semibold">{title}</h1>
        {locale === "en" ? null : <p className="mt-2 text-headword text-graphite">{pair.name}</p>}
      </header>
      {demo ? (
        <section aria-labelledby="comparison-preview" className="mt-8">
          <h2 id="comparison-preview" className="sr-only">
            {messages.comparison.preview}
          </h2>
          <p className="mb-3 text-body text-graphite">
            {comparisonScenario(slug, demo.scenario, locale)}
          </p>
          <PatternPreview key={slug} loadPreview={demo.loadPreview} />
        </section>
      ) : null}
      {breakdown ? (
        <Breakdown pair={pair} breakdown={breakdown} />
      ) : status === "failed" ? (
        <div
          role="alert"
          className="mt-10 flex flex-wrap items-center gap-3 text-body text-graphite"
        >
          {messages.detail.guideFailed}
          <Button onClick={retry}>{messages.detail.retry}</Button>
        </div>
      ) : status === "loading" ? (
        <div aria-busy="true" aria-label={messages.detail.guideLoading} />
      ) : null}
    </div>
  );
}

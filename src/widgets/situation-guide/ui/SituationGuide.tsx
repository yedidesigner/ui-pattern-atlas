import { createContext, useContext, useEffect, useRef, type ReactNode } from "react";
import { Link, useLocation } from "react-router";

import { findPatternBySlug } from "@/entities/pattern/catalog";
import { catalogCategoryHref, FLOWS_TAB } from "@/entities/pattern/catalog/roadmap";
import { patternHeadword, patternPath } from "@/entities/pattern/model/pattern";
import { CatalogBreadcrumb } from "@/entities/pattern/ui/CatalogBreadcrumb";
import { buildGuideMarkdown, type GuidePage } from "@/features/copy-page/model/guideMarkdown";
import { CopyMarkdownButton } from "@/features/copy-page/ui/CopyPageButton";
import { useLocale } from "@/shared/i18n/locale";
import { useMessages } from "@/shared/i18n/messages";
import { BackToTopButton } from "@/shared/ui/BackToTopButton";
import {
  InlineLinks,
  OutlineLinks,
  PageOutline,
  SectionAnchor,
} from "@/shared/ui/page-outline/PageOutline";
import { Button } from "@/shared/ui/primitives/Button";
import { textLinkClassName } from "@/shared/ui/primitives/textLink";
import { ResetDemoButton } from "@/widgets/pattern-detail/ui/PatternPreview";
import { GUIDES } from "@/widgets/situation-guide/model/guides";

/** What the parts of a guide show right now, for copying the page as text. */
type GuideState = { -readonly [K in "conditions" | "method" | "choice"]?: GuidePage[K] };

const GuideStateContext = createContext<{ current: GuideState } | null>(null);

/** Hands what a part of the guide shows to the page, after each render. */
function useGuideState<K extends keyof GuideState>(key: K, value: GuideState[K]) {
  const stateRef = useContext(GuideStateContext);
  useEffect(() => {
    if (stateRef) stateRef.current[key] = value;
  });
}

/** Up to three other flows, starting after this one in index order. */
function otherFlows(pathname: string) {
  // The router also matches the address with a trailing slash.
  const path = pathname.replace(/\/+$/, "");
  const index = GUIDES.findIndex((guide) => guide.path === path);
  return [...GUIDES.slice(index + 1), ...GUIDES.slice(0, Math.max(index, 0))].slice(0, 3);
}

/**
 * Parts shared by the user flow guides: one service flow from start to finish as a demo,
 * conditions to change above it, the ways of doing its key step as tabs, and below it the choice
 * that fits the current conditions with what each way gives and costs.
 */
export function SituationGuide({
  entry,
  title,
  steps,
  children,
}: {
  readonly entry: string;
  readonly title: string;
  readonly steps: readonly string[];
  readonly children: ReactNode;
}) {
  const messages = useMessages();
  const t = messages.guides;
  const { pathname } = useLocation();
  const heading = useRef<HTMLHeadingElement>(null);
  const stateRef = useRef<GuideState>({});
  const others = otherFlows(pathname).map((guide) => ({
    to: guide.path,
    label: messages[guide.messages].entry,
  }));
  const sections = [
    { id: "preview", label: messages.detail.preview },
    { id: "recommendation", label: t.recommendation },
    { id: "tradeoffs", label: t.tradeoffs },
    { id: "related", label: t.related },
  ];
  /** The page as it is set up at the moment of the click. */
  function markdown() {
    return Promise.resolve(
      buildGuideMarkdown(
        {
          title,
          entry,
          steps,
          labels: {
            series: t.series,
            steps: t.steps,
            shown: t.shown,
            recommendation: t.recommendation,
            tradeoffs: t.tradeoffs,
            good: t.good,
            bad: t.bad,
            related: t.related,
          },
          ...stateRef.current,
        },
        window.location.href,
      ),
    );
  }
  return (
    <div className="mx-auto max-w-page px-4 pt-8 pb-24 sm:px-6">
      <title>{`${entry} · YEDI UI GAME`}</title>
      <CatalogBreadcrumb
        parents={[{ label: t.series, to: catalogCategoryHref(FLOWS_TAB) }]}
        current={entry}
      />
      <div className="mt-8 grid grid-cols-1 gap-x-16 lg:grid-cols-[minmax(0,1fr)_11rem]">
        <article className="min-w-0">
          <header className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
            <div className="min-w-0">
              <p className="text-caption text-graphite">{entry}</p>
              <h1 ref={heading} tabIndex={-1} className="mt-2 text-display font-semibold">
                {title}
              </h1>
              <FlowSteps steps={steps} className="mt-3" />
            </div>
            <CopyMarkdownButton markdown={markdown} />
          </header>
          <GuideStateContext value={stateRef}>
            <div id="preview" className="scroll-mt-20">
              {children}
            </div>
          </GuideStateContext>
          <InlineLinks label={t.others} links={others} />
        </article>
        <PageOutline sections={sections}>
          <OutlineLinks label={t.others} links={others} />
        </PageOutline>
      </div>
      <BackToTopButton headingRef={heading} />
    </div>
  );
}

/** The flow guides as a list: each flow's name, the question it answers and its steps. */
export function FlowList({
  label,
  guides,
}: {
  readonly label: string;
  readonly guides: readonly (typeof GUIDES)[number][];
}) {
  const messages = useMessages();
  return (
    <ul aria-label={label} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {guides.map((guide) => {
        const copy = messages[guide.messages];
        return (
          <li
            key={guide.path}
            className="rounded-card border-2 border-rule bg-surface p-5 shadow-card transition-all hover:-translate-y-1 hover:border-marker hover:shadow-card-hover motion-reduce:transition-none"
          >
            <Link to={guide.path} className="group block">
              <h3 className="text-headword font-semibold group-hover:text-marker">{copy.entry}</h3>
              <p className="mt-1 text-body-sm text-ink/80">{copy.title}</p>
            </Link>
            <FlowSteps steps={copy.steps} className="mt-2" />
          </li>
        );
      })}
    </ul>
  );
}

/** The steps of a flow on one line, joined by arrows. */
export function FlowSteps({
  steps,
  className = "",
}: {
  readonly steps: readonly string[];
  readonly className?: string;
}) {
  const t = useMessages().guides;
  return (
    <ol
      aria-label={t.steps}
      className={`flex flex-wrap items-center gap-x-2 text-body-sm text-graphite ${className}`}
    >
      {steps.map((step, index) => (
        <li key={step} className="flex items-center gap-x-2">
          {index > 0 && <span aria-hidden="true">→</span>}
          {step}
        </li>
      ))}
    </ol>
  );
}

/**
 * The conditions panel. The summary has one fixed slot per condition, so changing one never
 * reflows the demo below.
 */
export function GuideConditions({
  legend,
  summary,
  children,
}: {
  readonly legend: string;
  readonly summary: readonly string[];
  readonly children: ReactNode;
}) {
  const t = useMessages().guides;
  useGuideState("conditions", { legend, summary });
  return (
    <fieldset className="mt-4 rounded-surface border border-rule px-4 pt-3 pb-2 sm:px-5">
      <legend className="float-left w-full text-caption font-medium text-ink">{legend}</legend>
      <div className="clear-both flex flex-wrap items-center gap-x-6 gap-y-1 pt-1 text-caption">
        {children}
      </div>
      <ul
        aria-label={t.summaryLabel}
        className="mt-1 grid gap-x-5 border-t border-rule pt-2 text-caption text-graphite md:grid-cols-2 lg:flex lg:flex-wrap"
      >
        {summary.map((line, index) => (
          <li key={index}>{line}</li>
        ))}
      </ul>
    </fieldset>
  );
}

export interface GuideOption<T> {
  readonly value: T;
  readonly label: string;
}

/** A condition with a few values, as a segmented control of pressed buttons. */
export function SegmentedCondition<T extends string | number | boolean>({
  label,
  options,
  value,
  onChange,
}: {
  readonly label: string;
  readonly options: readonly GuideOption<T>[];
  readonly value: T;
  readonly onChange: (value: T) => void;
}) {
  return (
    <div role="group" aria-label={label} className="flex min-h-11 items-center gap-2">
      <span className="text-graphite">{label}</span>
      <span className="inline-flex flex-wrap rounded-control bg-field p-0.5">
        {options.map((option) => (
          <Button
            key={String(option.value)}
            aria-pressed={value === option.value}
            className="min-h-9 px-3 aria-pressed:bg-paper aria-pressed:font-semibold aria-pressed:text-ink aria-pressed:ring-1 aria-pressed:ring-rule-strong"
            onClick={() => onChange(option.value)}
          >
            {option.label}
          </Button>
        ))}
      </span>
    </div>
  );
}

/** A condition that is on or off. */
export function CheckboxCondition({
  label,
  checked,
  disabled = false,
  onChange,
}: {
  readonly label: string;
  readonly checked: boolean;
  readonly disabled?: boolean;
  readonly onChange: (checked: boolean) => void;
}) {
  return (
    <label
      className={`flex min-h-11 items-center gap-2 ${disabled ? "text-graphite" : "cursor-pointer"}`}
    >
      <input
        type="checkbox"
        className="size-4 accent-ink"
        checked={checked}
        disabled={disabled}
        onChange={(event) => onChange(event.target.checked)}
      />
      {label}
    </label>
  );
}

/** The ways of doing the task, as tabs above the demo, with the demo's reset button. */
export function MethodTabs<T extends string>({
  legend,
  name,
  options,
  value,
  onChange,
  onReset,
}: {
  readonly legend: string;
  readonly name: string;
  readonly options: readonly GuideOption<T>[];
  readonly value: T;
  readonly onChange: (value: T) => void;
  readonly onReset: () => void;
}) {
  useGuideState("method", {
    legend,
    options: options.map((option) => option.label),
    shown: options.find((option) => option.value === value)?.label ?? "",
  });
  return (
    <div className="mt-8 mb-4 flex flex-wrap items-end justify-between gap-x-3 border-b border-rule">
      <fieldset className="min-w-0">
        <legend className="sr-only">{legend}</legend>
        <div className="flex flex-wrap gap-x-5 sm:gap-x-6">
          {options.map((option) => (
            <label key={option.value} className="relative cursor-pointer">
              <input
                type="radio"
                name={name}
                value={option.value}
                checked={value === option.value}
                onChange={() => onChange(option.value)}
                className="peer sr-only"
              />
              {/* An invisible bold copy of the label holds the selected width, so choosing a tab never
                  widens the row and wraps it onto a second line. */}
              <span className="-mb-px inline-flex min-h-11 flex-col justify-center border-b-2 border-transparent text-body-sm whitespace-nowrap text-graphite hover:text-ink peer-checked:border-ink peer-checked:font-semibold peer-checked:text-ink peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2">
                {option.label}
                <span aria-hidden="true" className="invisible h-0 overflow-hidden font-semibold">
                  {option.label}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>
      <div className="mb-1.5">
        <ResetDemoButton onReset={onReset} />
      </div>
    </div>
  );
}

export interface GuideTradeoff {
  readonly label: string;
  readonly good: string;
  readonly bad: string;
}

/**
 * The choice that fits the current conditions and why, what each way gives and costs, and the
 * catalog patterns the demo uses.
 */
export function GuideChoice({
  choice,
  reason,
  note,
  also,
  tradeoffs,
  relatedSlugs,
}: {
  readonly choice: string;
  readonly reason: string;
  readonly note?: string;
  /** A second, smaller pick the same conditions point to, such as how to lay out the list. */
  readonly also?: { readonly label: string; readonly choice: string; readonly reason: string };
  readonly tradeoffs: readonly GuideTradeoff[];
  readonly relatedSlugs: readonly string[];
}) {
  const t = useMessages().guides;
  const locale = useLocale();
  const related = relatedSlugs.map((slug) => findPatternBySlug(slug)!);
  useGuideState("choice", {
    choice,
    reason,
    note,
    also,
    tradeoffs,
    related: related.map((pattern) => ({
      name: patternHeadword(pattern, locale),
      path: patternPath(pattern),
    })),
  });
  return (
    <section
      id="recommendation"
      aria-labelledby="choice-heading"
      className="mt-10 scroll-mt-20 border-t border-rule pt-6"
    >
      <h2 id="choice-heading" className="text-title font-medium">
        <SectionAnchor id="recommendation">{t.recommendation}</SectionAnchor>
      </h2>
      <div
        className="mt-5 rounded-surface bg-field px-5 py-4"
        aria-live="polite"
        aria-atomic="true"
      >
        <p className="text-headword font-semibold">{choice}</p>
        <p className="mt-1 text-body text-graphite">{reason}</p>
        {note && <p className="mt-1 text-body-sm text-graphite">{note}</p>}
        {also && (
          <p className="mt-3 border-t border-rule pt-3 text-body-sm">
            <span className="text-graphite">{also.label}</span>{" "}
            <span className="font-semibold">{also.choice}</span>{" "}
            <span className="text-graphite">{also.reason}</span>
          </p>
        )}
      </div>
      <h3 id="tradeoffs" className="mt-8 scroll-mt-20 text-body font-semibold">
        <SectionAnchor id="tradeoffs" markClassName="text-body">
          {t.tradeoffs}
        </SectionAnchor>
      </h3>
      <ul
        className={`mt-3 grid gap-x-6 gap-y-5 md:grid-cols-2 ${tradeoffs.length > 2 ? "lg:grid-cols-3" : ""}`}
      >
        {tradeoffs.map((item) => (
          <li key={item.label} className="border-t border-rule pt-3">
            <h4 className="text-body-sm font-semibold">{item.label}</h4>
            <p className="mt-1.5 text-body-sm">
              <span className="text-graphite">{t.good}</span> {item.good}
            </p>
            <p className="mt-1 text-body-sm">
              <span className="text-graphite">{t.bad}</span> {item.bad}
            </p>
          </li>
        ))}
      </ul>
      <nav
        id="related"
        aria-label={t.related}
        className="mt-5 flex scroll-mt-20 flex-wrap items-baseline gap-x-4 gap-y-2 text-caption"
      >
        <span className="text-graphite">{t.related}</span>
        {related.map((pattern) => (
          <Link key={pattern.slug} to={patternPath(pattern)} className={textLinkClassName}>
            {patternHeadword(pattern, locale)}
          </Link>
        ))}
      </nav>
    </section>
  );
}

/** A short notice over the bottom of the demo. Keyed by id so a repeat notice shows again. */
export function DemoToast({ toast }: { readonly toast: { id: number; text: string } | null }) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-4"
    >
      {toast && (
        <p
          key={toast.id}
          className="rounded-control bg-canvas-ink px-4 py-2.5 text-center text-body-sm text-canvas-raised shadow-overlay"
        >
          {toast.text}
        </p>
      )}
    </div>
  );
}

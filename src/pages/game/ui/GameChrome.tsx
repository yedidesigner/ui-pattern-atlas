import type { ReactNode } from "react";
import { Link } from "react-router";

import { useMessages } from "@/shared/i18n/messages";
import { navLinkClassName } from "@/shared/ui/primitives/textLink";

import type { PatternStatus } from "@/pages/game/model/progress";

/** Shared page frame for the game screens, matching the catalog pages' container. */
export function GamePageShell({
  title,
  children,
}: {
  readonly title: string;
  readonly children: ReactNode;
}) {
  return (
    <div className="mx-auto max-w-page px-4 pt-6 pb-24 sm:px-6 sm:pt-10">
      <title>{`${title} · YEDI UI GAME`}</title>
      {children}
    </div>
  );
}

/** Chunky game gauge: a thick rounded track with a striped fill. */
export function GameProgressBar({
  value,
  total,
  label,
  tone = "marker",
}: {
  readonly value: number;
  readonly total: number;
  readonly label: string;
  readonly tone?: "marker" | "sunny" | "mint" | "accent";
}) {
  const percent = total === 0 ? 0 : Math.round((value / total) * 100);
  const fill =
    tone === "sunny"
      ? "bg-sunny"
      : tone === "mint"
        ? "bg-mint"
        : tone === "accent"
          ? "bg-accent"
          : "bg-marker";
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={total}
      className="h-4 overflow-hidden rounded-full border-2 border-rule bg-field"
    >
      <div
        className={`h-full rounded-full transition-[width] duration-500 motion-reduce:transition-none ${fill}`}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

/** Circular progress ring with the percentage in the middle, for the hero panel. */
export function GameProgressRing({
  value,
  total,
  label,
}: {
  readonly value: number;
  readonly total: number;
  readonly label: string;
}) {
  const percent = total === 0 ? 0 : Math.round((value / total) * 100);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={total}
      className="relative size-32 shrink-0 sm:size-36"
    >
      <svg viewBox="0 0 128 128" className="size-full -rotate-90" aria-hidden="true">
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          strokeWidth="13"
          className="stroke-hero-muted/30"
        />
        <circle
          cx="64"
          cy="64"
          r={radius}
          fill="none"
          strokeWidth="13"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - (percent / 100) * circumference}
          className="stroke-sunny transition-[stroke-dashoffset] duration-700 motion-reduce:transition-none"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-hero-ink">
        <span className="text-score font-semibold tabular-nums">{percent}%</span>
        <span className="text-micro font-medium text-hero-muted tabular-nums">
          {value}/{total}
        </span>
      </div>
    </div>
  );
}

/** Small pill badge for XP, streaks and levels. */
export function GameBadge({
  tone = "field",
  children,
}: {
  readonly tone?: "field" | "sunny" | "accent" | "mint" | "hero";
  readonly children: ReactNode;
}) {
  const className =
    tone === "sunny"
      ? "bg-sunny text-sunny-ink"
      : tone === "accent"
        ? "bg-accent text-accent-ink"
        : tone === "mint"
          ? "bg-mint text-mint-ink"
          : tone === "hero"
            ? "bg-hero-muted/20 text-hero-ink"
            : "bg-field text-ink";
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-caption font-semibold ${className}`}
    >
      {children}
    </span>
  );
}

/** Back link + big title block shared by the collection, review and play screens. */
export function GamePageHeader({
  title,
  lead,
  children,
}: {
  readonly title: string;
  readonly lead?: ReactNode;
  readonly children?: ReactNode;
}) {
  const messages = useMessages();
  return (
    <div className="animate-rise motion-reduce:animate-none">
      <Link to="/game" className={`text-caption font-medium ${navLinkClassName}`}>
        ← {messages.game.backHome}
      </Link>
      <h1 className="mt-3 text-display font-semibold tracking-tight">{title}</h1>
      {lead ? <p className="mt-2 max-w-2xl text-lead text-graphite">{lead}</p> : null}
      {children}
    </div>
  );
}

export function StatusBadge({ status }: { readonly status: PatternStatus }) {
  const messages = useMessages();
  const label =
    status === "learned"
      ? messages.game.statusLearned
      : status === "learning"
        ? messages.game.statusLearning
        : messages.game.statusUnlearned;
  const className =
    status === "learned"
      ? "bg-mint text-mint-ink"
      : status === "learning"
        ? "bg-sunny text-sunny-ink"
        : "bg-field text-graphite";
  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-micro font-semibold ${className}`}
    >
      {status === "learned" ? (
        <svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true" className="size-3.5">
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M16.7 5.3a1 1 0 0 1 0 1.4l-7 7a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4l3.3 3.3 6.3-6.3a1 1 0 0 1 1.4 0Z"
          />
        </svg>
      ) : null}
      {label}
    </span>
  );
}

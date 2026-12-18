import type { ReactNode } from "react";

import { useMessages } from "@/shared/i18n/messages";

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
    <div className="mx-auto max-w-page px-4 pt-8 pb-24 sm:px-6">
      <title>{`${title} · UI Pattern Atlas`}</title>
      {children}
    </div>
  );
}

export function GameProgressBar({
  value,
  total,
  label,
}: {
  readonly value: number;
  readonly total: number;
  readonly label: string;
}) {
  const percent = total === 0 ? 0 : Math.round((value / total) * 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={total}
      className="h-2 overflow-hidden rounded-tag bg-field"
    >
      <div className="h-full bg-marker" style={{ width: `${percent}%` }} />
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
      ? "bg-marker text-marker-ink"
      : status === "learning"
        ? "bg-field text-ink"
        : "bg-field text-graphite";
  return (
    <span className={`inline-block rounded-tag px-1.5 py-0.5 text-micro font-medium ${className}`}>
      {label}
    </span>
  );
}

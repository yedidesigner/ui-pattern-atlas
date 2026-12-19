import { useState } from "react";
import { Link } from "react-router";

import { PATTERNS } from "@/entities/pattern/catalog";
import { categoryName } from "@/entities/pattern/i18n/catalogText";
import { useLocale } from "@/shared/i18n/locale";
import { useMessages } from "@/shared/i18n/messages";
import { buttonClassName } from "@/shared/ui/primitives/Button";

import { dateKey, dueReviewSlugs, learnedCount, loadProgress } from "@/pages/game/model/progress";
import type { GameMode } from "@/pages/game/model/questions";
import { GAME_WORLDS } from "@/pages/game/model/worlds";
import {
  GameBadge,
  GamePageShell,
  GameProgressBar,
  GameProgressRing,
} from "@/pages/game/ui/GameChrome";

const WORLD_TONES = ["marker", "accent", "sunny", "mint"] as const;

export function GameHomePage() {
  const locale = useLocale();
  const messages = useMessages();
  const [mode, setMode] = useState<GameMode>("situation");
  const [progress] = useState(loadProgress);
  const learned = learnedCount(
    progress,
    PATTERNS.map((pattern) => pattern.slug),
  );
  const due = dueReviewSlugs(progress).length;
  const today = dateKey(new Date());
  const level = Math.floor(progress.xp / 100) + 1;

  const modes: readonly { id: GameMode; title: string; body: string; glyph: string }[] = [
    {
      id: "situation",
      title: messages.game.modeSituation,
      body: messages.game.modeSituationBody,
      glyph: "?",
    },
    { id: "name", title: messages.game.modeName, body: messages.game.modeNameBody, glyph: "▶" },
  ];

  return (
    <GamePageShell title={messages.game.title}>
      {/* Hero: a deep indigo quest panel, not a document heading. */}
      <section className="relative overflow-hidden rounded-card bg-hero px-6 py-10 text-hero-ink shadow-card sm:px-10 sm:py-14">
        <div
          aria-hidden="true"
          className="absolute -top-24 -right-16 size-72 rounded-full bg-marker/50 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="absolute -bottom-32 left-1/3 size-64 rounded-full bg-accent/40 blur-3xl"
        />
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className="absolute top-8 right-8 hidden size-20 animate-float lg:block motion-reduce:animate-none"
        >
          <rect x="14" y="17" width="44" height="38" rx="10" className="fill-accent" />
          <rect x="6" y="11" width="44" height="38" rx="10" className="fill-hero-ink" />
          <path d="M24 21.5v17l14-8.5Z" className="fill-marker" />
          <circle cx="43" cy="24" r="2.6" className="fill-hero" opacity="0.35" />
          <circle cx="43" cy="36" r="2.6" className="fill-hero" opacity="0.35" />
        </svg>
        <div className="relative flex flex-wrap items-center gap-8">
          <div className="min-w-64 flex-1">
            <GameBadge tone="sunny">★ {messages.game.heroBadge}</GameBadge>
            <h1 className="mt-5 text-jumbo font-semibold whitespace-pre-line">
              {messages.game.heroTitle}
            </h1>
            <p className="mt-4 max-w-xl text-lead text-hero-muted">{messages.game.lead}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <GameBadge tone="hero">{messages.game.level(level)}</GameBadge>
              <GameBadge tone="hero">{messages.game.xp(progress.xp)}</GameBadge>
              {progress.streak.count > 0 ? (
                <GameBadge tone="accent">{messages.game.streak(progress.streak.count)}</GameBadge>
              ) : null}
              <GameBadge tone="hero">{messages.game.progress(learned, PATTERNS.length)}</GameBadge>
            </div>
          </div>
          <GameProgressRing
            value={learned}
            total={PATTERNS.length}
            label={messages.game.progress(learned, PATTERNS.length)}
          />
        </div>
      </section>

      {/* Mode pick + today's quest CTA. */}
      <section className="mt-10">
        <h2 className="text-title font-semibold">{messages.game.modePick}</h2>
        <div className="mt-5 grid gap-5 lg:grid-cols-3">
          <div
            className="grid gap-5 sm:grid-cols-2 lg:col-span-2"
            role="radiogroup"
            aria-label={messages.game.title}
          >
            {modes.map((option) => {
              const selected = mode === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => setMode(option.id)}
                  className={`rounded-card border-2 bg-surface p-6 text-left transition-all motion-reduce:transition-none ${
                    selected
                      ? "-translate-y-1 border-marker shadow-card-hover"
                      : "border-rule shadow-card hover:-translate-y-1 hover:border-rule-strong hover:shadow-card-hover"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`flex size-14 items-center justify-center rounded-surface text-score font-semibold ${
                      selected ? "bg-marker text-marker-ink" : "bg-field text-graphite"
                    }`}
                  >
                    {option.glyph}
                  </span>
                  <span className="mt-4 block text-headword font-semibold">{option.title}</span>
                  <span className="mt-1 block text-body-sm text-graphite">{option.body}</span>
                  <span
                    aria-hidden="true"
                    className={`mt-4 inline-block rounded-full px-3 py-1 text-micro font-semibold ${
                      selected ? "bg-marker text-marker-ink" : "bg-field text-graphite"
                    }`}
                  >
                    {selected ? "●" : "○"}
                  </span>
                </button>
              );
            })}
          </div>
          <div className="flex flex-col rounded-card border-2 border-hero-deep bg-hero p-6 text-hero-ink shadow-card">
            <p className="text-caption font-semibold tracking-wide text-sunny uppercase">
              {messages.game.today}
            </p>
            <p className="mt-2 flex-1 text-body-sm text-hero-muted">{messages.game.todayBody}</p>
            <Link
              to={`/game/play?mode=${mode}&seed=today-${today}`}
              className={`${buttonClassName("accent")} mt-5 min-h-14 justify-center text-headword`}
            >
              ▶ {messages.game.today}
            </Link>
            <Link
              to={`/game/play?mode=${mode}`}
              className="mt-3 inline-flex min-h-11 items-center justify-center rounded-full border-2 border-hero-muted/50 px-4 text-caption font-semibold text-hero-ink transition-colors hover:border-hero-ink motion-reduce:transition-none"
            >
              {messages.game.start}
            </Link>
          </div>
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          <Link
            to="/game/collection"
            className="group flex items-center justify-between rounded-card border-2 border-rule bg-surface p-5 shadow-card transition-all hover:-translate-y-1 hover:border-rule-strong hover:shadow-card-hover motion-reduce:transition-none"
          >
            <span>
              <span className="block text-headword font-semibold">{messages.game.collection}</span>
              <span className="mt-0.5 block text-caption text-graphite">
                {messages.game.progress(learned, PATTERNS.length)}
              </span>
            </span>
            <span
              aria-hidden="true"
              className="flex size-11 items-center justify-center rounded-full bg-field text-headword transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
            >
              →
            </span>
          </Link>
          <Link
            to="/game/review"
            className="group flex items-center justify-between rounded-card border-2 border-rule bg-surface p-5 shadow-card transition-all hover:-translate-y-1 hover:border-rule-strong hover:shadow-card-hover motion-reduce:transition-none"
          >
            <span>
              <span className="block text-headword font-semibold">{messages.game.review}</span>
              <span className="mt-0.5 block text-caption text-graphite">
                {due > 0 ? messages.game.reviewDue(due) : messages.game.reviewEmpty}
              </span>
            </span>
            {due > 0 ? (
              <span className="flex size-11 items-center justify-center rounded-full bg-accent text-headword font-semibold text-accent-ink">
                {due}
              </span>
            ) : (
              <span
                aria-hidden="true"
                className="flex size-11 items-center justify-center rounded-full bg-field text-headword transition-transform group-hover:translate-x-1 motion-reduce:transition-none"
              >
                →
              </span>
            )}
          </Link>
        </div>
      </section>

      {/* World map: numbered stage nodes on a path, each with its own gauge. */}
      <section className="mt-16">
        <h2 className="text-display font-semibold">{messages.game.worlds}</h2>
        <p className="mt-2 max-w-2xl text-lead text-graphite">{messages.game.worldsBody}</p>
        <ol className="relative mt-10 grid gap-x-6 gap-y-10 md:grid-cols-2">
          {GAME_WORLDS.map((world, worldIndex) => {
            const worldPatterns = PATTERNS.filter((pattern) =>
              world.categories.includes(pattern.category),
            );
            const worldLearned = learnedCount(
              progress,
              worldPatterns.map((pattern) => pattern.slug),
            );
            const tone = WORLD_TONES[worldIndex % WORLD_TONES.length] ?? "marker";
            const nodeClass =
              tone === "accent"
                ? "bg-accent text-accent-ink"
                : tone === "sunny"
                  ? "bg-sunny text-sunny-ink"
                  : tone === "mint"
                    ? "bg-mint text-mint-ink"
                    : "bg-marker text-marker-ink";
            const cleared = worldLearned === worldPatterns.length && worldPatterns.length > 0;
            return (
              <li
                key={world.id}
                className="relative rounded-card border-2 border-rule bg-surface p-6 pt-8 shadow-card transition-all hover:-translate-y-1 hover:shadow-card-hover motion-reduce:transition-none"
              >
                <span
                  aria-hidden="true"
                  className={`absolute -top-5 left-6 flex size-12 items-center justify-center rounded-full border-4 border-paper text-headword font-semibold shadow-card ${nodeClass}`}
                >
                  {cleared ? "✓" : worldIndex + 1}
                </span>
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-title font-semibold">
                    {messages.game.worldNames[worldIndex]}
                  </h3>
                  <span className="rounded-full bg-field px-3 py-1 text-caption font-semibold tabular-nums">
                    {messages.game.categoryProgress(worldLearned, worldPatterns.length)}
                  </span>
                </div>
                <div className="mt-4">
                  <GameProgressBar
                    value={worldLearned}
                    total={worldPatterns.length}
                    label={messages.game.worldNames[worldIndex] ?? world.id}
                    tone={tone}
                  />
                </div>
                <ul className="mt-5 flex flex-wrap gap-2">
                  {world.categories.map((category) => {
                    const categoryPatterns = PATTERNS.filter(
                      (pattern) => pattern.category === category,
                    );
                    const categoryLearned = learnedCount(
                      progress,
                      categoryPatterns.map((pattern) => pattern.slug),
                    );
                    const done =
                      categoryLearned === categoryPatterns.length && categoryPatterns.length > 0;
                    return (
                      <li key={category}>
                        <Link
                          to={`/game/play?mode=${mode}&category=${category}`}
                          className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border-2 px-3.5 text-caption font-medium transition-all hover:-translate-y-0.5 motion-reduce:transition-none ${
                            done
                              ? "border-mint bg-mint text-mint-ink"
                              : "border-rule bg-paper hover:border-marker hover:text-marker"
                          }`}
                        >
                          {done ? "✓ " : ""}
                          {categoryName(category, locale)}
                          <span
                            className={`text-micro tabular-nums ${done ? "" : "text-graphite"}`}
                          >
                            {messages.game.categoryProgress(
                              categoryLearned,
                              categoryPatterns.length,
                            )}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </li>
            );
          })}
        </ol>
      </section>
    </GamePageShell>
  );
}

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
import { GamePageShell, GameProgressBar } from "@/pages/game/ui/GameChrome";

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

  const modes: readonly { id: GameMode; title: string; body: string }[] = [
    { id: "situation", title: messages.game.modeSituation, body: messages.game.modeSituationBody },
    { id: "name", title: messages.game.modeName, body: messages.game.modeNameBody },
  ];

  return (
    <GamePageShell title={messages.game.title}>
      <h1 className="mt-2 text-display font-semibold">{messages.game.title}</h1>
      <p className="mt-3 max-w-2xl text-lead text-graphite">{messages.game.lead}</p>

      <section className="mt-8 rounded-surface border border-rule p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <p className="text-headword font-semibold">
            {messages.game.progress(learned, PATTERNS.length)}
          </p>
          <p className="text-caption text-graphite">
            {messages.game.xp(progress.xp)}
            {progress.streak.count > 0 ? ` · ${messages.game.streak(progress.streak.count)}` : ""}
          </p>
        </div>
        <div className="mt-3">
          <GameProgressBar
            value={learned}
            total={PATTERNS.length}
            label={messages.game.progress(learned, PATTERNS.length)}
          />
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link to="/game/collection" className={`${buttonClassName("quiet")} min-h-11`}>
            {messages.game.collection}
          </Link>
          <Link to="/game/review" className={`${buttonClassName("quiet")} min-h-11`}>
            {messages.game.review}
            {due > 0 ? ` · ${messages.game.reviewDue(due)}` : ""}
          </Link>
        </div>
      </section>

      <section className="mt-10">
        <div
          className="grid gap-3 sm:grid-cols-2"
          role="radiogroup"
          aria-label={messages.game.title}
        >
          {modes.map((option) => (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={mode === option.id}
              onClick={() => setMode(option.id)}
              className={`rounded-surface border p-5 text-left transition-colors motion-reduce:transition-none ${
                mode === option.id
                  ? "border-ink bg-field"
                  : "border-rule hover:border-rule-strong hover:bg-field"
              }`}
            >
              <span className="text-headword font-semibold">{option.title}</span>
              <span className="mt-1 block text-body-sm text-graphite">{option.body}</span>
            </button>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap gap-3">
          <Link
            to={`/game/play?mode=${mode}&seed=today-${today}`}
            className={`${buttonClassName("primary")} min-h-11`}
          >
            {messages.game.today}
          </Link>
          <Link to={`/game/play?mode=${mode}`} className={`${buttonClassName("quiet")} min-h-11`}>
            {messages.game.start}
          </Link>
        </div>
      </section>

      <section className="mt-14">
        <h2 className="text-title font-medium">{messages.game.worlds}</h2>
        <div className="mt-6 grid gap-8 md:grid-cols-2">
          {GAME_WORLDS.map((world, worldIndex) => {
            const worldPatterns = PATTERNS.filter((pattern) =>
              world.categories.includes(pattern.category),
            );
            const worldLearned = learnedCount(
              progress,
              worldPatterns.map((pattern) => pattern.slug),
            );
            return (
              <div key={world.id} className="rounded-surface border border-rule p-5">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="text-headword font-semibold">
                    {worldIndex + 1}. {messages.game.worldNames[worldIndex]}
                  </h3>
                  <span className="text-caption text-graphite">
                    {messages.game.categoryProgress(worldLearned, worldPatterns.length)}
                  </span>
                </div>
                <div className="mt-3">
                  <GameProgressBar
                    value={worldLearned}
                    total={worldPatterns.length}
                    label={messages.game.worldNames[worldIndex] ?? world.id}
                  />
                </div>
                <ul className="mt-4 flex flex-wrap gap-2">
                  {world.categories.map((category) => {
                    const categoryPatterns = PATTERNS.filter(
                      (pattern) => pattern.category === category,
                    );
                    const categoryLearned = learnedCount(
                      progress,
                      categoryPatterns.map((pattern) => pattern.slug),
                    );
                    return (
                      <li key={category}>
                        <Link
                          to={`/game/play?mode=${mode}&category=${category}`}
                          className="inline-flex min-h-11 items-center gap-1.5 rounded-control border border-rule px-3 text-caption hover:border-rule-strong hover:bg-field"
                        >
                          {categoryName(category, locale)}
                          <span className="text-micro text-graphite">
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
              </div>
            );
          })}
        </div>
      </section>
    </GamePageShell>
  );
}

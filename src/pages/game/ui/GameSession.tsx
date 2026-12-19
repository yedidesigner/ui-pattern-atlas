import { useEffect, useRef, useState, type ComponentType } from "react";
import { Link } from "react-router";

import { categoryName, localizedPatterns } from "@/entities/pattern/i18n/catalogText";
import {
  patternHeadword,
  patternPath,
  patternSecondaryName,
  type Pattern,
  type PatternGuide,
} from "@/entities/pattern/model/pattern";
import { ThumbnailFrame } from "@/entities/pattern/ui/ThumbnailFrame";
import { useLocale } from "@/shared/i18n/locale";
import { useMessages } from "@/shared/i18n/messages";
import { Button, buttonClassName } from "@/shared/ui/primitives/Button";
import { PreviewStage } from "@/shared/ui/primitives/PreviewStage";
import { textLinkClassName } from "@/shared/ui/primitives/textLink";

import {
  dateKey,
  loadProgress,
  recordAnswer,
  saveProgress,
  xpForAnswer,
  type GameProgress,
} from "@/pages/game/model/progress";
import {
  buildChoices,
  seededRandom,
  selectSessionPatterns,
  SESSION_SIZE,
  situationQuestion,
  type GameMode,
} from "@/pages/game/model/questions";
import { GameBadge, GameProgressBar } from "@/pages/game/ui/GameChrome";

interface Question {
  readonly pattern: Pattern;
  readonly guide: PatternGuide;
  readonly choices: readonly Pattern[];
  readonly prompt: string;
}

type SessionState =
  | { readonly status: "loading" }
  | { readonly status: "error" }
  | { readonly status: "ready"; readonly questions: readonly Question[] };

export interface GameSessionProps {
  readonly mode: GameMode;
  /** Candidate pool; defaults to the whole catalog. */
  readonly candidateSlugs?: readonly string[];
  /** When set, the session order is deterministic (today's 10). */
  readonly seed?: string;
  readonly onRestart: () => void;
}

/**
 * One 10-question session: question stage shows the thumbnail only, the explanation
 * stage reveals the guide and the real interactive preview.
 */
export function GameSession({ mode, candidateSlugs, seed, onRestart }: GameSessionProps) {
  const locale = useLocale();
  const messages = useMessages();
  const [session, setSession] = useState<SessionState>({ status: "loading" });
  const [progress, setProgress] = useState<GameProgress>(() => loadProgress());
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [hintUsed, setHintUsed] = useState(false);
  const [combo, setCombo] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [xpEarned, setXpEarned] = useState(0);
  const [finished, setFinished] = useState(false);
  const [preview, setPreview] = useState<{ slug: string; Preview: ComponentType } | null>(null);
  const nextButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let active = true;
    const all = localizedPatterns(locale);
    const pool = candidateSlugs
      ? all.filter((pattern) => candidateSlugs.includes(pattern.slug))
      : all;
    const random = seed ? seededRandom(seed) : Math.random;
    const initialProgress = loadProgress();
    const picked = selectSessionPatterns(pool, initialProgress, SESSION_SIZE, random);
    Promise.all(
      picked.map(async (pattern): Promise<Question> => {
        const guide = await pattern.loadGuide();
        return {
          pattern,
          guide,
          choices: buildChoices(pattern, guide, all, random),
          prompt:
            mode === "situation"
              ? situationQuestion(
                  pattern,
                  guide,
                  locale,
                  initialProgress.entries[pattern.slug]?.seen ?? 0,
                )
              : messages.game.nameQuestion,
        };
      }),
    )
      .then((questions) => {
        if (active) setSession({ status: "ready", questions });
      })
      .catch(() => {
        if (active) setSession({ status: "error" });
      });
    return () => {
      active = false;
    };
    // messages is derived from locale; the session is built once per mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [candidateSlugs, locale, mode, seed]);

  const question = session.status === "ready" ? session.questions[index] : undefined;
  const explained = selected !== null;

  useEffect(() => {
    if (!explained || !question) return;
    let active = true;
    question.pattern
      .loadPreview()
      .then((Preview) => {
        if (active) setPreview({ slug: question.pattern.slug, Preview });
      })
      .catch(() => {
        // The explanation still works without the live preview.
      });
    nextButtonRef.current?.focus();
    return () => {
      active = false;
    };
  }, [explained, question]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (!question || explained || finished) return;
      const choiceIndex = ["1", "2", "3", "4"].indexOf(event.key);
      const choice = question.choices[choiceIndex];
      if (choice) answer(choice.slug);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  function answer(slug: string) {
    if (!question || explained) return;
    const correct = slug === question.pattern.slug;
    const nextCombo = correct ? combo + 1 : 0;
    const xp = correct ? xpForAnswer(combo, hintUsed) : 0;
    setSelected(slug);
    setCombo(nextCombo);
    setCorrectCount((count) => count + (correct ? 1 : 0));
    setXpEarned((total) => total + xp);
    setProgress((current) => {
      const next = recordAnswer(current, question.pattern.slug, correct, xp, dateKey(new Date()));
      saveProgress(next);
      return next;
    });
  }

  function next() {
    if (session.status !== "ready") return;
    if (index + 1 >= session.questions.length) {
      setFinished(true);
      return;
    }
    setIndex(index + 1);
    setSelected(null);
    setHintUsed(false);
    setPreview(null);
  }

  if (session.status === "loading") {
    return (
      <div className="mx-auto max-w-3xl rounded-card border-2 border-rule bg-surface p-10 text-center shadow-card">
        <p className="animate-pulse text-headword font-semibold text-graphite motion-reduce:animate-none">
          {messages.game.loading}…
        </p>
      </div>
    );
  }
  if (session.status === "error" || session.questions.length === 0) {
    return (
      <div className="mx-auto max-w-3xl rounded-card border-2 border-rule bg-surface p-10 text-center shadow-card">
        <p className="text-headword font-semibold">{messages.game.loadFailed}</p>
        <Button variant="primary" className="mt-6 min-h-12" onClick={onRestart}>
          {messages.game.retry}
        </Button>
      </div>
    );
  }
  if (finished || !question) {
    return (
      <section className="relative mx-auto max-w-xl overflow-hidden rounded-card bg-hero px-6 py-12 text-center text-hero-ink shadow-card">
        <div
          aria-hidden="true"
          className="absolute -top-20 left-1/2 size-56 -translate-x-1/2 rounded-full bg-sunny/40 blur-3xl"
        />
        <div className="relative animate-pop motion-reduce:animate-none">
          <p aria-hidden="true" className="text-jumbo">
            ★
          </p>
          <h2 className="mt-2 text-display font-semibold">{messages.game.resultTitle}</h2>
          <p className="mt-3 text-lead text-hero-muted">
            {messages.game.resultBody(correctCount, session.questions.length, xpEarned)}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <GameBadge tone="sunny">+{xpEarned} XP</GameBadge>
            <GameBadge tone="hero">{messages.game.xp(progress.xp)}</GameBadge>
            <GameBadge tone="hero">{messages.game.streak(progress.streak.count)}</GameBadge>
          </div>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button variant="accent" className="min-h-12" onClick={onRestart}>
              ▶ {messages.game.playAgain}
            </Button>
            <Link
              to="/game"
              className="inline-flex min-h-12 items-center rounded-full border-2 border-hero-muted/50 px-5 text-caption font-semibold text-hero-ink transition-colors hover:border-hero-ink motion-reduce:transition-none"
            >
              {messages.game.backHome}
            </Link>
            <Link
              to="/game/collection"
              className="inline-flex min-h-12 items-center rounded-full border-2 border-hero-muted/50 px-5 text-caption font-semibold text-hero-ink transition-colors hover:border-hero-ink motion-reduce:transition-none"
            >
              {messages.game.collection}
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const answerName = patternHeadword(question.pattern, locale);
  const hintAlias = question.pattern.aliases.find(
    (alias) => alias !== question.pattern.nameKo && alias !== question.pattern.name,
  );
  const Preview = preview?.slug === question.pattern.slug ? preview.Preview : null;
  const wasCorrect = selected === question.pattern.slug;

  return (
    <section className="mx-auto max-w-3xl">
      {/* Session HUD: stage dots, combo flame and XP. */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="rounded-full bg-hero px-4 py-1.5 text-caption font-semibold text-hero-ink tabular-nums">
          {messages.game.question(index + 1, session.questions.length)}
        </span>
        <span aria-hidden="true" className="flex items-center gap-1.5">
          {session.questions.map((entry, dotIndex) => (
            <span
              key={entry.pattern.slug}
              className={`size-2.5 rounded-full ${
                dotIndex < index
                  ? "bg-mint"
                  : dotIndex === index
                    ? "size-3.5 bg-sunny ring-2 ring-sunny/40"
                    : "bg-rule-strong/50"
              }`}
            />
          ))}
        </span>
        <span className="flex items-center gap-2">
          {combo >= 2 ? (
            <span className="animate-pop rounded-full bg-accent px-3 py-1.5 text-caption font-semibold text-accent-ink motion-reduce:animate-none">
              {messages.game.combo(combo)}
            </span>
          ) : null}
          <span className="rounded-full bg-sunny px-3 py-1.5 text-caption font-semibold text-sunny-ink tabular-nums">
            {messages.game.xp(progress.xp)}
          </span>
        </span>
      </div>
      <div className="mt-4">
        <GameProgressBar
          value={index + (explained ? 1 : 0)}
          total={session.questions.length}
          label={messages.game.question(index + 1, session.questions.length)}
          tone="sunny"
        />
      </div>

      {/* Question card. */}
      <div
        key={question.pattern.slug}
        className="mt-6 animate-rise rounded-card border-2 border-rule bg-surface p-6 shadow-card motion-reduce:animate-none sm:p-8"
      >
        <h2 className="text-title font-semibold">{question.prompt}</h2>
        <div className="group relative mx-auto mt-6 max-w-md overflow-hidden rounded-surface border-2 border-rule">
          <ThumbnailFrame load={question.pattern.loadThumbnail} />
        </div>

        {!explained && !hintUsed ? (
          <div className="mt-5 text-center">
            <Button className="min-h-11" onClick={() => setHintUsed(true)}>
              {messages.game.hint}
            </Button>
          </div>
        ) : null}
        {hintUsed && !explained ? (
          <p className="mx-auto mt-5 w-fit rounded-full bg-field px-4 py-2 text-center text-body-sm font-medium">
            {messages.game.hintCategory(categoryName(question.pattern.category, locale))}
            {hintAlias ? ` · ${hintAlias}` : ""}
          </p>
        ) : null}

        <div className="mt-6 grid gap-3 sm:grid-cols-2" role="group" aria-label={question.prompt}>
          {question.choices.map((choice, choiceIndex) => {
            const isAnswer = choice.slug === question.pattern.slug;
            const isSelected = choice.slug === selected;
            const stateClass = !explained
              ? "border-rule bg-paper shadow-card hover:-translate-y-1 hover:border-marker hover:shadow-card-hover active:translate-y-0"
              : isAnswer
                ? "animate-pop border-mint bg-mint text-mint-ink shadow-card motion-reduce:animate-none"
                : isSelected
                  ? "animate-shake border-negative bg-negative text-marker-ink motion-reduce:animate-none"
                  : "border-rule bg-paper opacity-50";
            const badgeClass = !explained
              ? "bg-field text-graphite"
              : isAnswer
                ? "bg-mint-ink text-mint"
                : isSelected
                  ? "bg-marker-ink text-negative"
                  : "bg-field text-graphite";
            const secondary = patternSecondaryName(choice, locale);
            return (
              <button
                key={choice.slug}
                type="button"
                disabled={explained}
                onClick={() => answer(choice.slug)}
                className={`flex min-h-16 items-center gap-3 rounded-surface border-2 px-4 py-3 text-left transition-all motion-reduce:transition-none ${stateClass}`}
              >
                <span
                  aria-hidden="true"
                  className={`flex size-9 shrink-0 items-center justify-center rounded-full text-caption font-semibold ${badgeClass}`}
                >
                  {explained && isAnswer ? "✓" : explained && isSelected ? "✕" : choiceIndex + 1}
                </span>
                <span className="min-w-0">
                  <span className="block text-body font-semibold">
                    {patternHeadword(choice, locale)}
                  </span>
                  {secondary ? (
                    <span
                      className={`block text-caption ${
                        explained && (isAnswer || isSelected) ? "opacity-80" : "text-graphite"
                      }`}
                    >
                      {secondary}
                    </span>
                  ) : null}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div aria-live="polite">
        {explained ? (
          <div className="mt-6 animate-rise rounded-card border-2 border-rule bg-surface p-6 shadow-card motion-reduce:animate-none sm:p-8">
            <div className="flex flex-wrap items-center gap-3">
              <span
                aria-hidden="true"
                className={`flex size-12 items-center justify-center rounded-full text-headword font-semibold ${
                  wasCorrect ? "bg-mint text-mint-ink" : "bg-negative text-marker-ink"
                }`}
              >
                {wasCorrect ? "✓" : "✕"}
              </span>
              <p
                className={`text-title font-semibold ${
                  wasCorrect ? "text-positive" : "text-negative"
                }`}
              >
                {wasCorrect ? messages.game.correct : messages.game.wrong(answerName)}
              </p>
              {wasCorrect ? (
                <GameBadge tone="sunny">
                  +{xpForAnswer(Math.max(combo - 1, 0), hintUsed)} XP
                </GameBadge>
              ) : null}
            </div>
            <p className="mt-4 text-body text-ink/80">{question.pattern.summary}</p>

            {Preview ? (
              <div className="mt-6 overflow-hidden rounded-surface border-2 border-rule">
                <PreviewStage>
                  <Preview />
                </PreviewStage>
              </div>
            ) : null}

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-surface border-2 border-mint/50 bg-field/60 p-5">
                <h3 className="flex items-center gap-2 text-body font-semibold text-positive">
                  <span
                    aria-hidden="true"
                    className="flex size-6 items-center justify-center rounded-full bg-mint text-micro text-mint-ink"
                  >
                    ✓
                  </span>
                  {messages.game.whenToUse}
                </h3>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-body-sm text-ink/80">
                  {question.guide.whenToUse.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
              <div className="rounded-surface border-2 border-negative/40 bg-field/60 p-5">
                <h3 className="flex items-center gap-2 text-body font-semibold text-negative">
                  <span
                    aria-hidden="true"
                    className="flex size-6 items-center justify-center rounded-full bg-negative text-micro text-marker-ink"
                  >
                    ✕
                  </span>
                  {messages.game.whenNotToUse}
                </h3>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-body-sm text-ink/80">
                  {question.guide.whenNotToUse.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            </div>

            {question.guide.alternatives.length > 0 ? (
              <div className="mt-6">
                <h3 className="text-body font-semibold">{messages.game.alternatives}</h3>
                <ul className="mt-3 grid gap-2">
                  {question.guide.alternatives.map((alternative) => (
                    <li
                      key={alternative.name}
                      className="rounded-surface border-2 border-rule bg-paper px-4 py-3 text-body-sm text-ink/80"
                    >
                      <span className="font-semibold text-ink">{alternative.name}</span> —{" "}
                      {alternative.reason}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                ref={nextButtonRef}
                type="button"
                className={`${buttonClassName("primary")} min-h-12 px-8 text-headword`}
                onClick={next}
              >
                {index + 1 >= session.questions.length ? messages.game.finish : messages.game.next}{" "}
                →
              </button>
              <Link to={patternPath(question.pattern)} className={textLinkClassName}>
                {messages.game.viewDetail}
              </Link>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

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
    return <p className="py-16 text-body text-graphite">{messages.game.loading}</p>;
  }
  if (session.status === "error" || session.questions.length === 0) {
    return (
      <div className="py-16">
        <p className="text-body text-graphite">{messages.game.loadFailed}</p>
        <Button variant="primary" className="mt-4 min-h-11" onClick={onRestart}>
          {messages.game.retry}
        </Button>
      </div>
    );
  }
  if (finished || !question) {
    return (
      <section className="mx-auto max-w-xl py-12 text-center">
        <h2 className="text-title font-medium">{messages.game.resultTitle}</h2>
        <p className="mt-3 text-lead text-graphite">
          {messages.game.resultBody(correctCount, session.questions.length, xpEarned)}
        </p>
        <p className="mt-2 text-caption text-graphite">
          {messages.game.xp(progress.xp)} · {messages.game.streak(progress.streak.count)}
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button variant="primary" className="min-h-11" onClick={onRestart}>
            {messages.game.playAgain}
          </Button>
          <Link to="/game" className={`${buttonClassName("quiet")} min-h-11`}>
            {messages.game.backHome}
          </Link>
          <Link to="/game/collection" className={`${buttonClassName("quiet")} min-h-11`}>
            {messages.game.collection}
          </Link>
        </div>
      </section>
    );
  }

  const answerName = patternHeadword(question.pattern, locale);
  const hintAlias = question.pattern.aliases.find(
    (alias) => alias !== question.pattern.nameKo && alias !== question.pattern.name,
  );
  const Preview = preview?.slug === question.pattern.slug ? preview.Preview : null;

  return (
    <section className="mx-auto max-w-3xl">
      <div className="flex flex-wrap items-center justify-between gap-2 text-caption text-graphite">
        <span>{messages.game.question(index + 1, session.questions.length)}</span>
        {combo >= 2 ? (
          <span className="rounded-tag bg-marker px-1.5 py-0.5 font-medium text-marker-ink">
            {messages.game.combo(combo)}
          </span>
        ) : null}
        <span>{messages.game.xp(progress.xp)}</span>
      </div>

      <h2 className="mt-6 text-title font-medium">{question.prompt}</h2>

      <div className="group mx-auto mt-6 max-w-md overflow-hidden rounded-surface border border-rule">
        <ThumbnailFrame load={question.pattern.loadThumbnail} />
      </div>

      {!explained && !hintUsed ? (
        <div className="mt-4 text-center">
          <Button className="min-h-11" onClick={() => setHintUsed(true)}>
            {messages.game.hint}
          </Button>
        </div>
      ) : null}
      {hintUsed && !explained ? (
        <p className="mt-4 text-center text-body-sm text-graphite">
          {messages.game.hintCategory(categoryName(question.pattern.category, locale))}
          {hintAlias ? ` · ${hintAlias}` : ""}
        </p>
      ) : null}

      <div className="mt-6 grid gap-3 sm:grid-cols-2" role="group" aria-label={question.prompt}>
        {question.choices.map((choice, choiceIndex) => {
          const isAnswer = choice.slug === question.pattern.slug;
          const isSelected = choice.slug === selected;
          const stateClass = !explained
            ? "border-rule hover:border-rule-strong hover:bg-field"
            : isAnswer
              ? "border-positive bg-field"
              : isSelected
                ? "border-negative bg-field"
                : "border-rule opacity-60";
          const secondary = patternSecondaryName(choice, locale);
          return (
            <button
              key={choice.slug}
              type="button"
              disabled={explained}
              onClick={() => answer(choice.slug)}
              className={`min-h-14 rounded-surface border px-4 py-3 text-left transition-colors motion-reduce:transition-none ${stateClass}`}
            >
              <span className="mr-2 text-micro text-graphite">{choiceIndex + 1}</span>
              <span className="text-body font-medium">{patternHeadword(choice, locale)}</span>
              {secondary ? (
                <span className="ml-2 text-caption text-graphite">{secondary}</span>
              ) : null}
              {explained && isAnswer ? (
                <span className="ml-2 text-caption font-medium text-positive">✓</span>
              ) : null}
              {explained && isSelected && !isAnswer ? (
                <span className="ml-2 text-caption font-medium text-negative">✕</span>
              ) : null}
            </button>
          );
        })}
      </div>

      <div aria-live="polite">
        {explained ? (
          <div className="mt-8 border-t border-rule pt-6">
            <p
              className={`text-headword font-semibold ${
                selected === question.pattern.slug ? "text-positive" : "text-negative"
              }`}
            >
              {selected === question.pattern.slug
                ? messages.game.correct
                : messages.game.wrong(answerName)}
            </p>
            <p className="mt-2 text-body text-ink/80">{question.pattern.summary}</p>

            {Preview ? (
              <div className="mt-6">
                <PreviewStage>
                  <Preview />
                </PreviewStage>
              </div>
            ) : null}

            <div className="mt-6 grid gap-6 sm:grid-cols-2">
              <div>
                <h3 className="text-body font-medium text-positive">{messages.game.whenToUse}</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-body-sm text-ink/80">
                  {question.guide.whenToUse.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
              <div>
                <h3 className="text-body font-medium text-negative">
                  {messages.game.whenNotToUse}
                </h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-body-sm text-ink/80">
                  {question.guide.whenNotToUse.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              </div>
            </div>

            {question.guide.alternatives.length > 0 ? (
              <div className="mt-6">
                <h3 className="text-body font-medium">{messages.game.alternatives}</h3>
                <ul className="mt-2 space-y-1 text-body-sm text-ink/80">
                  {question.guide.alternatives.map((alternative) => (
                    <li key={alternative.name}>
                      <span className="font-medium">{alternative.name}</span> — {alternative.reason}
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                ref={nextButtonRef}
                type="button"
                className={`${buttonClassName("primary")} min-h-11`}
                onClick={next}
              >
                {index + 1 >= session.questions.length ? messages.game.finish : messages.game.next}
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

import { useState } from "react";
import { Link } from "react-router";

import { PATTERNS } from "@/entities/pattern/catalog";
import { categoryName, localizePattern } from "@/entities/pattern/i18n/catalogText";
import { PATTERN_CATEGORIES, isPatternCategoryId } from "@/entities/pattern/model/category";
import {
  patternHeadword,
  patternPath,
  patternSecondaryName,
} from "@/entities/pattern/model/pattern";
import { ThumbnailFrame } from "@/entities/pattern/ui/ThumbnailFrame";
import { useLocale } from "@/shared/i18n/locale";
import { useMessages } from "@/shared/i18n/messages";
import { Button } from "@/shared/ui/primitives/Button";
import { navLinkClassName } from "@/shared/ui/primitives/textLink";

import {
  learnedCount,
  loadProgress,
  patternStatus,
  type PatternStatus,
} from "@/pages/game/model/progress";
import { GamePageShell, GameProgressBar, StatusBadge } from "@/pages/game/ui/GameChrome";

const PAGE_SIZE = 60;

export function GameCollectionPage() {
  const locale = useLocale();
  const messages = useMessages();
  const [progress] = useState(loadProgress);
  const [category, setCategory] = useState<string>("");
  const [status, setStatus] = useState<PatternStatus | "">("");
  const [visible, setVisible] = useState(PAGE_SIZE);
  const learned = learnedCount(
    progress,
    PATTERNS.map((pattern) => pattern.slug),
  );
  const filtered = PATTERNS.filter(
    (pattern) =>
      (!category || pattern.category === category) &&
      (!status || patternStatus(progress, pattern.slug) === status),
  );

  const selectClassName =
    "min-h-11 rounded-input border border-rule bg-paper px-3 text-body-sm text-ink";

  return (
    <GamePageShell title={messages.game.collection}>
      <Link to="/game" className={`text-caption ${navLinkClassName}`}>
        ← {messages.game.backHome}
      </Link>
      <h1 className="mt-4 text-display font-semibold">{messages.game.collection}</h1>
      <p className="mt-3 text-lead text-graphite">
        {messages.game.progress(learned, PATTERNS.length)}
      </p>
      <div className="mt-4 max-w-xl">
        <GameProgressBar
          value={learned}
          total={PATTERNS.length}
          label={messages.game.progress(learned, PATTERNS.length)}
        />
      </div>

      <div className="mt-8 flex flex-wrap gap-3">
        <select
          aria-label={messages.game.allCategories}
          className={selectClassName}
          value={category}
          onChange={(event) => {
            setCategory(isPatternCategoryId(event.target.value) ? event.target.value : "");
            setVisible(PAGE_SIZE);
          }}
        >
          <option value="">{messages.game.allCategories}</option>
          {PATTERN_CATEGORIES.map((entry) => (
            <option key={entry.id} value={entry.id}>
              {categoryName(entry.id, locale)}
            </option>
          ))}
        </select>
        <select
          aria-label={messages.game.statusAll}
          className={selectClassName}
          value={status}
          onChange={(event) => {
            const value = event.target.value;
            setStatus(
              value === "learned" || value === "learning" || value === "unlearned" ? value : "",
            );
            setVisible(PAGE_SIZE);
          }}
        >
          <option value="">{messages.game.statusAll}</option>
          <option value="learned">{messages.game.statusLearned}</option>
          <option value="learning">{messages.game.statusLearning}</option>
          <option value="unlearned">{messages.game.statusUnlearned}</option>
        </select>
      </div>

      <ul className="mt-8 grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filtered.slice(0, visible).map((entry) => {
          const pattern = localizePattern(entry, locale);
          const secondary = patternSecondaryName(pattern, locale);
          return (
            <li key={pattern.slug}>
              <Link
                to={patternPath(pattern)}
                className="group flex h-full flex-col overflow-hidden rounded-surface border border-rule transition-colors hover:border-rule-strong motion-reduce:transition-none"
              >
                <ThumbnailFrame load={pattern.loadThumbnail} />
                <div className="flex-1 border-t border-rule px-4 pt-3.5 pb-4">
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="text-headword font-semibold group-hover:underline">
                      {patternHeadword(pattern, locale)}
                      {secondary ? (
                        <span className="ml-2 text-caption font-normal text-graphite">
                          {secondary}
                        </span>
                      ) : null}
                    </h2>
                    <StatusBadge status={patternStatus(progress, pattern.slug)} />
                  </div>
                  <p className="mt-1 text-caption text-graphite">
                    {categoryName(pattern.category, locale)}
                  </p>
                  <p className="mt-2 text-body-sm text-ink/80">{pattern.summary}</p>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>

      {visible < filtered.length ? (
        <div className="mt-10 text-center">
          <Button
            variant="primary"
            className="min-h-11"
            onClick={() => setVisible((value) => value + PAGE_SIZE)}
          >
            {messages.game.showMore} ({visible}/{filtered.length})
          </Button>
        </div>
      ) : null}
    </GamePageShell>
  );
}

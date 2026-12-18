/**
 * Game progress, kept in the browser. One entry per catalog slug the player has met;
 * a pattern counts as learned once it has been answered correctly at least once and
 * any wrong-answer review for it has been cleared.
 */
export interface PatternProgress {
  readonly seen: number;
  readonly correct: number;
  readonly wrong: number;
  readonly lastResult: "correct" | "wrong" | null;
  readonly lastAnsweredAt: string | null;
  /** ISO date (yyyy-mm-dd) the next review is due, or null when no review is pending. */
  readonly reviewDue: string | null;
  /** Current spaced-repetition interval in days. */
  readonly intervalDays: number;
}

export interface GameProgress {
  readonly version: 1;
  readonly xp: number;
  readonly streak: { readonly lastDate: string | null; readonly count: number };
  readonly entries: Readonly<Record<string, PatternProgress>>;
}

export const GAME_PROGRESS_KEY = "ui-pattern-atlas:game-progress:v1";

export const EMPTY_PROGRESS: GameProgress = {
  version: 1,
  xp: 0,
  streak: { lastDate: null, count: 0 },
  entries: {},
};

const REVIEW_INTERVALS = [1, 3, 7, 14, 30] as const;

export function dateKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

function addDays(key: string, days: number): string {
  const date = new Date(`${key}T00:00:00`);
  date.setDate(date.getDate() + days);
  return dateKey(date);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function parseEntry(value: unknown): PatternProgress | undefined {
  if (!isRecord(value)) return undefined;
  const number = (field: unknown) =>
    typeof field === "number" && Number.isFinite(field) && field >= 0 ? field : 0;
  return {
    seen: number(value.seen),
    correct: number(value.correct),
    wrong: number(value.wrong),
    lastResult:
      value.lastResult === "correct" || value.lastResult === "wrong" ? value.lastResult : null,
    lastAnsweredAt: typeof value.lastAnsweredAt === "string" ? value.lastAnsweredAt : null,
    reviewDue: typeof value.reviewDue === "string" ? value.reviewDue : null,
    intervalDays: number(value.intervalDays),
  };
}

/** Parses stored progress; anything unreadable falls back to a fresh record. */
export function parseProgress(raw: string | null): GameProgress {
  if (!raw) return EMPTY_PROGRESS;
  try {
    const value: unknown = JSON.parse(raw);
    if (!isRecord(value) || value.version !== 1 || !isRecord(value.entries)) return EMPTY_PROGRESS;
    const entries: Record<string, PatternProgress> = {};
    for (const [slug, entry] of Object.entries(value.entries)) {
      const parsed = parseEntry(entry);
      if (parsed) entries[slug] = parsed;
    }
    const streak = isRecord(value.streak) ? value.streak : {};
    return {
      version: 1,
      xp: typeof value.xp === "number" && value.xp >= 0 ? value.xp : 0,
      streak: {
        lastDate: typeof streak.lastDate === "string" ? streak.lastDate : null,
        count: typeof streak.count === "number" && streak.count >= 0 ? streak.count : 0,
      },
      entries,
    };
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function loadProgress(): GameProgress {
  try {
    return parseProgress(window.localStorage.getItem(GAME_PROGRESS_KEY));
  } catch {
    return EMPTY_PROGRESS;
  }
}

export function saveProgress(progress: GameProgress): void {
  try {
    window.localStorage.setItem(GAME_PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Storage can be blocked; the session still plays, it just does not persist.
  }
}

/** XP for one correct answer: base, combo bonus, halved when a hint was used. */
export function xpForAnswer(combo: number, hintUsed: boolean): number {
  const total = 10 + Math.min(combo, 5) * 2;
  return hintUsed ? Math.ceil(total / 2) : total;
}

/**
 * Records one answer. A wrong answer schedules a review for tomorrow and resets the
 * interval; a correct answer during review pushes the next review further out, and a
 * correct answer with no pending review marks the pattern learned.
 */
export function recordAnswer(
  progress: GameProgress,
  slug: string,
  correct: boolean,
  xpEarned: number,
  today: string = dateKey(new Date()),
): GameProgress {
  const previous: PatternProgress = progress.entries[slug] ?? {
    seen: 0,
    correct: 0,
    wrong: 0,
    lastResult: null,
    lastAnsweredAt: null,
    reviewDue: null,
    intervalDays: 0,
  };
  let reviewDue: string | null = null;
  let intervalDays = previous.intervalDays;
  if (!correct) {
    intervalDays = REVIEW_INTERVALS[0];
    reviewDue = addDays(today, intervalDays);
  } else if (previous.reviewDue !== null) {
    const next = REVIEW_INTERVALS.find((days) => days > previous.intervalDays);
    if (next === undefined) {
      intervalDays = 0;
      reviewDue = null;
    } else {
      intervalDays = next;
      reviewDue = addDays(today, next);
    }
  }
  const streak =
    progress.streak.lastDate === today
      ? progress.streak
      : {
          lastDate: today,
          count: progress.streak.lastDate === addDays(today, -1) ? progress.streak.count + 1 : 1,
        };
  return {
    ...progress,
    xp: progress.xp + xpEarned,
    streak,
    entries: {
      ...progress.entries,
      [slug]: {
        seen: previous.seen + 1,
        correct: previous.correct + (correct ? 1 : 0),
        wrong: previous.wrong + (correct ? 0 : 1),
        lastResult: correct ? "correct" : "wrong",
        lastAnsweredAt: today,
        reviewDue,
        intervalDays,
      },
    },
  };
}

export type PatternStatus = "unlearned" | "learning" | "learned";

export function patternStatus(
  progress: GameProgress,
  slug: string,
  today: string = dateKey(new Date()),
): PatternStatus {
  const entry = progress.entries[slug];
  if (!entry || entry.correct === 0) return entry && entry.seen > 0 ? "learning" : "unlearned";
  if (entry.reviewDue !== null && entry.reviewDue <= today) return "learning";
  return "learned";
}

/** Slugs whose wrong-answer review is due today or earlier, oldest due first. */
export function dueReviewSlugs(
  progress: GameProgress,
  today: string = dateKey(new Date()),
): readonly string[] {
  return Object.entries(progress.entries)
    .filter(([, entry]) => entry.reviewDue !== null && entry.reviewDue <= today)
    .toSorted(([, a], [, b]) => (a.reviewDue ?? "").localeCompare(b.reviewDue ?? ""))
    .map(([slug]) => slug);
}

export function learnedCount(progress: GameProgress, slugs: readonly string[]): number {
  return slugs.filter((slug) => patternStatus(progress, slug) === "learned").length;
}

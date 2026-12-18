import type { Pattern, PatternGuide } from "@/entities/pattern/model/pattern";
import type { Locale } from "@/shared/i18n/locale";

import { patternStatus, type GameProgress } from "@/pages/game/model/progress";

export type GameMode = "situation" | "name";

export const SESSION_SIZE = 10;

/** Small deterministic PRNG so a seeded session (today's 10) is stable within the day. */
export function seededRandom(seed: string): () => number {
  let state = 2166136261;
  for (let index = 0; index < seed.length; index += 1) {
    state ^= seed.charCodeAt(index);
    state = Math.imul(state, 16777619);
  }
  return () => {
    state = Math.imul(state ^ (state >>> 15), 2246822507);
    state = Math.imul(state ^ (state >>> 13), 3266489909);
    state ^= state >>> 16;
    return (state >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], random: () => number): T[] {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(random() * (index + 1));
    [result[index], result[swap]] = [result[swap] as T, result[index] as T];
  }
  return result;
}

/**
 * Picks the patterns for one session. Unlearned patterns come first (never-seen before
 * seen-but-not-yet-correct), then due reviews, then learned ones least recently answered.
 * That ordering is what guarantees all 630 entries are eventually covered instead of
 * random repeats.
 */
export function selectSessionPatterns(
  patterns: readonly Pattern[],
  progress: GameProgress,
  count: number,
  random: () => number,
  today?: string,
): Pattern[] {
  const tier = (pattern: Pattern): number => {
    const entry = progress.entries[pattern.slug];
    if (!entry || entry.seen === 0) return 0;
    const status = patternStatus(progress, pattern.slug, today);
    if (status === "unlearned") return 1;
    if (status === "learning") return 2;
    return 3;
  };
  const tiers = [0, 1, 2, 3].map((value) =>
    shuffle(
      patterns.filter((pattern) => tier(pattern) === value),
      random,
    ),
  );
  // Learned patterns repeat least-recently-answered first.
  tiers[3]?.sort((a, b) =>
    (progress.entries[a.slug]?.lastAnsweredAt ?? "").localeCompare(
      progress.entries[b.slug]?.lastAnsweredAt ?? "",
    ),
  );
  return tiers.flat().slice(0, count);
}

function nameSimilarity(a: Pattern, b: Pattern): number {
  const left = new Set(a.name.toLowerCase().split(/[\s-]+/));
  return b.name
    .toLowerCase()
    .split(/[\s-]+/)
    .filter((word) => left.has(word)).length;
}

/**
 * Three distractors for a question: the guide's alternatives first (the most instructive
 * wrong answers), then same-category patterns, then patterns with similar names.
 */
export function buildChoices(
  answer: Pattern,
  guide: PatternGuide,
  patterns: readonly Pattern[],
  random: () => number,
): Pattern[] {
  const bySlug = new Map(patterns.map((pattern) => [pattern.slug, pattern]));
  const chosen: Pattern[] = [];
  const take = (candidate: Pattern | undefined) => {
    if (
      candidate &&
      candidate.slug !== answer.slug &&
      !chosen.some((pattern) => pattern.slug === candidate.slug)
    ) {
      chosen.push(candidate);
    }
  };
  for (const alternative of guide.alternatives) {
    if (chosen.length >= 3) break;
    take(alternative.slug ? bySlug.get(alternative.slug) : undefined);
  }
  if (chosen.length < 3) {
    for (const candidate of shuffle(
      patterns.filter((pattern) => pattern.category === answer.category),
      random,
    )) {
      if (chosen.length >= 3) break;
      take(candidate);
    }
  }
  if (chosen.length < 3) {
    const similar = patterns
      .filter((pattern) => pattern.slug !== answer.slug)
      .toSorted((a, b) => nameSimilarity(answer, b) - nameSimilarity(answer, a));
    for (const candidate of similar) {
      if (chosen.length >= 3) break;
      take(candidate);
    }
  }
  return shuffle([answer, ...chosen.slice(0, 3)], random);
}

function redactAnswer(text: string, pattern: Pattern, locale: Locale): string {
  const names = [pattern.nameKo, pattern.name, ...pattern.aliases].filter(
    (name) => name.length >= 2,
  );
  let result = text;
  for (const name of names) {
    result = result.split(name).join(locale === "en" ? "this pattern" : "이 패턴");
  }
  return result;
}

/**
 * Turns one guide "when to use" line into a situation question. Picks a line that does
 * not name the answer when one exists, redacts the name otherwise, and never reuses the
 * catalog summary verbatim. The line rotates with how often the pattern was seen.
 */
export function situationQuestion(
  pattern: Pattern,
  guide: PatternGuide,
  locale: Locale,
  seenCount = 0,
): string {
  const lines = guide.whenToUse.filter((line) => line.trim() !== pattern.summary.trim());
  const pool = lines.length > 0 ? lines : guide.whenToUse;
  const clean = pool.filter(
    (line) => !line.includes(pattern.nameKo) && !line.includes(pattern.name),
  );
  const candidates = clean.length > 0 ? clean : pool;
  const line = candidates[seenCount % candidates.length] ?? pattern.description;
  const redacted = redactAnswer(line.trim(), pattern, locale);
  if (locale === "en") {
    const sentence = redacted.endsWith(".") ? redacted : `${redacted}.`;
    return `${sentence} Which pattern fits best?`;
  }
  const core = redacted.replace(/\s*(때|경우|상황)(에|에는)?$/, "").trim();
  return `${core} — 어떤 패턴이 알맞을까요?`;
}

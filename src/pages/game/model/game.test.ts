import { describe, expect, it } from "vitest";

import { PATTERNS } from "@/entities/pattern/catalog";
import { PATTERN_CATEGORIES } from "@/entities/pattern/model/category";
import type { Pattern, PatternGuide } from "@/entities/pattern/model/pattern";

import {
  EMPTY_PROGRESS,
  parseProgress,
  patternStatus,
  recordAnswer,
  dueReviewSlugs,
  xpForAnswer,
  type GameProgress,
} from "@/pages/game/model/progress";
import {
  buildChoices,
  seededRandom,
  selectSessionPatterns,
  situationQuestion,
} from "@/pages/game/model/questions";
import { GAME_WORLDS } from "@/pages/game/model/worlds";

function fakePattern(slug: string, category: Pattern["category"] = "feedback"): Pattern {
  return {
    slug,
    name: slug,
    nameKo: slug,
    aliases: [],
    category,
    summary: `${slug} summary`,
    description: `${slug} description`,
    tags: [],
    loadGuide: () => Promise.reject(new Error("not used")),
    loadPreview: () => Promise.reject(new Error("not used")),
    loadThumbnail: () => Promise.reject(new Error("not used")),
    sources: [],
  };
}

const guide: PatternGuide = {
  whenToUse: ["저장 결과를 가볍게 알려 줄 때"],
  whenNotToUse: ["결정이 필요할 때"],
  alternatives: [
    { name: "스낵바", slug: "snackbar", reason: "동작 하나를 둘 때" },
    { name: "배너", slug: "alert-banner", reason: "사라지면 안 될 때" },
    { name: "모달", slug: "modal-dialog", reason: "결정이 필요할 때" },
  ],
  accessibility: [],
};

describe("game catalog coverage", () => {
  it("covers every catalog entry exactly once", () => {
    expect(PATTERNS).toHaveLength(630);
    expect(new Set(PATTERNS.map((pattern) => pattern.slug)).size).toBe(PATTERNS.length);
  });

  it("groups all 47 categories into the 8 worlds without omission or overlap", () => {
    const grouped = GAME_WORLDS.flatMap((world) => world.categories);
    expect(GAME_WORLDS).toHaveLength(8);
    expect(grouped).toHaveLength(PATTERN_CATEGORIES.length);
    expect(new Set(grouped).size).toBe(PATTERN_CATEGORIES.length);
    expect(new Set(grouped)).toEqual(new Set(PATTERN_CATEGORIES.map((category) => category.id)));
  });
});

describe("buildChoices", () => {
  const catalog = [
    fakePattern("toast"),
    fakePattern("snackbar"),
    fakePattern("alert-banner"),
    fakePattern("modal-dialog"),
    fakePattern("inline-validation"),
    fakePattern("badge", "indicator"),
  ];

  it("returns 4 unique choices including the answer, alternatives first", () => {
    const choices = buildChoices(catalog[0] as Pattern, guide, catalog, seededRandom("test"));
    expect(choices).toHaveLength(4);
    expect(new Set(choices.map((choice) => choice.slug)).size).toBe(4);
    expect(choices.map((choice) => choice.slug).toSorted()).toEqual([
      "alert-banner",
      "modal-dialog",
      "snackbar",
      "toast",
    ]);
  });

  it("falls back to same-category patterns when alternatives are missing", () => {
    const noAlternatives: PatternGuide = { ...guide, alternatives: [] };
    const choices = buildChoices(catalog[0] as Pattern, noAlternatives, catalog, seededRandom("x"));
    expect(choices).toHaveLength(4);
    expect(choices.some((choice) => choice.slug === "toast")).toBe(true);
    expect(choices.filter((choice) => choice.category === "feedback")).toHaveLength(4);
  });
});

describe("selectSessionPatterns", () => {
  it("prioritizes unlearned patterns over learned ones", () => {
    const patterns = Array.from({ length: 20 }, (_, index) => fakePattern(`p-${index}`));
    let progress: GameProgress = EMPTY_PROGRESS;
    for (let index = 0; index < 15; index += 1) {
      progress = recordAnswer(progress, `p-${index}`, true, 10, "2026-12-19");
    }
    const picked = selectSessionPatterns(patterns, progress, 10, seededRandom("s"), "2026-12-19");
    const unlearned = picked.filter((pattern) => Number(pattern.slug.slice(2)) >= 15);
    expect(unlearned).toHaveLength(5);
    expect(picked.slice(0, 5).every((pattern) => Number(pattern.slug.slice(2)) >= 15)).toBe(true);
  });
});

describe("situationQuestion", () => {
  it("does not name the answer or reuse the summary", () => {
    const pattern = { ...fakePattern("toast"), nameKo: "토스트", name: "Toast" };
    const question = situationQuestion(pattern, guide, "ko");
    expect(question).not.toContain("토스트");
    expect(question).not.toContain(pattern.summary);
    expect(question).toContain("어떤 패턴이 알맞을까요?");
  });

  it("redacts the answer name when every line contains it", () => {
    const pattern = { ...fakePattern("toast"), nameKo: "토스트", name: "Toast" };
    const namingGuide: PatternGuide = { ...guide, whenToUse: ["토스트로 결과를 알릴 때"] };
    expect(situationQuestion(pattern, namingGuide, "ko")).not.toContain("토스트");
  });
});

describe("progress", () => {
  it("schedules review after a wrong answer and pushes it out after a correct review", () => {
    let progress = recordAnswer(EMPTY_PROGRESS, "toast", false, 0, "2026-12-19");
    expect(patternStatus(progress, "toast", "2026-12-19")).toBe("learning");
    expect(dueReviewSlugs(progress, "2026-12-19")).toEqual([]);
    expect(dueReviewSlugs(progress, "2026-12-20")).toEqual(["toast"]);

    progress = recordAnswer(progress, "toast", true, 10, "2026-12-20");
    expect(dueReviewSlugs(progress, "2026-12-20")).toEqual([]);
    expect(progress.entries.toast?.reviewDue).toBe("2026-12-23");
    expect(patternStatus(progress, "toast", "2026-12-20")).toBe("learned");
  });

  it("tracks streaks by date and survives a round trip through storage parsing", () => {
    let progress = recordAnswer(EMPTY_PROGRESS, "toast", true, 10, "2026-12-18");
    progress = recordAnswer(progress, "snackbar", true, 10, "2026-12-19");
    expect(progress.streak.count).toBe(2);
    progress = recordAnswer(progress, "badge", true, 10, "2026-12-21");
    expect(progress.streak.count).toBe(1);
    expect(parseProgress(JSON.stringify(progress))).toEqual(progress);
    expect(parseProgress("not json")).toEqual(EMPTY_PROGRESS);
    expect(parseProgress(null)).toEqual(EMPTY_PROGRESS);
  });

  it("halves XP when a hint was used and caps the combo bonus", () => {
    expect(xpForAnswer(0, false)).toBe(10);
    expect(xpForAnswer(3, false)).toBe(16);
    expect(xpForAnswer(99, false)).toBe(20);
    expect(xpForAnswer(0, true)).toBe(5);
  });
});

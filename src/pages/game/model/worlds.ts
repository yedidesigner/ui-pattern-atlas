import type { PatternCategoryId } from "@/entities/pattern/model/category";

/**
 * The 47 catalog categories grouped into 8 study worlds, in recommended learning order.
 * Worlds are a suggested path only; every category stays playable from the start.
 * World names live in the i18n messages (`game.worlds`, same order).
 */
export interface GameWorld {
  readonly id: string;
  readonly categories: readonly PatternCategoryId[];
}

export const GAME_WORLDS: readonly GameWorld[] = [
  { id: "basics", categories: ["button", "selection", "text-input", "special-input"] },
  {
    id: "structure",
    categories: ["navigation", "layout", "disclosure", "list-table", "search-discovery"],
  },
  {
    id: "feedback",
    categories: ["overlay", "feedback", "loading", "indicator", "empty-error", "risky-actions"],
  },
  {
    id: "expression",
    categories: [
      "card-gallery",
      "media",
      "data-viz",
      "diagram",
      "motion",
      "text-motion",
      "gesture",
      "cursor",
    ],
  },
  {
    id: "service",
    categories: [
      "onboarding",
      "auth",
      "settings",
      "booking",
      "checkout",
      "finance",
      "pricing-display",
    ],
  },
  {
    id: "engagement",
    categories: [
      "ai",
      "reaction-share",
      "messaging",
      "rewards",
      "completion",
      "leave-return",
      "habit-motivation",
    ],
  },
  {
    id: "concepts",
    categories: [
      "ux-laws",
      "cognitive-bias",
      "pricing-psychology",
      "dark-patterns",
      "foundations",
      "spacing",
    ],
  },
  {
    id: "style",
    categories: ["design-style", "typography-style", "icon-names", "ux-research"],
  },
];

export function worldForCategory(category: PatternCategoryId): GameWorld | undefined {
  return GAME_WORLDS.find((world) => world.categories.includes(category));
}

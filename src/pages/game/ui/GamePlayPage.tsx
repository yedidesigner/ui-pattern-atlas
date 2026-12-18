import { useState } from "react";
import { Link, useSearchParams } from "react-router";

import { PATTERNS } from "@/entities/pattern/catalog";
import { isPatternCategoryId } from "@/entities/pattern/model/category";
import { useMessages } from "@/shared/i18n/messages";
import { navLinkClassName } from "@/shared/ui/primitives/textLink";

import type { GameMode } from "@/pages/game/model/questions";
import { GamePageShell } from "@/pages/game/ui/GameChrome";
import { GameSession } from "@/pages/game/ui/GameSession";

export function GamePlayPage() {
  const messages = useMessages();
  const [params] = useSearchParams();
  const [round, setRound] = useState(0);
  const mode: GameMode = params.get("mode") === "name" ? "name" : "situation";
  const category = params.get("category");
  const seed = params.get("seed") ?? undefined;
  const candidateSlugs =
    category && isPatternCategoryId(category)
      ? PATTERNS.filter((pattern) => pattern.category === category).map((pattern) => pattern.slug)
      : undefined;

  return (
    <GamePageShell title={messages.game.title}>
      <Link to="/game" className={`text-caption ${navLinkClassName}`}>
        ← {messages.game.backHome}
      </Link>
      <div className="mt-6">
        <GameSession
          key={`${mode}-${category ?? "all"}-${seed ?? "random"}-${round}`}
          mode={mode}
          candidateSlugs={candidateSlugs}
          seed={seed ? `${seed}-${mode}` : undefined}
          onRestart={() => setRound((value) => value + 1)}
        />
      </div>
    </GamePageShell>
  );
}

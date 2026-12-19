import { useState } from "react";
import { Link, useSearchParams } from "react-router";

import { useMessages } from "@/shared/i18n/messages";
import { buttonClassName } from "@/shared/ui/primitives/Button";

import { dueReviewSlugs, loadProgress } from "@/pages/game/model/progress";
import type { GameMode } from "@/pages/game/model/questions";
import { GamePageHeader, GamePageShell } from "@/pages/game/ui/GameChrome";
import { GameSession } from "@/pages/game/ui/GameSession";

export function GameReviewPage() {
  const messages = useMessages();
  const [params] = useSearchParams();
  const [round, setRound] = useState(0);
  const [due] = useState(() => dueReviewSlugs(loadProgress()));
  const mode: GameMode = params.get("mode") === "name" ? "name" : "situation";

  return (
    <GamePageShell title={messages.game.review}>
      <GamePageHeader
        title={messages.game.review}
        lead={due.length === 0 ? undefined : messages.game.reviewDue(due.length)}
      />
      {due.length === 0 ? (
        <div className="mt-8 rounded-card border-2 border-rule bg-surface p-10 text-center shadow-card">
          <p aria-hidden="true" className="text-jumbo text-mint">
            ✓
          </p>
          <p className="mt-3 text-lead text-graphite">{messages.game.reviewEmpty}</p>
          <Link to="/game/play" className={`${buttonClassName("primary")} mt-6 min-h-12`}>
            ▶ {messages.game.start}
          </Link>
        </div>
      ) : (
        <>
          <div className="mt-8">
            <GameSession
              key={`${mode}-${round}`}
              mode={mode}
              candidateSlugs={due}
              onRestart={() => setRound((value) => value + 1)}
            />
          </div>
        </>
      )}
    </GamePageShell>
  );
}

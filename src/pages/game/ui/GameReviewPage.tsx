import { useState } from "react";
import { Link, useSearchParams } from "react-router";

import { useMessages } from "@/shared/i18n/messages";
import { buttonClassName } from "@/shared/ui/primitives/Button";
import { navLinkClassName } from "@/shared/ui/primitives/textLink";

import { dueReviewSlugs, loadProgress } from "@/pages/game/model/progress";
import type { GameMode } from "@/pages/game/model/questions";
import { GamePageShell } from "@/pages/game/ui/GameChrome";
import { GameSession } from "@/pages/game/ui/GameSession";

export function GameReviewPage() {
  const messages = useMessages();
  const [params] = useSearchParams();
  const [round, setRound] = useState(0);
  const [due] = useState(() => dueReviewSlugs(loadProgress()));
  const mode: GameMode = params.get("mode") === "name" ? "name" : "situation";

  return (
    <GamePageShell title={messages.game.review}>
      <Link to="/game" className={`text-caption ${navLinkClassName}`}>
        ← {messages.game.backHome}
      </Link>
      <h1 className="mt-4 text-display font-semibold">{messages.game.review}</h1>
      {due.length === 0 ? (
        <div className="mt-8">
          <p className="text-lead text-graphite">{messages.game.reviewEmpty}</p>
          <Link to="/game/play" className={`${buttonClassName("primary")} mt-6 min-h-11`}>
            {messages.game.start}
          </Link>
        </div>
      ) : (
        <>
          <p className="mt-3 text-lead text-graphite">{messages.game.reviewDue(due.length)}</p>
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

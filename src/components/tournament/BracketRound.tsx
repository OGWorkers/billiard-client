"use client";

import type { Round, Tournament } from "@/types/tournament";
import BracketMatchCard from "./BracketMatchCard";

type Props = {
  round: Round;
  tournament: Tournament;
  canEdit: boolean;
};

export default function BracketRound({
  round,
  tournament,
  canEdit,
}: Props) {
  return (
    <div className="bracket__round">
      <div className="bracket__round-title">{round.round}</div>

      <div className="bracket__round-matches">
        {round.matches.map((match) => (
          <BracketMatchCard
            key={match.id}
            match={match}
            canEdit={canEdit}
          />
        ))}
      </div>
    </div>
  );
}
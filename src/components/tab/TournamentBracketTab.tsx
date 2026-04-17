"use client";

import type { Bracket, Tournament } from "@/types/tournament";

type Props = {
  tournament: Tournament;
  bracket: Bracket | null;
  canEdit: boolean;
};

export default function TournamentBracketTab({
  tournament,
  bracket,
  canEdit,
}: Props) {
  const rounds = bracket?.rounds ?? [];

  const players = tournament.players ?? [];

  const getPlayer = (id: number | null) => {
    if (!id) return null;
    return players.find((p) => p.userId === id) ?? null;
  };

  const getMatchStatus = (match: any) => {
    if (match.winnerId) return "finished";
    if (match.score1 > 0 || match.score2 > 0) return "live";
    return "upcoming";
  };

  if (rounds.length === 0) {
    return <div className="bracket-empty">Нет данных для сетки</div>;
  }

  return (
    <div className="bracket">
      <div className="overflow-x-auto pb-4">
        <div className="flex gap-6 min-w-max">
          {rounds.map((round) => (
            <div key={round.round} className="flex flex-col" style={{ width: 240 }}>
              {/* Round title */}
              <div className="mb-3 text-center">
                <span className="text-xs font-semibold uppercase text-zinc-500">
                  Раунд {round.round}
                </span>
              </div>

              {/* Matches */}
              <div className="flex flex-col gap-4">
                {round.matches.map((match) => {
                  const p1 = getPlayer(match.player1Id);
                  const p2 = getPlayer(match.player2Id);
                  const status = getMatchStatus(match);

                  return (
                    <div
                      key={match.id}
                      className={`bracket-match bracket-match--${status}`}
                    >
                      {/* player 1 */}
                      <div className="bracket-row">
                        <span className="bracket-name">
                          {p1 ? `${p1.lastName} ${p1.firstName}` : "—"}
                        </span>
                        <span className="bracket-score">{match.score1 ?? 0}</span>
                      </div>

                      {/* player 2 */}
                      <div className="bracket-row">
                        <span className="bracket-name">
                          {p2 ? `${p2.lastName} ${p2.firstName}` : "—"}
                        </span>
                        <span className="bracket-score">{match.score2 ?? 0}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
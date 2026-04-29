import { Match } from "@/types/match";
import { Bracket, Tournament } from "@/types/tournament";
import { Dispatch, SetStateAction } from "react";
import { BracketRow, getRoundLabel, MatchActions } from "../tab/TournamentBracketTab";

type Props = {
  tournament: Tournament;
  bracket: Bracket | null;
  setBracket: Dispatch<SetStateAction<Bracket | null>>;
  canEdit: boolean;
};

export default function DoubleEliminationBracket({
  tournament,
  bracket,
  setBracket,
  canEdit,
}: Props) {
  const BASE_MATCH_HEIGHT = 74;
  const BASE_MATCH_GAP = 18;
  const canManageMatches = canEdit && tournament.status === "ongoing";

  const players = tournament.players ?? [];
  const winnersRounds = bracket?.winnersRounds ?? [];
  const losersRounds = bracket?.losersRounds ?? [];
  const grandFinal = bracket?.grandFinal ?? null;

  let displayMatchNumber = 1;

  const getPlayer = (id: number | null) => {
    if (!id) return null;
    return players.find((p) => p.userId === id) ?? null;
  };

  const isLoser = (match: Match, playerId: number | null) => {
    if (!match.winnerId || !playerId) return false;
    return match.winnerId !== playerId;
  };

  const renderMatch = (
    match: Match,
    matchIndex: number,
    hasNextRound: boolean,
  ) => {
    const p1 = getPlayer(match.player1Id);
    const p2 = getPlayer(match.player2Id);

    return (
      <div
        key={match.id}
        className={`bracket-match-wrapper ${hasNextRound ? "bracket-match-wrapper--connect" : ""} ${matchIndex % 2 === 0 ? "bracket-match-wrapper--top" : "bracket-match-wrapper--bottom"}`}
      >
        <span className="bracket-match-number">{displayMatchNumber++}</span>
        <div
          className={`bracket-match bracket-match--${match.status} flex row`}
        >
          <div className="flex col w-100">
            <BracketRow
              player={p1}
              score={match.score1 ?? 0}
              position="top"
              isLoser={isLoser(match, p1?.userId ?? null)}
            />
            <BracketRow
              player={p2}
              score={match.score2 ?? 0}
              position="bottom"
              isLoser={isLoser(match, p2?.userId ?? null)}
            />
            <MatchActions
              canEdit={canManageMatches}
              match={match}
              player1={p1}
              player2={p2}
              tournamentId={tournament.id}
              setBracket={setBracket}
            />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bracket">
      {/* Winners bracket */}
      <div className="bracket-section-title">Winners Bracket</div>
      <div className="bracket-main">
        {winnersRounds.map((round, roundIndex) => (
          <div
            key={round.round}
            className="bracket-round"
            style={{
              ["--round-match-gap" as string]: `${(BASE_MATCH_HEIGHT + BASE_MATCH_GAP) * 2 ** roundIndex - BASE_MATCH_HEIGHT}px`,
              ["--round-offset" as string]: `${((BASE_MATCH_HEIGHT + BASE_MATCH_GAP) * 2 ** roundIndex - BASE_MATCH_HEIGHT) / 2}px`,
            }}
          >
            <div className="mb-3 text-center">
              <span className="text-xs font-semibold uppercase text-zinc-500">
                {getRoundLabel(roundIndex, winnersRounds.length)}
              </span>
            </div>
            <div className="bracket-round__matches">
              {round.matches.map((match, matchIndex) =>
                renderMatch(
                  match,
                  matchIndex,
                  roundIndex < winnersRounds.length - 1 && !!match.nextMatchId,
                ),
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Losers bracket */}
      <div className="bracket-section-title">Losers Bracket</div>
      <div className="bracket-main">
        {losersRounds.map((round, roundIndex) => (
          <div
            key={round.round}
            className="bracket-round"
            style={{
              ["--round-match-gap" as string]: `${(BASE_MATCH_HEIGHT + BASE_MATCH_GAP) * 2 ** roundIndex - BASE_MATCH_HEIGHT}px`,
              ["--round-offset" as string]: `${((BASE_MATCH_HEIGHT + BASE_MATCH_GAP) * 2 ** roundIndex - BASE_MATCH_HEIGHT) / 2}px`,
            }}
          >
            <div className="mb-3 text-center">
              <span className="text-xs font-semibold uppercase text-zinc-500">
                Losers {getRoundLabel(roundIndex, losersRounds.length)}
              </span>
            </div>
            <div className="bracket-round__matches">
              {round.matches.map((match, matchIndex) =>
                renderMatch(
                  match,
                  matchIndex,
                  roundIndex < losersRounds.length - 1 && !!match.nextMatchId,
                ),
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Grand Final */}
      {grandFinal && (
        <div className="bracket-third-place-wrap">
          <div className="bracket-third-place">
            <div className="bracket-third-place__title">Гранд Финал</div>
            {renderMatch(grandFinal, 0, false)}
          </div>
        </div>
      )}
    </div>
  );
}

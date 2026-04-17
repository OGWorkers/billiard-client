"use client";

import type { Match } from "@/types/tournament";
import { Play, Pause, Pencil, Check } from "lucide-react";
import { useState } from "react";

type Props = {
  match: Match;
  isLast?: boolean;
  canEdit: boolean;
};

export default function BracketMatchCard({ match }: Props) {
  const [isRunning, setIsRunning] = useState(false);
  const [editMode, setEditMode] = useState(false);

  const [score1, setScore1] = useState(match.score1 ?? 0);
  const [score2, setScore2] = useState(match.score2 ?? 0);

  return (
    <div className="bracket-match-card">
      {/* TOP */}
      <div className="bracket-match-card__row">
        <span className="bracket-match-card__player">
          Player {match.player1Id ?? "—"}
        </span>

        <span className="bracket-match-card__score">
          {score1}
        </span>
      </div>

      {/* BOTTOM */}
      <div className="bracket-match-card__row">
        <span className="bracket-match-card__player">
          Player {match.player2Id ?? "—"}
        </span>

        <span className="bracket-match-card__score">
          {score2}
        </span>
      </div>

      {/* ACTIONS */}
      <div className="bracket-match-card__actions">
        {!isRunning ? (
          <button onClick={() => setIsRunning(true)}>
            <Play size={14} />
          </button>
        ) : (
          <button onClick={() => setIsRunning(false)}>
            <Pause size={14} />
          </button>
        )}

        {isRunning && (
          <>
            <button onClick={() => setEditMode(true)}>
              <Pencil size={14} />
            </button>

            <button
              disabled={!editMode}
              onClick={() => setEditMode(false)}
            >
              <Check size={14} />
            </button>
          </>
        )}
      </div>
    </div>
  );
}
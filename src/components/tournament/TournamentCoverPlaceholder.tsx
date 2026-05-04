"use client";

import { Trophy } from "lucide-react";
import "@/components/tournament/tournamentCover.css";

type Props = {
  variant?: "card" | "hero" | "list";
  className?: string;
};

export default function TournamentCoverPlaceholder({
  variant = "card",
  className = "",
}: Props) {
  return (
    <div
      className={[
        "tournament-cover-placeholder",
        variant === "hero"
          ? "tournament-cover-placeholder--hero"
          : variant === "list"
            ? "tournament-cover-placeholder--list"
            : "tournament-cover-placeholder--card",
        className,
      ]
        .filter(Boolean)
        .join(" ")}
      aria-hidden
    >
      <Trophy className="tournament-cover-placeholder__icon" strokeWidth={1.25} />
    </div>
  );
}

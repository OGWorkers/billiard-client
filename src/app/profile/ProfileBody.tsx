"use client";

/**
 * Общий UI блока профиля: аватар, ФИО, мета (пол, город, рейтинг, контакты), таблица «Рейтинги».
 * Подключает profile.css. Не отвечает за загрузку данных — получает готового User в props.
 */

import { useEffect, useState } from "react";
import DataTable, { type TableColumn } from "@/components/list/DataTable";
import InfoCard from "@/components/card/InfoCard";
import TournamentListCard from "@/components/card/TournamentListCard";
import { tournamentService } from "@/services/tournamentsService";
import type { Tournament } from "@/types/tournament";
import type { User } from "@/types/user";
import ProfileHeaderBlock from "./ProfileHeaderBlock";
import "./profile.css";

type RatingRow = {
  system: string;
  points: number | string;
  matches: string;
  wins: string;
  winRate: string;
};

function formatFullName(u: User): string {
  return [u.lastName, u.firstName, u.middleName].filter(Boolean).join(" ");
}

const ratingColumns: Array<TableColumn<RatingRow>> = [
  { key: "system", header: "Система", render: (row) => row.system },
  { key: "points", header: "Рейтинг", render: (row) => row.points, className: "player-profile__rating-col--number" },
  { key: "matches", header: "Матчи", render: (row) => row.matches, className: "player-profile__rating-col--number" },
  { key: "wins", header: "Победы", render: (row) => row.wins, className: "player-profile__rating-col--number" },
  { key: "winRate", header: "Win rate", render: (row) => row.winRate, className: "player-profile__rating-col--accent" },
];

export default function ProfileBody({
  player,
  showEditProfileButton = false,
}: {
  player: User;
  showEditProfileButton?: boolean;
}) {
  const [playerTournaments, setPlayerTournaments] = useState<Tournament[]>([]);
  const [tournamentsLoading, setTournamentsLoading] = useState(true);
  const [tournamentsError, setTournamentsError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      setTournamentsLoading(true);
      setTournamentsError(null);

      try {
        const tournaments = await tournamentService.getByParticipantId(player.id);
        if (!cancelled) setPlayerTournaments(tournaments);
      } catch {
        if (!cancelled) {
          setPlayerTournaments([]);
          setTournamentsError("Не удалось загрузить турниры игрока.");
        }
      } finally {
        if (!cancelled) setTournamentsLoading(false);
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [player.id]);

  const ratingRows: RatingRow[] = (player.ratings ?? []).map((r) => {
    return {
      system: r.category,
      points: r.rating,
      matches: String(r.matchesPlayed),
      wins: String(r.wins),
      winRate: `${r.winsProcent}%`,
    };
  });

  const hasPlayerTournaments = playerTournaments.length > 0;
  const fullName = formatFullName(player);
  const totalMatches = (player.ratings ?? []).reduce((sum, rating) => sum + rating.matchesPlayed, 0);
  const totalWins = (player.ratings ?? []).reduce((sum, rating) => sum + rating.wins, 0);
  const ratingsCount = ratingRows.length;

  return (
    <section className="player-profile">
      <ProfileHeaderBlock
        player={player}
        fullName={fullName}
        showEditProfileButton={showEditProfileButton}
      />

      <div className="player-profile__layout">
        <div className="player-profile__tournaments-col">
          <h2 className="player-profile__section-title">Турниры</h2>
          <div className="player-profile__tournaments">
            {tournamentsLoading ? (
              <p className="profile-page__status">Загрузка турниров...</p>
            ) : tournamentsError ? (
              <p className="profile-page__status profile-page__status--error">{tournamentsError}</p>
            ) : hasPlayerTournaments ? (
              <TournamentListCard tournaments={playerTournaments} />
            ) : (
              <p className="profile-page__status">Игрок пока не участвовал в турнирах.</p>
            )}
          </div>
        </div>

        <div className="player-profile__summary-col">
          <InfoCard
            className="player-profile__rating-card"
            title={
              <>
                <span className="player-profile__summary-head">
                  <span className="player-profile__summary-title">Сводка рейтинга</span>
                  <span className="player-profile__summary-wins">{totalWins} побед</span>
                </span>
                <span className="player-profile__summary-meta">
                  {ratingsCount} систем(ы) рейтинга · {totalMatches} матчей
                </span>
              </>
            }
          >
            <DataTable
              rows={ratingRows}
              columns={ratingColumns}
              getRowKey={(row) => row.system}
              tableClassName="player-profile__table"
            />
          </InfoCard>
        </div>
      </div>
    </section>
  );
}

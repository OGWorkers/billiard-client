"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import BackLink from "@/components/BackLink";
import { useParams } from "next/navigation";
import { clubService } from "@/services/clubService";
import type { Club } from "@/types/club";
import type { ClubManagerResponse } from "@/types/user";
import "../clubs.css";
import { tournamentService } from "@/services/tournamentsService";
import TournamentListTable from "@/components/list/TournamentListTable";
import { TournamentListItem } from "@/types/tournament";

const CLUB_LIST_PATH = "/club";

function formatUserName(firstName: string, lastName: string): string {
  return [lastName, firstName].filter(Boolean).join(" ");
}

function formatClubManagerName(clubManager: ClubManagerResponse): string {
  return formatUserName(clubManager.firstName, clubManager.lastName)
}

function ClubDetailView({ club }: { club: Club }) {
  const [clubTournaments, setClubTournaments] = useState<TournamentListItem[]>([]);
  const manager = club.managers?.[0];
  const rawPhoto = club.photoUrl?.trim() ?? "";
  const coverSrc =
    rawPhoto !== ""
      ? rawPhoto
      : `https://picsum.photos/seed/avatar-${club.id + 1}/640/640`;

  useEffect(() => {
    async function loadData() {
      const tournamentsData = await tournamentService.getAll(club.id)
      setClubTournaments(tournamentsData);
    }

    void loadData();
  }, [club.id]);

  return (
    <div className="club-page max-w w-full">
      <BackLink href={CLUB_LIST_PATH}>← К списку клубов</BackLink>

      <div className="club-page__top">
        <section className="club-page__hero" aria-labelledby="club-page-title">
          <figure className="club-page__cover">
            <img
              className="club-page__cover-img"
              src={coverSrc}
              alt={club.name}
              width={640}
              height={420}
              sizes="(max-width: 720px) 100vw, 380px"
              decoding="async"
              fetchPriority="high"
            />
          </figure>
          <div className="club-page__facts">
            <h1 id="club-page-title" className="club-page__title">
              {club.name}
            </h1>
            <p className="club-page__text">
              <strong>Город:</strong> {club.city}
            </p>
            <p className="club-page__text">
              <strong>Адрес:</strong> {club.address}
            </p>
            <p className="club-page__text">
              <strong>Столов:</strong> {club.tablesCount}
            </p>
            {club.contactPhone ? (
              <p className="club-page__text">
                <strong>Телефон:</strong>{" "}
                <a className="club-page__phone" href={`tel:${club.contactPhone.replace(/\s+/g, "")}`}>
                  {club.contactPhone}
                </a>
              </p>
            ) : (
              <p className="club-page__text">
                <strong>Телефон:</strong> —
              </p>
            )}
          </div>
        </section>

        {manager ? (
          <Link
            href={`/profile/${manager.id}?club=${club.id}`}
            className="club-page__manager-block club-page__manager-block--profile"
            aria-labelledby="club-manager-heading"
          >
            <div className="club-page__manager-photo">
              <Image
                className="club-page__manager-img"
                src={`https://picsum.photos/seed/avatar-${manager.id + 1}/200/200`}
                alt={formatClubManagerName(manager)}
                width={176}
                height={176}
              />
            </div>
            <div className="club-page__manager-text">
              <p id="club-manager-heading" className="club-page__manager-label">
                Руководитель клуба
              </p>
              <p className="club-page__manager-name">{formatClubManagerName(manager)}</p>
            </div>
          </Link>
        ) : (
          <section className="club-page__manager-block" aria-labelledby="club-manager-heading">
            <div className="club-page__manager-photo">
              <Image
                className="club-page__manager-img"
                src={`https://picsum.photos/seed/avatar-${club.id + 1}/200/200`}
                alt={club.name}
                width={176}
                height={176}
              />
            </div>
            <div className="club-page__manager-text">
              <p id="club-manager-heading" className="club-page__manager-label">
                Руководитель клуба
              </p>
              <p className="club-page__manager-name">Не указан</p>
            </div>
          </section>
        )}
      </div>

      <section className="club-page__tournaments" aria-labelledby="club-tournaments-heading">
        <h2 id="club-tournaments-heading">Недавние турниры</h2>
        <p className="club-page__tournaments-intro">
          Турниры, в которых клуб принимал участие как организатор, площадка или участник.
        </p>
        <TournamentListTable tournaments={clubTournaments} />
      </section>
    </div>
  );
}

export default function ClubDetailPage() {
  const params = useParams<{ id: string }>();
  const [club, setClub] = useState<Club | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const clubId = params.id != null ? Number(params.id) : NaN;

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!Number.isFinite(clubId)) {
        setIsLoading(false);
        setClub(null);
        setError(null);
        return;
      }
      setIsLoading(true);
      setError(null);
      try {
        const data = await clubService.getById(clubId);
        if (cancelled) return;
        setClub(data);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Ошибка загрузки");
          setClub(null);
        }
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    }

    void load();
    return () => {
      cancelled = true;
    };
  }, [clubId]);

  return (
    <main className="page-shell">
      {isLoading && <p className="status-text">Загрузка…</p>}
      {error && <p className="status-text status-text--error">{error}</p>}
      {!isLoading && !error && !club && (
        <p className="status-text status-text--error">Клуб не найден.</p>
      )}
      {club ? <ClubDetailView club={club} /> : null}
    </main>
  );
}

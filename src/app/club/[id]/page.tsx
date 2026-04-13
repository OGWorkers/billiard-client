"use client";

import Image from "next/image";
import Link from "next/link";
import "@/styles/PrimaryButton.css";
import { useEffect, useState } from "react";
import BackLink, { NAV_FROM, withNavigationFrom } from "@/components/BackLink";
import { useParams, useRouter } from "next/navigation";
import { clubService } from "@/services/clubService";
import type { Club } from "@/types/club";
import type { ClubManagerResponse } from "@/types/user";
import "../clubs.css";
import "../../tournaments/tournaments.css";
import "@/styles/TournamentFilters.css";
import { tournamentService } from "@/services/tournamentsService";
import TournamentListCard from "@/components/card/TournamentListCard";
import PrimaryButton from "@/components/button/PrimaryButton";
import Tooltip from "@/components/tooltip/Tooltip";
import { useAuth } from "@/store/authStore";
import { TournamentListItem } from "@/types/tournament";
import { isUserClubManager } from "@/utils/clubManager";

const CLUB_LIST_PATH = "/club";

function formatUserName(firstName: string, lastName: string): string {
  return [lastName, firstName].filter(Boolean).join(" ");
}

function formatClubManagerName(clubManager: ClubManagerResponse): string {
  return formatUserName(clubManager.firstName, clubManager.lastName)
}

function ClubDetailView({ club }: { club: Club }) {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const [clubTournaments, setClubTournaments] = useState<TournamentListItem[]>([]);
  const manager = club.managers?.[0];
  const canEditClub = user != null && isUserClubManager(club, user.id);
  const rawPhoto = club.photoUrl?.trim() ?? "";
  const coverSrc =
    rawPhoto !== ""
      ? rawPhoto
      : `https://picsum.photos/seed/avatar-${club.id + 1}/640/640`;

  function handleAddManager() {
    if (!user) {
      router.push("/login");
    }
  }

  useEffect(() => {
    async function loadData() {
      const tournamentsData = await tournamentService.getAll(club.id);
      setClubTournaments(tournamentsData);
    }

    void loadData();
  }, [club.id]);

  return (
    <div className="club-page max-w w-full">
      <div className="club-page__top-row">
        <BackLink href={CLUB_LIST_PATH}>← К списку клубов</BackLink>
        <div className="club-page__actions">
          {user ? (
            canEditClub ? (
              <PrimaryButton
                text="Редактировать"
                className="club-page__edit-link"
                onClick={() => router.push(`${CLUB_LIST_PATH}/${club.id}/update`)}
              />
            ) : (
              <Tooltip text="Вы не являетесь руководителем этого клуба">
                <PrimaryButton text="Редактировать" className="club-page__edit-link" disabled />
              </Tooltip>
            )
          ) : null}
        </div>
      </div>

      <div className="club-page__layout">
        <div className="club-page__main-col">
          <section className="club-page__hero club-page__hero--vertical" aria-labelledby="club-page-title">
            <div className="club-page__avatar-wrap">
              <Image
                className="club-page__avatar"
                src={coverSrc}
                alt={club.name}
                fill
                sizes="(max-width: 900px) 100vw, min(420px, 100vw)"
                priority
                unoptimized={rawPhoto !== "" || !coverSrc.startsWith("https://picsum.photos")}
              />
            </div>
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

          <section className="club-page__manager-panel" aria-labelledby="club-manager-heading">
            <div className="club-page__manager-toolbar">
              <h2 id="club-manager-heading" className="club-page__manager-heading">
                Руководитель клуба
              </h2>
            </div>

            {manager ? (
              <Link
                href={withNavigationFrom(`/profile/${manager.id}`, {
                  from: NAV_FROM.club,
                  id: club.id,
                })}
                className="club-page__manager-row club-page__manager-row--profile"
              >
                <div className="club-page__manager-photo club-page__manager-photo--sm">
                  <Image
                    className="club-page__manager-img"
                    src={`https://picsum.photos/seed/avatar-${manager.id + 1}/200/200`}
                    alt={formatClubManagerName(manager)}
                    width={88}
                    height={88}
                  />
                </div>
                <div className="club-page__manager-info">
                  <p className="club-page__manager-name">{formatClubManagerName(manager)}</p>
                  <p className="club-page__manager-hint">Открыть профиль</p>
                </div>
                <span className="club-page__manager-chevron" aria-hidden>
                  →
                </span>
              </Link>
            ) : (
              <div className="club-page__manager-row club-page__manager-row--empty">
                <div className="club-page__manager-photo club-page__manager-photo--sm club-page__manager-photo--placeholder">
                  <span className="club-page__manager-placeholder-icon" aria-hidden>
                    +
                  </span>
                </div>
                <p className="club-page__manager-empty-text">
                  Пока не назначен. Добавьте контактное лицо клуба — так игрокам проще связаться с
                  площадкой.
                </p>
              </div>
            )}

            {canEditClub ? (
              <div className="club-page__manager-footer">
                <span
                  className="club-page__manager-add-wrap"
                  title={
                    manager
                      ? "Добавить ещё одного руководителя — интерфейс появится позже"
                      : "Назначение руководителя через интерфейс появится позже"
                  }
                >
                  <PrimaryButton
                    text={manager ? "Добавить ещё одного руководителя" : "Добавить руководителя"}
                    className="club-page__manager-add-btn"
                    onClick={handleAddManager}
                  />
                </span>
              </div>
            ) : null}
          </section>
        </div>

        <aside className="club-page__tournaments-aside" aria-labelledby="club-tournaments-heading">
          <div className="club-page__tournaments-head">
            <h2 id="club-tournaments-heading" className="tournaments-title">
              Недавние турниры
            </h2>
          </div>
          <p className="club-page__tournaments-intro">
            Турниры, в которых клуб принимал участие как организатор, площадка или участник.
          </p>
          <div className="club-page__tournaments-board-main">
            {clubTournaments.length === 0 ? (
              <p className="tournaments-board__empty">
                <strong>Пока нет турниров.</strong>
                <br />
                Когда клуб появится в турнирах, они отобразятся здесь списком, как на странице «Турниры».
              </p>
            ) : (
              <TournamentListCard
                tournaments={clubTournaments}
                navigationContext={{ from: NAV_FROM.club, id: club.id }}
              />
            )}
          </div>
        </aside>
      </div>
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
      <div className="page-shell__wrap max-w w-full">
        {isLoading && <p className="status-text">Загрузка…</p>}
        {error && <p className="status-text status-text--error">{error}</p>}
        {!isLoading && !error && !club && (
          <p className="status-text status-text--error">Клуб не найден.</p>
        )}
        {club ? <ClubDetailView club={club} /> : null}
      </div>
    </main>
  );
}

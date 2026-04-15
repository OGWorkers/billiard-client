"use client";

import Image from "next/image";
import Link from "next/link";
import "@/styles/PrimaryButton.css";
import { useEffect, useState } from "react";
import AppSectionBand from "@/components/AppSectionBand";
import AppBreadcrumbs from "@/components/AppBreadcrumbs";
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
import { Building2, MapPin, Phone, Trophy } from "lucide-react";

const CLUB_LIST_PATH = "/club";

function formatUserName(firstName: string, lastName: string): string {
  return [lastName, firstName].filter(Boolean).join(" ");
}

function formatClubManagerName(clubManager: ClubManagerResponse): string {
  return formatUserName(clubManager.firstName, clubManager.lastName)
}

function getTournamentWord(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return "турнире";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "турнирах";
  return "турнирах";
}

function ClubDetailView({ club }: { club: Club }) {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const [clubTournaments, setClubTournaments] = useState<TournamentListItem[]>([]);
  const manager = club.managers?.[0];
  const canEditClub = user != null && isUserClubManager(club, user.id);
  const managerName = manager ? formatClubManagerName(manager) : null;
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

  const countryLabel = club.country?.trim() || "страна не указана";
  const tournamentsCount = clubTournaments.length;

  return (
    <div className="club-page max-w w-full">
      <section className="club-profile__cover" aria-label={`Обложка клуба ${club.name}`}>
        <Image
          className="club-profile__cover-image"
          src={coverSrc}
          alt={club.name}
          fill
          sizes="100vw"
          priority
          unoptimized={rawPhoto !== "" || !coverSrc.startsWith("https://picsum.photos")}
        />
        <div className="club-profile__cover-overlay" aria-hidden />
      </section>

      <AppSectionBand
        className="club-profile__header-band"
        innerClassName="club-profile__header-inner"
        showPattern={false}
      >
        <AppBreadcrumbs
          className="club-profile__breadcrumbs"
          items={[
            { label: "Главная", href: "/home-page" },
            { label: "Клубы", href: CLUB_LIST_PATH },
            { label: club.name },
          ]}
        />

        <div className="club-profile__header-row">
          <div className="club-profile__identity">
            <div className="club-profile__identity-icon" aria-hidden>
              <Image
                className="club-profile__identity-avatar"
                src={coverSrc}
                alt=""
                width={88}
                height={88}
                unoptimized={rawPhoto !== "" || !coverSrc.startsWith("https://picsum.photos")}
              />
            </div>
            <div className="club-profile__identity-content">
              <h1 id="club-page-title" className="club-profile__title">
                {club.name}
              </h1>
              <div className="club-profile__meta">
                <span className="club-profile__meta-item">
                  <MapPin size={14} />
                  {club.city}
                </span>
                <span className="club-profile__meta-item">
                  <Building2 size={14} />
                  {club.tablesCount} столов
                </span>
                <span className="club-profile__meta-item">
                  <Trophy size={14} />
                  {clubTournaments.length} турниров
                </span>
              </div>
            </div>
          </div>

          <div className="club-profile__actions">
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
      </AppSectionBand>

      <div className="club-profile__layout">
        <div className="club-profile__main-col">
          <section className="club-profile__card" aria-labelledby="club-about-heading">
            <div className="club-profile__section-head">
              <h2 id="club-about-heading" className="club-profile__section-title">
                О клубе
              </h2>
            </div>
            <p className="club-profile__about-text">
              Клуб находится в стране {countryLabel}, город {club.city}, по адресу {club.address}.{" "}
              {managerName ? (
                <>Руководитель клуба: {managerName}. </>
              ) : (
                <>Руководитель клуба пока не назначен. </>
              )}
              {club.contactPhone ? (
                <>
                  Для связи используйте телефон{" "}
                  <a className="club-page__phone" href={`tel:${club.contactPhone.replace(/\s+/g, "")}`}>
                    {club.contactPhone}
                  </a>
                  .{" "}
                </>
              ) : (
                <>Контактный телефон не указан. </>
              )}
              В клубе доступно {club.tablesCount} столов для игры и тренировок. Клуб участвовал в{" "}
              {tournamentsCount} {getTournamentWord(tournamentsCount)}.
            </p>
          </section>

          <aside className="club-profile__card club-page__tournaments-aside" aria-labelledby="club-tournaments-heading">
            <div className="club-page__tournaments-head">
              <h2 id="club-tournaments-heading" className="club-profile__section-title">
                Турниры клуба
              </h2>
            </div>
            <p className="club-page__tournaments-intro">
              Турниры, в которых клуб участвовал как организатор, площадка или участник.
            </p>
            <div className="club-page__tournaments-board-main">
              {clubTournaments.length === 0 ? (
                <p className="tournaments-board__empty">
                  <strong>Пока нет турниров.</strong>
                  <br />
                  Когда клуб появится в турнирах, они отобразятся здесь списком.
                </p>
              ) : (
                <TournamentListCard
                  tournaments={clubTournaments}
                  navigationContext={{ from: "club", id: club.id }}
                />
              )}
            </div>
          </aside>
        </div>

        <div className="club-profile__side-col">
          <section
            className="club-profile__card club-page__manager-panel"
            aria-labelledby="club-manager-heading"
            role={manager ? "link" : undefined}
            tabIndex={manager ? 0 : undefined}
            onClick={
              manager
                ? () => {
                    router.push(
                      `/profile/${manager.id}`,
                    );
                  }
                : undefined
            }
            onKeyDown={
              manager
                ? (event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      router.push(
                        `/profile/${manager.id}`,
                      );
                    }
                  }
                : undefined
            }
          >
            <div className="club-page__manager-toolbar">
              <h2 id="club-manager-heading" className="club-profile__section-title">
                Руководитель клуба
              </h2>
            </div>

            {manager ? (
              <Link
                href={`/profile/${manager.id}`}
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
              <div
                className="club-page__manager-footer"
                onClick={(event) => event.stopPropagation()}
                onKeyDown={(event) => event.stopPropagation()}
              >
                <span
                  className="club-page__manager-add-wrap"
                  title={
                    manager
                      ? "Добавить ещё одного руководителя — интерфейс появится позже"
                      : "Назначение руководителя через интерфейс появится позже"
                  }
                >
                  <PrimaryButton
                    text={manager ? "Добавить еще руководителя" : "Добавить руководителя"}
                    className="club-page__manager-add-btn"
                    onClick={handleAddManager}
                  />
                </span>
              </div>
            ) : null}
          </section>

          <section className="club-profile__card" aria-labelledby="club-contact-heading">
            <h2 id="club-contact-heading" className="club-profile__section-title">
              Контактная информация
            </h2>
            <div className="club-profile__contact-list">
              <p className="club-profile__contact-row">
                <span className="club-profile__contact-icon" aria-hidden>
                  <MapPin size={14} />
                </span>
                <span>{[club.country, club.city, club.address].filter(Boolean).join(", ") || "Адрес не указан"}</span>
              </p>
              <p className="club-profile__contact-row">
                <span className="club-profile__contact-icon" aria-hidden>
                  <Phone size={14} />
                </span>
                <span>{club.contactPhone || "Телефон не указан"}</span>
              </p>
            </div>
          </section>
        </div>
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

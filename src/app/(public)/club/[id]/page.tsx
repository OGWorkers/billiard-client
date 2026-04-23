"use client";

import Image from "next/image";
import Link from "next/link";
import "@/styles/buttons/PrimaryButton.css";
import { useEffect, useState } from "react";
import AppBreadcrumbs from "@/components/layout/AppBreadcrumbs";
import { useParams, useRouter } from "next/navigation";
import { clubService } from "@/services/clubService";
import type { Club } from "@/types/club";
import type { ClubManagerResponse } from "@/types/user";
import "../clubs.css";
import "../../tournaments/tournaments.css";
import { tournamentService } from "@/services/tournamentsService";
import TournamentListTable from "@/components/list/TournamentListTable";
import PrimaryButton from "@/components/button/PrimaryButton";
import SecondaryIconButton from "@/components/button/SecondaryIconButton";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import { useUserAuth } from "@/hooks/useUserAuth";
import { TournamentListItem } from "@/types/tournament";
import { isUserClubManager } from "@/utils/clubManager";
import { Building2, Info, MapPin, Pen, Phone, Trophy } from "lucide-react";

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

function ClubDetailSkeleton({ showEditButtonSkeleton }: { showEditButtonSkeleton: boolean }) {
  return (
    <div className="club-page max-w w-full club-page--skeleton" aria-hidden>
      <section className="club-profile__cover club-profile__cover--skeleton" />

      <section className="club-profile__header-band">
        <div className="club-profile__header-inner">
          <div className="club-page__skeleton-breadcrumbs" />
          <div className="club-profile__header-row">
            <div className="club-profile__identity">
              <div className="club-profile__identity-content club-page__skeleton-identity-content">
                <LoadingSkeleton lines={2} />
                <LoadingSkeleton lines={1} />
              </div>
            </div>
            <div className="club-profile__actions club-page__skeleton-actions">
              {showEditButtonSkeleton ? <div className="club-page__skeleton-button" /> : null}
            </div>
          </div>
        </div>
      </section>

      <div className="club-profile__layout">
        <div className="club-profile__main-col">
          <section className="club-profile__card">
            <LoadingSkeleton lines={4} />
          </section>
          <aside className="club-profile__card club-page__tournaments-aside">
            <LoadingSkeleton lines={5} />
          </aside>
        </div>

        <div className="club-profile__side-col">
          <section className="club-profile__card club-page__manager-panel">
            <LoadingSkeleton lines={6} />
          </section>
          <section className="club-profile__card">
            <LoadingSkeleton lines={4} />
          </section>
        </div>
      </div>
    </div>
  );
}

function ClubDetailView({ club }: { club: Club }) {
  const router = useRouter();
  const { user } = useUserAuth();
  const [clubTournaments, setClubTournaments] = useState<TournamentListItem[]>([]);
  const [isTournamentsLoading, setIsTournamentsLoading] = useState(true);
  const manager = club.managers?.[0];
  const clubMembers = club.managers?.slice(1) ?? [];
  const canEditClub = user != null && isUserClubManager(club, user.id);
  const isClubCreator = user != null && manager?.id === user.id;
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
      setIsTournamentsLoading(true);
      try {
        const tournamentsData = await tournamentService.getAll(club.id);
        setClubTournaments(tournamentsData);
      } catch {
        setClubTournaments([]);
      } finally {
        setIsTournamentsLoading(false);
      }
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

      <section className="club-profile__header-band">
        <div className="club-profile__header-inner">
          <AppBreadcrumbs className="club-profile__breadcrumbs" />

          <div className="club-profile__header-row">
            <div className="club-profile__identity">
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
              {user && canEditClub ? (
                  <SecondaryIconButton
                    text="Редактировать"
                    icon={Pen}
                    className="club-page__edit-link"
                    onClick={() => router.push(`${CLUB_LIST_PATH}/${club.id}/update`)}
                  />
                ) : null}

                {/* //   // <Tooltip text="Вы не являетесь руководителем этого клуба">
                //   //   <PrimaryButton text="Редактировать" className="club-page__edit-link" disabled />
                //   // </Tooltip> */}
            </div>
          </div>
        </div>
      </section>

      <div className="club-profile__layout">
        <div className="club-profile__main-col">
          <section className="club-profile__card" aria-labelledby="club-about-heading">
            <div className="club-profile__section-head">
              <h3 id="club-about-heading" className="card__title">
                <Info size={14} className="card__icon" aria-hidden />
                О клубе
              </h3>
            </div>
            {club.description?.trim() ? (
              <p className="club-profile__about-text club-profile__about-description">
                {club.description.trim()}
              </p>
            ) : null}
          </section>

          <aside className="club-profile__card club-page__tournaments-aside" aria-labelledby="club-tournaments-heading">
              <div className="club-page__tournaments-board-main">
              {isTournamentsLoading ? (
                <LoadingSkeleton lines={4} />
              ) : clubTournaments.length === 0 ? (
                <p className="tournaments-board__empty">
                  <strong>Пока нет турниров.</strong>
                  <br />
                  Когда клуб появится в турнирах, они отобразятся здесь списком.
                </p>
              ) : (
                <TournamentListTable
                  tournaments={clubTournaments}
                  title="Турниры клуба"
                  totalLabel="Организовано"
                />
              )}
            </div>
          </aside>
        </div>

        <div className="club-profile__side-col">
          <section className="club-profile__card club-page__manager-panel" aria-labelledby="club-manager-heading">
            <div className="club-page__manager-toolbar">
              <h2 id="club-manager-heading" className="club-profile__section-title">
                Состав клуба
              </h2>
            </div>

            <div className="club-page__manager-group" aria-labelledby="club-lead-manager-heading">
              <h3 id="club-lead-manager-heading" className="club-page__manager-subtitle">
                Руководитель
              </h3>
              {manager ? (
                <Link href={`/profile/${manager.id}`} className="club-page__manager-row club-page__manager-row--profile">
                  <div className="club-page__manager-photo club-page__manager-photo--sm">
                    {manager.photoUrl?.trim() ? (
                      <img
                        className="club-page__manager-img"
                        src={manager.photoUrl}
                        alt={formatClubManagerName(manager)}
                        width={88}
                        height={88}
                      />
                    ) : (
                      <Image
                        className="club-page__manager-img"
                        src={`https://picsum.photos/seed/avatar-${manager.id + 1}/200/200`}
                        alt={formatClubManagerName(manager)}
                        width={88}
                        height={88}
                      />
                    )}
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
            </div>

            <div className="club-page__manager-footer">
              <div className="club-page__manager-members" aria-labelledby="club-members-heading">
                <h3 id="club-members-heading" className="club-page__manager-subtitle">
                  Руководитель
                </h3>
                {clubMembers.length > 0 ? (
                  <ul className="club-page__members-list">
                    {clubMembers.map((member) => (
                      <li key={member.id} className="club-page__members-item">
                        {formatClubManagerName(member)}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="club-page__members-empty">Пока нет больше руководителей.</p>
                )}
              </div>

              {isClubCreator ? (
                <span
                  className="club-page__manager-add-wrap"
                  title={
                    manager
                      ? "Добавить ещё одного руководителя — интерфейс появится позже"
                      : "Назначение руководителя через интерфейс появится позже"
                  }
                >
                  <PrimaryButton
                    text={canEditClub ? "Добавить" : "Добавить руководителя"}
                    className="club-page__manager-add-btn"
                    onClick={handleAddManager}
                  />
                </span>
              ) : null}
            </div>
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
  const { user, initialized } = useUserAuth();
  const [club, setClub] = useState<Club | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const clubId = params.id != null ? Number(params.id) : NaN;
  const showEditButtonSkeleton =
    initialized &&
    user != null &&
    Number.isFinite(clubId) &&
    user.clubs.some((managedClub) => managedClub.id === clubId);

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
        {isLoading && <ClubDetailSkeleton showEditButtonSkeleton={showEditButtonSkeleton} />}
        {error && <p className="status-text status-text--error">{error}</p>}
        {!isLoading && !error && !club && (
          <p className="status-text status-text--error">Клуб не найден.</p>
        )}
        {club ? <ClubDetailView club={club} /> : null}
      </div>
    </main>
  );
}

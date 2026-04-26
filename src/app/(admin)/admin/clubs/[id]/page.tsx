"use client";

import Image from "next/image";
import Link from "next/link";
import "@/styles/buttons/PrimaryButton.css";
import { useEffect, useState } from "react";
import AppBreadcrumbs from "@/components/layout/AppBreadcrumbs";
import { useParams, useRouter } from "next/navigation";
import { clubService } from "@/services/clubService";
import { userService } from "@/services/userService";
import type { Club } from "@/types/club";
import type { ClubManagerResponse } from "@/types/user";
import "@/app/(public)/club/clubs.css";
import "@/app/(public)/tournaments/tournaments.css";
import { tournamentService } from "@/services/tournamentsService";
import TournamentListTable from "@/components/list/TournamentListTable";
import PrimaryButton from "@/components/button/PrimaryButton";
import SecondaryIconButton from "@/components/button/SecondaryIconButton";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import { useUserAuth } from "@/hooks/useUserAuth";
import { TournamentListItem } from "@/types/tournament";
import { isUserClubManager } from "@/utils/clubManager";
import { Building2, Info, MapPin, Pen, Phone, Trophy } from "lucide-react";

const CLUB_LIST_PATH = "/admin/clubs";

function formatUserName(firstName: string, lastName: string): string {
  return [lastName, firstName].filter(Boolean).join(" ");
}

function formatClubManagerName(clubManager: ClubManagerResponse): string {
  return formatUserName(clubManager.firstName, clubManager.lastName);
}

function getTournamentWord(count: number): string {
  const mod10 = count % 10;
  const mod100 = count % 100;
  if (mod10 === 1 && mod100 !== 11) return "турнире";
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14))
    return "турнирах";
  return "турнирах";
}

function ClubDetailSkeleton({
  showEditButtonSkeleton,
}: {
  showEditButtonSkeleton: boolean;
}) {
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
              {showEditButtonSkeleton ? (
                <div className="club-page__skeleton-button" />
              ) : null}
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
  const [clubTournaments, setClubTournaments] = useState<TournamentListItem[]>(
    [],
  );
  const [isTournamentsLoading, setIsTournamentsLoading] = useState(true);
  const [isAddingManager, setIsAddingManager] = useState(false);
  const [isAddManagerFormVisible, setIsAddManagerFormVisible] = useState(false);
  const [managerIdInput, setManagerIdInput] = useState("");
  const [addManagerError, setAddManagerError] = useState<string | null>(null);
  const [localClub, setLocalClub] = useState(club);
  const isAdmin = true
  const managerIdValue = Number(managerIdInput);
  const canSubmitManager =
    Number.isInteger(managerIdValue) && managerIdValue > 0 && !isAddingManager;
  const manager = localClub.managers?.[0];
  const clubMembers = localClub.managers?.slice(1) ?? [];
  const allManagers = localClub.managers ?? [];
  const canEditClub = isAdmin //user.isAdmin; // временно разрешаем всем редактировать, пока нет админов
  const isClubCreator = user != null && manager?.id === user.id;
  const rawPhoto = localClub.photoUrl?.trim() ?? "";
  const coverSrc =
    rawPhoto !== ""
      ? rawPhoto
      : `https://picsum.photos/seed/avatar-${localClub.id + 1}/640/640`;

  useEffect(() => {
    setLocalClub(club);
  }, [club]);

  function handleAddManager() {
    if (!user) {
      router.push("/login");
      return;
    }
    if (!canEditClub) return;
    setIsAddManagerFormVisible((prev) => !prev);
  }

  async function handleSubmitAddManager() {
    if (!canSubmitManager) {
      setAddManagerError("Укажите корректный ID пользователя.");
      return;
    }

    setAddManagerError(null);
    setIsAddingManager(true);
    try {
      const targetUser = await userService.getById(managerIdValue);
      if (!targetUser) {
        setAddManagerError("Пользователь с таким ID не найден.");
        return;
      }

      if (targetUser.type !== "juridical") {
        setAddManagerError(
          "Назначить руководителем можно только пользователя с типом 'Юридическое лицо'.",
        );
        return;
      }

      await clubService.addManager(localClub.id, managerIdValue);
      const refreshedClub = await clubService.getById(localClub.id);
      if (refreshedClub) {
        setLocalClub(refreshedClub);
      }
      setManagerIdInput("");
      setIsAddManagerFormVisible(false);
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : "Не удалось добавить руководителя.";
      setAddManagerError(message);
    } finally {
      setIsAddingManager(false);
    }
  }

  useEffect(() => {
    async function loadData() {
      setIsTournamentsLoading(true);
      try {
        const tournamentsData = await tournamentService.getAll(localClub.id);
        setClubTournaments(tournamentsData);
      } catch {
        setClubTournaments([]);
      } finally {
        setIsTournamentsLoading(false);
      }
    }

    void loadData();
  }, [localClub.id]);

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
                  {localClub.name}
                </h1>
                <div className="club-profile__meta">
                  <span className="club-profile__meta-item">
                    <MapPin size={14} />
                    {localClub.city}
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
            {localClub.description?.trim() ? (
              <p className="club-profile__about-text club-profile__about-description">
                {localClub.description.trim()}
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

            <div className="club-page__manager-footer">
              <div className="club-page__manager-members">
                {allManagers.length > 0 ? (
                  <div className="club-page__members-list">
                    {allManagers.map((member) => (
                      <Link
                        key={member.id}
                        href={`/profile/${member.id}`}
                        className="club-page__manager-row club-page__manager-row--profile"
                      >
                        <div className="club-page__manager-photo club-page__manager-photo--sm">
                          {member.photoUrl?.trim() ? (
                            <img
                              className="club-page__manager-img"
                              src={member.photoUrl}
                              alt={formatClubManagerName(member)}
                              width={88}
                              height={88}
                            />
                          ) : (
                            <Image
                              className="club-page__manager-img"
                              src={`https://picsum.photos/seed/avatar-${member.id + 1}/200/200`}
                              alt={formatClubManagerName(member)}
                              width={88}
                              height={88}
                            />
                          )}
                        </div>
                        <div className="club-page__manager-info">
                          <p className="club-page__manager-name">{formatClubManagerName(member)}</p>
                          <p className="club-page__manager-hint">Открыть профиль</p>
                        </div>
                        <span className="club-page__manager-chevron" aria-hidden>
                          →
                        </span>
                      </Link>
                    ))}
                  </div>
                ) : (
                  <p className="club-page__members-empty">Пока нет руководителей клуба.</p>
                )}
              </div>

              {canEditClub ? (
                <div className="club-page__manager-add-wrap">
                  <PrimaryButton
                    text={canEditClub ? "Добавить" : "Добавить руководителя"}
                    className="club-page__manager-add-btn"
                    onClick={handleAddManager}
                  />
                  {isAddManagerFormVisible ? (
                    <div className="club-page__manager-add-form">
                      <input
                        className="app-input__field"
                        type="number"
                        min={1}
                        value={managerIdInput}
                        onChange={(event) => setManagerIdInput(event.target.value)}
                        placeholder="ID пользователя"
                      />
                      <PrimaryButton
                        text={isAddingManager ? "Добавление..." : "Подтвердить"}
                        className="club-page__manager-add-btn"
                        onClick={handleSubmitAddManager}
                        disabled={!canSubmitManager}
                      />
                    </div>
                  ) : null}
                  {addManagerError ? (
                    <p className="profile-page__status profile-page__status--error">{addManagerError}</p>
                  ) : null}
                </div>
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
                <span>{[localClub.country, localClub.city, localClub.address].filter(Boolean).join(", ") || "Адрес не указан"}</span>
              </p>
              <p className="club-profile__contact-row">
                <span className="club-profile__contact-icon" aria-hidden>
                  <Phone size={14} />
                </span>
                <span>{localClub.contactPhone || "Телефон не указан"}</span>
              </p>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default function AdminClubDetailPage() {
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

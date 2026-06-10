"use client";

import Link from "next/link";
import "@/styles/buttons/PrimaryButton.css";
import { useEffect, useState, useMemo } from "react";
import AppBreadcrumbs, { type BreadcrumbItem } from "@/components/layout/AppBreadcrumbs";
import { useParams, useRouter } from "next/navigation";
import { clubService } from "@/services/clubService";
import { managerInvitationService } from "@/services/managerInvitationService";
import type { Club } from "@/types/club";
import { ClubLogo } from "@/components/club/ClubLogo";
import { UserAvatar } from "@/components/user/UserAvatar";
import type { ClubManagerResponse } from "@/types/user";
import "../clubs.css";
import "../../tournaments/tournaments.css";
import "@/styles/tables/Pagination.css";
import { loadClubTournamentsPage } from "@/services/profileBodyLoaders";
import TournamentListTable from "@/components/list/TournamentListTable";
import Pagination from "@/components/page/Pagination";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import SecondaryIconButton from "@/components/button/SecondaryIconButton";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import { useUserAuth } from "@/hooks/useUserAuth";
import { TournamentListItem } from "@/types/tournament";
import JuridicalManagerInviteField from "@/components/club/JuridicalManagerInviteField";
import ClubBranchesPanel from "@/components/club/ClubBranchesPanel";
import type { ManagerInviteCandidate, ManagerInvitation } from "@/types/managerInvitation";
import { useToast } from "@/components/toast/ToastProvider";
import { getUserErrorMessage } from "@/utils/userError";
import { isUserClubManager } from "@/utils/clubManager";
import { Info, MapPin, Pen, Phone, Plus, Trophy } from "lucide-react";

const CLUB_LIST_PATH = "/club";

function formatUserName(firstName: string, lastName: string): string {
  return [lastName, firstName].filter(Boolean).join(" ");
}

function formatClubManagerName(clubManager: ClubManagerResponse): string {
  return formatUserName(clubManager.firstName, clubManager.lastName)
}

// function getTournamentWord(count: number): string {
//   const mod10 = count % 10;
//   const mod100 = count % 100;
//   if (mod10 === 1 && mod100 !== 11) return "турнире";
//   if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return "турнирах";
//   return "турнирах";
// }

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
  const { showToast } = useToast();
  const [inviteCandidate, setInviteCandidate] = useState<ManagerInviteCandidate | null>(null);
  const [clubOutgoingInvites, setClubOutgoingInvites] = useState<ManagerInvitation[]>([]);
  const [clubTournaments, setClubTournaments] = useState<TournamentListItem[]>([]);
  const [clubTournamentsPage, setClubTournamentsPage] = useState(1);
  const [clubTournamentsTotal, setClubTournamentsTotal] = useState(0);
  const [clubTournamentsTotalPages, setClubTournamentsTotalPages] = useState(1);
  const [isTournamentsLoading, setIsTournamentsLoading] = useState(true);
  const [isSendingInvite, setIsSendingInvite] = useState(false);
  const [addManagerError, setAddManagerError] = useState<string | null>(null);
  const [localClub, setLocalClub] = useState(club);

  const excludedInviteUserIds = useMemo(() => {
    const ids = new Set<number>();
    (localClub.managers ?? []).forEach((m) => ids.add(m.id));
    clubOutgoingInvites.forEach((inv) => {
      if (inv.status === "pending") ids.add(inv.recipientId);
    });
    return ids;
  }, [localClub.managers, clubOutgoingInvites]);

  const canSubmitInvite =
    inviteCandidate != null && !isSendingInvite;

  const allManagers = useMemo(() => localClub.managers ?? [], [localClub.managers]);
  const canEditClub = user != null && isUserClubManager(localClub, user.id);

  useEffect(() => {
    setLocalClub(club);
  }, [club]);

  useEffect(() => {
    if (!canEditClub || !user) return;
    let cancelled = false;

    managerInvitationService
      .getOutgoing()
      .then((list) => {
        if (cancelled) return;
        setClubOutgoingInvites(list.filter((inv) => inv.clubId === localClub.id));
      })
      .catch(() => {
        if (!cancelled) setClubOutgoingInvites([]);
      });

    return () => {
      cancelled = true;
    };
  }, [canEditClub, user, localClub.id]);

  async function handleSendManagerInvite() {
    if (!canSubmitInvite || !inviteCandidate) {
      setAddManagerError("Выберите пользователя из списка поиска.");
      return;
    }

    setAddManagerError(null);
    setIsSendingInvite(true);
    try {
      await managerInvitationService.create(localClub.id, inviteCandidate.id);
      showToast({
        variant: "success",
        message: "Приглашение отправлено. Получатель увидит его в профиле.",
      });
      setInviteCandidate(null);
      const outgoing = await managerInvitationService.getOutgoing();
      setClubOutgoingInvites(outgoing.filter((inv) => inv.clubId === localClub.id));
    } catch (err) {
      setAddManagerError(getUserErrorMessage(err, "Не удалось отправить приглашение."));
    } finally {
      setIsSendingInvite(false);
    }
  }

  useEffect(() => {
    setClubTournamentsPage(1);
  }, [localClub.id]);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setIsTournamentsLoading(true);
      try {
        const response = await loadClubTournamentsPage(localClub.id, clubTournamentsPage);
        if (cancelled) return;
        setClubTournaments(response.data);
        setClubTournamentsTotal(response.meta.total);
        setClubTournamentsTotalPages(Math.max(response.meta.totalPages, 1));
        if (response.meta.page > response.meta.totalPages && response.meta.totalPages > 0) {
          setClubTournamentsPage(response.meta.totalPages);
        }
      } catch {
        if (!cancelled) {
          setClubTournaments([]);
          setClubTournamentsTotal(0);
          setClubTournamentsTotalPages(1);
        }
      } finally {
        if (!cancelled) setIsTournamentsLoading(false);
      }
    }

    void loadData();
    return () => {
      cancelled = true;
    };
  }, [localClub.id, clubTournamentsPage]);

  const clubBreadcrumbItems = useMemo((): BreadcrumbItem[] => {
    return [
      { label: "Главная", href: "/" },
      { label: "Клубы", href: CLUB_LIST_PATH },
      { label: localClub.name },
    ];
  }, [localClub.name]);

  // Удалено: countryLabel, tournamentsCount (не использовались)

  return (
    <div className="club-page max-w w-full">
      <section className="club-profile__cover" aria-label={`Обложка клуба ${club.name}`}>
        <ClubLogo variant="cover" photoUrl={localClub.photoUrl} alt={club.name} priority />
        <div className="club-profile__cover-overlay" aria-hidden />
      </section>

      <section className="club-profile__header-band">
        <div className="club-profile__header-inner">
          <AppBreadcrumbs items={clubBreadcrumbItems} className="club-profile__breadcrumbs" />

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
                    <Trophy size={14} />
                    {clubTournamentsTotal} турниров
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
            </div>
          </div>
        </div>
      </section>

      <div className="club-profile__layout">
        <div className="club-profile__main-col">
          {localClub.description?.trim() ? (
            <section className="club-profile__card" aria-labelledby="club-about-heading">
              <div className="club-profile__section-head">
                <h3 id="club-about-heading" className="card__title">
                  <Info size={14} className="card__icon" aria-hidden />
                  О клубе
                </h3>
              </div>
              <p className="club-profile__about-text club-profile__about-description">
                {localClub.description.trim()}
              </p>
            </section>
          ) : null}

          <aside className="club-profile__card club-page__tournaments-aside" aria-labelledby="club-tournaments-heading">
            <div className="club-page__tournaments-board-main">
              {!isTournamentsLoading && clubTournamentsTotal === 0 ? (
                <p className="tournaments-board__empty">
                  <strong>Пока нет турниров.</strong>
                  <br />
                  Когда клуб появится в турнирах, они отобразятся здесь списком.
                </p>
              ) : (
                <>
                  <TournamentListTable
                    tournaments={clubTournaments}
                    title="Турниры клуба"
                    totalLabel="Организовано"
                    totalCount={clubTournamentsTotal}
                    serverSorted
                    loading={isTournamentsLoading}
                    footer={
                      clubTournamentsTotal > 0 ? (
                        <Pagination
                          page={clubTournamentsPage}
                          totalPages={clubTournamentsTotalPages}
                          onPageChange={setClubTournamentsPage}
                          ariaLabel="Страницы турниров клуба"
                        />
                      ) : null
                    }
                  />
                </>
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
                          <UserAvatar
                            photoUrl={member.photoUrl}
                            alt={formatClubManagerName(member)}
                            variant="clubManager"
                          />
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
                  {/* Выпадающее меню - всегда видимо */}
                  <div className="club-page__manager-dropdown">
                    <div className="club-page__manager-add-form">
                      <div className="club-page__manager-invite-field">
                        <JuridicalManagerInviteField
                          excludedUserIds={excludedInviteUserIds}
                          value={inviteCandidate}
                          onChange={setInviteCandidate}
                          disabled={isSendingInvite}
                        />
                      </div>
                      <div>
                        <PrimaryIconButton
                          text={isSendingInvite ? "…" : "Пригласить"}
                          className="club-page__manager-confirm-btn"
                          onClick={() => void handleSendManagerInvite()}
                          disabled={!canSubmitInvite}
                          icon={Plus}
                        />
                      </div>
                    </div>
                    {addManagerError && (
                      <p className="club-page__dropdown-error">{addManagerError}</p>
                    )}
                  </div>
                </div>
              ) : null}
            </div>
          </section>

          <section className="club-profile__card" aria-labelledby="club-contact-heading">
            <h2 id="club-contact-heading" className="club-profile__section-title">
              Контактная информация
            </h2>
            <p className="club-profile__contact-lead">Главный филиал</p>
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

          <ClubBranchesPanel
            clubId={localClub.id}
            canManage={canEditClub}
            clubCountryName={localClub.country}
          />
        </div>
      </div>
    </div>
  );
}

export default function ClubDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { user, initialized } = useUserAuth();
  const [club, setClub] = useState<Club | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const routeSlug = params.id?.trim() ?? "";
  const numericClubId = Number(routeSlug);
  const showEditButtonSkeleton =
    initialized &&
    user != null &&
    Number.isFinite(numericClubId) &&
    (user.clubs ?? []).some((managedClub) => managedClub.id === numericClubId);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      if (!routeSlug) {
        setIsLoading(false);
        setClub(null);
        setError(null);
        return;
      }
      setIsLoading(true);
      setError(null);
      try {
        const data = await clubService.getById(routeSlug);
        if (cancelled) return;
        setClub(data);
        if (data && /^\d+$/.test(routeSlug) && data.slug && data.slug !== routeSlug) {
          router.replace(`${CLUB_LIST_PATH}/${data.slug}`);
        }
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
  }, [routeSlug, router]);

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
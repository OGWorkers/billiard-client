"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import DataTable from "@/components/list/DataTable";
import InfoCard from "@/components/card/InfoCard";
import TournamentListTable from "@/components/list/TournamentListTable";
import Pagination from "@/components/page/Pagination";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import AnnouncementListCard from "@/components/announcement/AnnouncementListCard";
import TournamentApplicationResultCard from "@/components/application/TournamentApplicationResultCard";
import { useUserAuth } from "@/hooks/useUserAuth";
import ManagerInvitationsPanel from "@/components/profile/ManagerInvitationsPanel";
import SubscriptionCard from "@/components/profile/SubscriptionCard";
import { ClubLogo } from "@/components/club/ClubLogo";
import type { User } from "@/types/user";
import ProfileHeaderBlock from "./ProfileHeaderBlock";
import { ProfileTournamentFilterTabs } from "./ProfileTournamentFilterTabs";
import { useProfileBodyTabs } from "@/hooks/useProfileBodyTabs";
import { useProfileBodyData } from "@/hooks/useProfileBodyData";
import {
  buildRatingRows,
  formatFullName,
  getLegalStatusPresentation,
  getRatingRowKey,
  ratingColumns,
  resolveLegalDecision,
  resolveTournamentApplicationDecision,
} from "@/services/profileBodyMapper";
import {
  APPLICATION_DATE_LABEL,
  formatApplicationProfileDate,
} from "@/utils/formatDate";
import { announcementService } from "@/services/announcementService";
import ConfirmDialog from "@/components/feedback/ConfirmDialog";
import { useToast } from "@/components/toast/ToastProvider";
import { getUserErrorMessage } from "@/utils/userError";
import "./profile.css";
import "@/styles/announcement/cards.css";
import "@/styles/application/cards.css";
import "@/styles/profile/ManagerInvitationsPanel.css";
import "@/styles/components/UnreadTabBadge.css";
import "@/styles/tables/Pagination.css";

export default function ProfileBody({
  player,
  showEditProfileButton = false,
}: {
  player: User;
  showEditProfileButton?: boolean;
}) {
  const { showToast } = useToast();
  const { user: authUser } = useUserAuth();
  const [announcementActionId, setAnnouncementActionId] = useState<number | null>(null);
  const [deleteAnnouncementId, setDeleteAnnouncementId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const isOwnProfile = authUser != null && authUser.id === player.id;
  const hasOrganizerAccess = Boolean(player.subscription?.isActive);
  const showAnnouncementsTab = hasOrganizerAccess;
  const showFavoritesTab = showEditProfileButton;
  const showApplicationsTab = showEditProfileButton;
  const showCreatedTournamentsTab = hasOrganizerAccess;

  const {
    activePageTab,
    activeTournamentTab,
    activeAnnouncementTab,
    goToProfileTab,
    goToApplicationsTab,
    goToAnnouncementsTab,
    goToFavoritesTab,
    selectParticipatingTournaments,
    selectManagedTournaments,
    selectActiveAnnouncements,
    selectInactiveAnnouncements,
  } = useProfileBodyTabs({
    showFavoritesTab,
    showApplicationsTab,
    showAnnouncementsTab,
  });

  const {
    playerTournaments,
    playerTournamentsPage,
    setPlayerTournamentsPage,
    playerTournamentsTotal,
    playerTournamentsTotalPages,
    managedTournaments,
    managedTournamentsPage,
    setManagedTournamentsPage,
    managedTournamentsTotal,
    managedTournamentsTotalPages,
    tournamentsLoading,
    managedTournamentsLoading,
    tournamentsError,
    managedTournamentsError,
    favoriteAnnouncementIds,
    announcementCatalog,
    myActiveAnnouncements,
    myInactiveAnnouncements,
    myAnnouncementsLoading,
    myAnnouncementsError,
    favoritesLoading,
    favoritesError,
    applicationsLoading,
    applicationsError,
    applicationsFeed,
    applicationsTabUnreadCount,
    acknowledgeApplicationsTabSeen,
    handleToggleAnnouncementFavorite,
    refreshMyAnnouncements,
  } = useProfileBodyData({
    playerId: player.id,
    activePageTab,
    activeTournamentTab,
    showApplicationsTab,
    showFavoritesTab,
    showAnnouncementsTab,
  });

  const ratingRows = useMemo(() => buildRatingRows(player), [player]);
  const fullName = useMemo(() => formatFullName(player), [player]);
  const totalMatches = useMemo(
    () => (player.ratings ?? []).reduce((sum, rating) => sum + rating.matchesPlayed, 0),
    [player],
  );
  const totalWins = useMemo(
    () => (player.ratings ?? []).reduce((sum, rating) => sum + rating.wins, 0),
    [player],
  );
  const ratingsCount = ratingRows.length;

  const hasPlayerTournaments = playerTournamentsTotal > 0;
  const hasManagedTournaments = managedTournamentsTotal > 0;

  const visibleAnnouncements = useMemo(
    () =>
      activeAnnouncementTab === "active" ? myActiveAnnouncements : myInactiveAnnouncements,
    [activeAnnouncementTab, myActiveAnnouncements, myInactiveAnnouncements],
  );

  const favoriteAnnouncements = useMemo(
    () => announcementCatalog.filter((item) => favoriteAnnouncementIds.includes(item.id)),
    [announcementCatalog, favoriteAnnouncementIds],
  );

  const handleDeleteMyAnnouncement = useCallback((id: number) => {
    setDeleteAnnouncementId(id);
  }, []);

  const handleDeleteCancel = useCallback(() => {
    setDeleteAnnouncementId(null);
  }, []);

  const handleDeleteConfirm = useCallback(() => {
    if (isDeleting || deleteAnnouncementId == null) return;
    setIsDeleting(true);
    setAnnouncementActionId(deleteAnnouncementId);
    void (async () => {
      try {
        await announcementService.delete(deleteAnnouncementId);
        await refreshMyAnnouncements();
        showToast({
          variant: "success",
          title: "Объявление удалено",
          message: "Объявление успешно удалено.",
        });
        setDeleteAnnouncementId(null);
      } catch (error) {
        showToast({
          variant: "error",
          title: "Ошибка удаления",
          message: getUserErrorMessage(error, "Не удалось удалить объявление."),
        });
      } finally {
        setIsDeleting(false);
        setAnnouncementActionId(null);
      }
    })();
  }, [deleteAnnouncementId, isDeleting, refreshMyAnnouncements, showToast]);

  const handleToggleMyAnnouncementStatus = useCallback(
    (id: number, nextStatus: "active" | "inactive") => {
      setAnnouncementActionId(id);
      void (async () => {
        try {
          await announcementService.toggleStatus(id, nextStatus);
          await refreshMyAnnouncements();
          showToast({
            variant: "success",
            title: nextStatus === "active" ? "Объявление активировано" : "Объявление деактивировано",
            message:
              nextStatus === "active"
                ? "Объявление перемещено в активные."
                : "Объявление перемещено в неактивные.",
          });
        } catch (error) {
          showToast({
            variant: "error",
            title: "Ошибка статуса",
            message: getUserErrorMessage(error, "Не удалось изменить статус объявления."),
          });
        } finally {
          setAnnouncementActionId(null);
        }
      })();
    },
    [refreshMyAnnouncements, showToast],
  );

  const tournamentFilterTabs = useMemo(
    () =>
      showCreatedTournamentsTab ? (
        <ProfileTournamentFilterTabs
          showCreatedTab={showCreatedTournamentsTab}
          activeMode={activeTournamentTab}
          onParticipating={selectParticipatingTournaments}
          onMine={selectManagedTournaments}
        />
      ) : undefined,
    [
      showCreatedTournamentsTab,
      activeTournamentTab,
      selectParticipatingTournaments,
      selectManagedTournaments,
    ],
  );

  return (
    <section className="player-profile">
      <ProfileHeaderBlock player={player} fullName={fullName} />

      <div className="player-profile__tabs app-section-band__tabs" role="tablist" aria-label="Разделы профиля">
        <button
          type="button"
          role="tab"
          aria-selected={activePageTab === "profile"}
          className={`tournament-tabs__item ${activePageTab === "profile" ? "is-active" : "is-inactive"}`}
          onClick={goToProfileTab}
        >
          Профиль
        </button>
        {showApplicationsTab ? (
          <button
            type="button"
            role="tab"
            aria-selected={activePageTab === "applications"}
            className={`tournament-tabs__item ${activePageTab === "applications" ? "is-active" : "is-inactive"}`}
            onClick={goToApplicationsTab}
          >
            Мои заявки
            {applicationsTabUnreadCount > 0 ? (
              <span
                className="app-unread-tab-badge"
                aria-label={`Непросмотренные обновления: ${applicationsTabUnreadCount}`}
              >
                {applicationsTabUnreadCount > 99 ? "99+" : applicationsTabUnreadCount}
              </span>
            ) : null}
          </button>
        ) : null}
        {showAnnouncementsTab ? (
          <button
            type="button"
            role="tab"
            aria-selected={activePageTab === "announcements"}
            className={`tournament-tabs__item ${activePageTab === "announcements" ? "is-active" : "is-inactive"}`}
            onClick={goToAnnouncementsTab}
          >
            Объявления
          </button>
        ) : null}
        {showFavoritesTab ? (
          <button
            type="button"
            role="tab"
            aria-selected={activePageTab === "favorites"}
            className={`tournament-tabs__item ${activePageTab === "favorites" ? "is-active" : "is-inactive"}`}
            onClick={goToFavoritesTab}
          >
            Избранное
          </button>
        ) : null}
      </div>

      {activePageTab === "profile" ? (
        <div className="player-profile__layout">
          <div className="player-profile__tournaments-col">
            <div className="player-profile__tournaments">
              {activeTournamentTab === "participating" ? (
                tournamentsError ? (
                  <p className="profile-page__status profile-page__status--error">{tournamentsError}</p>
                ) : (
                  <>
                    <TournamentListTable
                      tournaments={playerTournaments}
                      title="Турниры"
                      controls={tournamentFilterTabs}
                      totalCount={playerTournamentsTotal}
                      serverSorted
                      loading={tournamentsLoading}
                      footer={
                        hasPlayerTournaments ? (
                          <Pagination
                            page={playerTournamentsPage}
                            totalPages={playerTournamentsTotalPages}
                            onPageChange={setPlayerTournamentsPage}
                            ariaLabel="Страницы турниров с участием"
                          />
                        ) : null
                      }
                    />
                    {!tournamentsLoading && !hasPlayerTournaments ? (
                      <p className="profile-page__status">Нет турниров с вашим участием.</p>
                    ) : null}
                  </>
                )
              ) : managedTournamentsError ? (
                <p className="profile-page__status profile-page__status--error">{managedTournamentsError}</p>
              ) : (
                <>
                  <TournamentListTable
                    tournaments={managedTournaments}
                    title="Турниры"
                    totalLabel="Создано"
                    totalCount={managedTournamentsTotal}
                    serverSorted
                    loading={managedTournamentsLoading}
                    controls={tournamentFilterTabs}
                    footer={
                      hasManagedTournaments ? (
                        <Pagination
                          page={managedTournamentsPage}
                          totalPages={managedTournamentsTotalPages}
                          onPageChange={setManagedTournamentsPage}
                          ariaLabel="Страницы созданных турниров"
                        />
                      ) : null
                    }
                  />
                  {!managedTournamentsLoading && !hasManagedTournaments ? (
                    <p className="profile-page__status">Нет созданных турниров.</p>
                  ) : null}
                </>
              )}
            </div>
          </div>

          <div className="player-profile__summary-col">
            {isOwnProfile ? (
              <SubscriptionCard
                subscription={player.subscription}
                userType={player.type}
              />
            ) : null}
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
                getRowKey={getRatingRowKey}
                tableClassName="player-profile__table"
              />
            </InfoCard>

            <InfoCard
              title={
                <span className="player-profile__summary-head">
                  <span className="player-profile__summary-title">Клубы</span>
                  <span className="player-profile__clubs-total">
                    Клубов {(player.clubs ?? []).length}
                  </span>
                </span>
              }
              className="player-profile__clubs-card"
            >
              {player.clubs?.length ? (
                <div className="player-profile__clubs-grid">
                  {player.clubs.map((club) => (
                    <Link
                      key={club.id}
                      href={`/club/${club.slug || club.id}`}
                      className="player-profile__club-card"
                    >
                      <div className="player-profile__club-card-avatar-wrap">
                        <ClubLogo variant="chip" photoUrl={club.photoUrl} alt={club.name} />
                      </div>
                      <div className="player-profile__club-card-body">
                        <span className="player-profile__club-card-title">{club.name}</span>
                      </div>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="profile-page__status">Игрок не состоит в клубах.</p>
              )}
            </InfoCard>
          </div>
        </div>
      ) : activePageTab === "applications" ? (
        <div className="player-profile__favorites">
          {isOwnProfile ? (
            <ManagerInvitationsPanel onInvitationsChanged={acknowledgeApplicationsTabSeen} />
          ) : null}
          <div className="profile-applications-list">
            {applicationsLoading ? (
              <LoadingSkeleton lines={4} />
            ) : applicationsError ? (
              <p className="profile-page__status profile-page__status--error">{applicationsError}</p>
            ) : (
              <>
                {applicationsFeed.map((item) => {
                  if (item.kind === "legal") {
                    const notification = item.notification;
                    const decision = resolveLegalDecision(notification);
                    const { chipClass, label } = getLegalStatusPresentation(decision);
                    const legalNoticeDate = formatApplicationProfileDate(notification.createdAt);
                    return (
                      <article
                        key={`legal-status-${notification.id}`}
                        className="application-card profile-legal-status-card profile-tournament-application-card"
                      >
                        <div className="profile-tournament-application-card__body">
                          <div className="manager-invitations-panel__top">
                            <div className="manager-invitations-panel__main">
                              <h3 className="manager-invitations-panel__card-title">
                                Оформление подписки
                              </h3>
                            </div>
                            <div className="manager-invitations-panel__rail">
                              <span className={`application-card__status-chip ${chipClass}`}>{label}</span>
                            </div>
                          </div>
                          <p className="application-card__text">
                            Сообщение от администрации проекта: <br />{" "}
                            {notification.message || "Заявка обработана администратором."}
                          </p>
                        </div>
                        {legalNoticeDate ? (
                          <div className="profile-legal-status-card__footer profile-tournament-application-card__footer">
                            <span className="profile-tournament-application-card__footer-label">
                              {APPLICATION_DATE_LABEL.decision}
                            </span>
                            <time dateTime={notification.createdAt}>{legalNoticeDate}</time>
                          </div>
                        ) : null}
                      </article>
                    );
                  }

                  if (item.kind === "tournament_notification") {
                    const notification = item.notification;
                    const decision = resolveTournamentApplicationDecision(notification);
                    const { chipClass, label } = getLegalStatusPresentation(decision);
                    const noticeDate = formatApplicationProfileDate(notification.createdAt);
                    return (
                      <article
                        key={`tournament-status-${notification.id}`}
                        className="application-card profile-legal-status-card profile-tournament-application-card"
                      >
                        <div className="profile-tournament-application-card__body">
                          <div className="manager-invitations-panel__top">
                            <div className="manager-invitations-panel__main">
                              <h3 className="manager-invitations-panel__card-title">
                                {notification.title}
                              </h3>
                            </div>
                            <div className="manager-invitations-panel__rail">
                              <span className={`application-card__status-chip ${chipClass}`}>{label}</span>
                            </div>
                          </div>
                          <p className="application-card__text">{notification.message}</p>
                        </div>
                        {noticeDate ? (
                          <div className="profile-legal-status-card__footer profile-tournament-application-card__footer">
                            <span className="profile-tournament-application-card__footer-label">
                              {APPLICATION_DATE_LABEL.decision}
                            </span>
                            <time dateTime={notification.createdAt}>{noticeDate}</time>
                          </div>
                        ) : null}
                      </article>
                    );
                  }

                  const app = item.application;
                  return (
                    <TournamentApplicationResultCard
                      key={app.id}
                      tournamentId={app.tournamentId}
                      tournamentSlug={app.tournamentSlug}
                      tournamentName={app.tournamentTitle}
                      status={app.status}
                      createdAt={app.createdAt}
                      updatedAt={app.updatedAt}
                    />
                  );
                })}

                {applicationsFeed.length === 0 ? (
                  <p className="profile-page__status">Нет заявок на участие в турнирах.</p>
                ) : null}
              </>
            )}
          </div>
        </div>
      ) : activePageTab === "announcements" ? (
        <div className="player-profile__favorites">
          <div
            className="app-section-band__tabs player-profile__tournament-tabs"
            role="tablist"
            aria-label="Фильтр объявлений профиля"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeAnnouncementTab === "active"}
              className={`tournament-tabs__item ${activeAnnouncementTab === "active" ? "is-active" : "is-inactive"}`}
              onClick={selectActiveAnnouncements}
            >
              Активные объявления
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeAnnouncementTab === "inactive"}
              className={`tournament-tabs__item ${activeAnnouncementTab === "inactive" ? "is-active" : "is-inactive"}`}
              onClick={selectInactiveAnnouncements}
            >
              Неактивные объявления
            </button>
          </div>

          {myAnnouncementsLoading ? (
            <LoadingSkeleton lines={4} />
          ) : myAnnouncementsError ? (
            <p className="profile-page__status profile-page__status--error">{myAnnouncementsError}</p>
          ) : visibleAnnouncements.length > 0 ? (
            <div className="announcement-page__list">
              {visibleAnnouncements.map((item) => (
                <AnnouncementListCard
                  key={item.id}
                  item={item}
                  actionsMode="manage"
                  isActiveAnnouncement={item.isActive}
                  onDeleteAnnouncement={handleDeleteMyAnnouncement}
                  onToggleAnnouncementStatus={handleToggleMyAnnouncementStatus}
                  actionsDisabled={announcementActionId === item.id}
                />
              ))}
            </div>
          ) : (
            <div className="player-profile__tab-empty">
              <p className="profile-page__status">
                {activeAnnouncementTab === "active"
                  ? "Активных объявлений пока нет."
                  : "Неактивных объявлений пока нет."}
              </p>
            </div>
          )}
        </div>
      ) : activePageTab === "favorites" ? (
        <div className="player-profile__favorites">
          {favoritesLoading ? (
            <LoadingSkeleton lines={4} />
          ) : favoritesError ? (
            <p className="profile-page__status profile-page__status--error">{favoritesError}</p>
          ) : favoriteAnnouncements.length > 0 ? (
            <div className="announcement-page__list">
              {favoriteAnnouncements.map((item) => (
                <AnnouncementListCard
                  key={item.id}
                  item={item}
                  isFavorite
                  onToggleFavorite={handleToggleAnnouncementFavorite}
                />
              ))}
            </div>
          ) : (
            <div className="player-profile__tab-empty">
              <p className="profile-page__status">
                В избранном пока пусто. Нажмите на сердечко в объявлениях.
              </p>
              <Link className="player-profile__favorites-link" href="/announcement">
                Перейти к объявлениям
              </Link>
            </div>
          )}
        </div>
      ) : null}

      <ConfirmDialog
        isOpen={deleteAnnouncementId != null}
        title="Удалить объявление?"
        description="Объявление будет удалено без возможности восстановления."
        confirmText="Удалить"
        isConfirming={isDeleting}
        onCancel={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
      />
    </section>
  );
}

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
import ClubApplicationPendingCard from "@/components/application/ClubApplicationPendingCard";
import SubscriptionApplicationPendingCard from "@/components/application/SubscriptionApplicationPendingCard";
import ApplicationNotificationCard from "@/components/application/ApplicationNotificationCard";
import ManagerInvitationCard from "@/components/profile/ManagerInvitationCard";
import { useUserAuth } from "@/hooks/useUserAuth";
import { useManagerInvitationActions } from "@/hooks/useManagerInvitationActions";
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
  getRatingRowKey,
  ratingColumns,
  resolveLegalDecision,
  resolveClubApplicationDecision,
  getSubscriptionPaymentAction,
} from "@/services/profileBodyMapper";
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
    reloadApplicationsTab,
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

  const handleInvitationChanged = useCallback(async () => {
    await reloadApplicationsTab();
    await acknowledgeApplicationsTabSeen();
  }, [reloadApplicationsTab, acknowledgeApplicationsTabSeen]);

  const {
    actingId,
    respondDialog,
    setRespondDialog,
    cancelInviteId,
    setCancelInviteId,
    confirmInvitationResponse,
    confirmCancelOutgoing,
  } = useManagerInvitationActions(handleInvitationChanged);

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
          <div className="profile-applications-list">
            {applicationsLoading ? (
              <LoadingSkeleton lines={4} />
            ) : applicationsError ? (
              <p className="profile-page__status profile-page__status--error">{applicationsError}</p>
            ) : (
              <>
                {applicationsFeed.map((item) => {
                  if (item.kind === "manager_invitation") {
                    return (
                      <ManagerInvitationCard
                        key={`manager-invitation-${item.direction}-${item.invitation.id}`}
                        invitation={item.invitation}
                        direction={item.direction}
                        actingId={actingId}
                        onRespond={(id, action) => setRespondDialog({ id, action })}
                        onCancel={setCancelInviteId}
                      />
                    );
                  }

                  if (item.kind === "legal_application") {
                    return (
                      <SubscriptionApplicationPendingCard
                        key={`legal-application-${item.application.id}`}
                        application={item.application}
                      />
                    );
                  }

                  if (item.kind === "legal") {
                    const paymentAction = getSubscriptionPaymentAction(
                      item.notification,
                      hasOrganizerAccess,
                      player.subscription?.status,
                    );
                    return (
                      <ApplicationNotificationCard
                        key={`legal-status-${item.notification.id}`}
                        title="Оформление подписки"
                        notification={item.notification}
                        decision={resolveLegalDecision(item.notification)}
                        messagePrefix="Сообщение от администрации проекта:"
                        actionHref={paymentAction?.href}
                        actionLabel={paymentAction?.label}
                      />
                    );
                  }

                  if (item.kind === "club_notification") {
                    return (
                      <ApplicationNotificationCard
                        key={`club-status-${item.notification.id}`}
                        title="Создание клуба"
                        notification={item.notification}
                        decision={resolveClubApplicationDecision(item.notification)}
                      />
                    );
                  }

                  if (item.kind === "club_application") {
                    return (
                      <ClubApplicationPendingCard
                        key={`club-application-${item.application.id}`}
                        application={item.application}
                      />
                    );
                  }

                  if (item.kind === "application") {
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
                  }

                  return null;
                })}

                {applicationsFeed.length === 0 ? (
                  <p className="profile-page__status">Нет заявок.</p>
                ) : null}
              </>
            )}
          </div>

          {isOwnProfile ? (
            <>
              <ConfirmDialog
                isOpen={respondDialog != null}
                title={
                  respondDialog?.action === "approved"
                    ? "Принять приглашение?"
                    : "Отклонить приглашение?"
                }
                description={
                  respondDialog?.action === "approved"
                    ? "Вы станете совместным руководителем этого клуба в приложении."
                    : "Приглашение будет отклонено. Отправитель увидит статус в исходящих приглашениях."
                }
                confirmText={respondDialog?.action === "approved" ? "Принять" : "Отклонить"}
                cancelText="Закрыть"
                pendingConfirmText={
                  respondDialog?.action === "approved" ? "Принимаем…" : "Отклоняем…"
                }
                isConfirming={
                  respondDialog != null && actingId !== null && actingId === respondDialog.id
                }
                onCancel={() => {
                  if (actingId !== null) return;
                  setRespondDialog(null);
                }}
                onConfirm={() => void confirmInvitationResponse()}
              />

              <ConfirmDialog
                isOpen={cancelInviteId != null}
                title="Отозвать приглашение?"
                description="Получатель больше не увидит это приглашение во входящих."
                confirmText="Отозвать"
                cancelText="Закрыть"
                pendingConfirmText="Отзываем…"
                isConfirming={actingId !== null && actingId === cancelInviteId}
                onCancel={() => {
                  if (actingId !== null) return;
                  setCancelInviteId(null);
                }}
                onConfirm={() => void confirmCancelOutgoing()}
              />
            </>
          ) : null}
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

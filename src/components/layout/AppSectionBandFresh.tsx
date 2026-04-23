import "@/styles/layout/AppSectionBand.css";
import AppBreadcrumbs from "./AppBreadcrumbs";
import Input from "../form/InputComponent";
import {
  ChefHat,
  Filter,
  LucideIcon,
  ArrowRight,
  RotateCcw,
  CalendarDays,
} from "lucide-react";
import SelectDropdown from "../form/SelectDropdown";
import { useUserAuth } from "@/hooks/useUserAuth";
import { usePathname, useRouter } from "next/navigation";
import PrimaryArrowButton from "../button/PrimaryArrowButton";
import { ratingService } from "@/services/ratingService";
import type { TournamentStatusFilter } from "@/types/tournamentFilters";
import PrimaryIconButton from "../button/PrimaryIconButton";

type ActionConfigItem = {
  text: string;
  path?: string;
  onClick?: () => void;
  btnArrow?: LucideIcon;
};

type AppSectionBandProps = {
  className?: string;
  greenTitle: string;
  title: string;
  icon: LucideIcon;
  type: "clubs" | "tournaments" | "rating" | "announcement";
  filters?: boolean;
  tournamentsCount?: number;
  clubsCount?: number;
  playersCount?: number;
  manager?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  statusValue?: TournamentStatusFilter;
  onStatusChange?: (value: TournamentStatusFilter) => void;
  clubsTab?: "list" | "map";
  onClubsTabChange?: (tab: "list" | "map") => void;
  onRatingRefresh?: () => void | Promise<void>;
};

export default function AppSectionBandFresh({
  className,
  greenTitle,
  icon,
  filters,
  type,
  title,
  tournamentsCount,
  clubsCount,
  manager,
  searchValue,
  onSearchChange,
  playersCount,
  statusValue = "all",
  onStatusChange,
  clubsTab = "list",
  onClubsTabChange,
  onRatingRefresh,
}: AppSectionBandProps) {
  const { user } = useUserAuth();
  const router = useRouter();
  const pathname = usePathname();
  const canManagePlatform = user?.type === "juridical";

  const Icon = icon;

  const statusOptions = [
    { label: "Все", value: "all" },
    { label: "Предстоит", value: "upcoming" },
    { label: "В процессе", value: "ongoing" },
    { label: "Завершенные", value: "finished" },
  ];

  const actionConfig: Record<string, ActionConfigItem> = {
    tournaments: {
      text: "Создать турнир",
      path: "/tournaments/create",
    },
    clubs: {
      text: "Создать клуб",
      path: "/club/create",
    },
    rating: {
      text: "Обновить",
      onClick: onRatingRefresh ?? (async () => await ratingService.getTop()),
      btnArrow: RotateCcw,
    },
    announcement: {
      text: "Создать объявление",
      path: "/announcement/create",
    },
  };

  const action = actionConfig[type];
  const announcementDetailMatch = pathname.match(/^\/announcement\/([^/]+)$/);
  const isAnnouncementCreatePage = type === "announcement" && /^\/announcement\/create\/?$/.test(pathname);
  const isAnnouncementUpdatePage = type === "announcement" && /^\/announcement\/[^/]+\/update\/?$/.test(pathname);
  const isAnnouncementDetailPage = type === "announcement" && Boolean(announcementDetailMatch);
  const hideAnnouncementSearch = isAnnouncementCreatePage || isAnnouncementUpdatePage || isAnnouncementDetailPage;
  const hideAnnouncementAction = isAnnouncementCreatePage || isAnnouncementUpdatePage;
  const announcementAction = isAnnouncementDetailPage
    ? {
        text: "Редактировать объявление",
        path: `/announcement/${announcementDetailMatch?.[1]}/update`,
      }
    : action;
  const hasAnnouncementAction = type === "announcement" && !hideAnnouncementAction && Boolean(announcementAction);
  const hasDefaultAction = type !== "announcement" && Boolean(action);
  const shouldRenderManagerActions =
    user && canManagePlatform && manager && (hasAnnouncementAction || hasDefaultAction);

  return (
    <section className={`app-section-band ${className}`}>
      <div className="app-section-band__bg" />
      <div className="app-section-band__container">
        <AppBreadcrumbs />

        <div className="app-section-band__content">
          <div className="app-section-band__content-text">
            <span className="app-section-band__subtitle">
              <Icon size={18} />
              {greenTitle}
            </span>
            <span className="app-section-band__title">{title}</span>
            {type === "rating" ? (
              <p>
                Список игроков по рейтинговым очкам на основе результатов матчей
                и турниров.
              </p>
            ) : null}
            {type === "tournaments" && tournamentsCount !== undefined ? (
              <p>{tournamentsCount} официально зарегистрированных турнира</p>
            ) : type === "announcement" && tournamentsCount !== undefined ? (
              <p>{tournamentsCount} опубликованных объявлений</p>
            ) : clubsCount !== undefined ? (
              <p>{clubsCount} официально зарегистрированных клуба</p>
            ) : null}
          </div>

          {!(type === "announcement" && hideAnnouncementSearch) ? (
            <div className="app-section-band__search">
              <Input
                type="text"
                variant="theme-search"
                value={searchValue}
                onChange={(value) => onSearchChange?.(value)}
                leadingIcon="search"
                placeholder={
                  type === "tournaments"
                    ? "Название турнира"
                    : type === "announcement"
                      ? "Название объявления"
                      : type === "clubs"
                        ? "Название клуба, города"
                        : type === "rating"
                          ? "Введите ФИО"
                          : ""
                }
              />
            </div>
          ) : null}
        </div>
        <div className="app-section-band__actions-container">
          {type === "clubs" ? (
            <div className="app-section-band__tabs">
              <button
                type="button"
                onClick={() => onClubsTabChange?.("list")}
                className={`tournament-tabs__item ${
                  clubsTab === "list" ? "is-active" : "is-inactive"
                }`}
              >
                Клубы
              </button>
              <button
                type="button"
                onClick={() => onClubsTabChange?.("map")}
                className={`tournament-tabs__item ${
                  clubsTab === "map" ? "is-active" : "is-inactive"
                }`}
              >
                Карта клубов
              </button>
            </div>
          ) : null}
          {type === "rating" ? (
            <div className="rating-page__meta">
              <span className="rating-page__meta-text rating-page__meta-text--muted">
                Сезон 2026–2027
              </span>
              <span className="rating-page__meta-sep" aria-hidden="true">
                ·
              </span>
              <span className="rating-page__meta-text rating-page__meta-text--muted">
                {playersCount} игроков рейтинга
              </span>
            </div>
          ) : null}
          {filters && type === "tournaments" && (
            <div className="app-section-band__filters">
              <div className="app-section-band__filters-header">
                <Filter size={13} />
                <span>Фильтры:</span>
              </div>
              <div className="app-section-band__filters-actions">
                <SelectDropdown
                  value={statusValue}
                  options={statusOptions}
                  onChange={(value) =>
                    onStatusChange?.(value as TournamentStatusFilter)
                  }
                  ariaLabel="Все"
                  leadingIcon={<Filter size={14} />}
                />
              </div>
            </div>
          )}
          {type === "rating" ? (
            <div className="app-section-band__actions">
              <div className="app-section-band__actions-text">
                <ChefHat size={13} />
                <span>Действия:</span>
              </div>

              {action && (
                <PrimaryArrowButton
                  text={action.text}
                  onClick={
                    action.onClick
                      ? action.onClick
                      : () => action.path && router.push(action.path)
                  }
                  arrow={action.btnArrow ?? ArrowRight}
                  className="app-section-band__refresh-button"
                  busySettleMs={1100}
                  glowEffect
                />
              )}
            </div>
          ) : type === "tournaments" ? (
            <div className="app-section-band__actions">
              <div className="app-section-band__actions-text">
                <ChefHat size={13} />
                <span>Действия:</span>
              </div>
              <div className="app-section-band__actions-buttons">
                <PrimaryIconButton
                  text="Календарный план"
                  onClick={() => {}}
                  className="band-button"
                  icon={CalendarDays}
                  disabled
                  glowEffect
                />
                {canManagePlatform && manager && action ? (
                  <PrimaryArrowButton
                    text={action.text}
                    onClick={() => {
                      if (action.path) router.push(action.path);
                    }}
                    className="band-button"
                    arrow={action.btnArrow ?? ArrowRight}
                    glowEffect
                  />
                ) : null}
              </div>
            </div>
          ) : shouldRenderManagerActions ? (
            <div className="app-section-band__actions">
              <div className="app-section-band__actions-text">
                <ChefHat size={13} />
                <span>Действия:</span>
              </div>
              <div className="app-section-band__actions-buttons">
                {((type !== "announcement" && action) ||
                  (type === "announcement" && !hideAnnouncementAction && announcementAction)) && (
                  <PrimaryArrowButton
                    text={(type === "announcement" ? announcementAction?.text : action?.text) ?? ""}
                    onClick={
                      (type === "announcement"
                        ? announcementAction?.onClick
                        : action?.onClick)
                        ? (type === "announcement"
                            ? announcementAction?.onClick
                            : action?.onClick)
                        : () => {
                            const pathToGo =
                              type === "announcement"
                                ? announcementAction?.path
                                : action?.path;
                            if (pathToGo) router.push(pathToGo);
                          }
                    }
                    className="band-button"
                    arrow={
                      (type === "announcement"
                        ? announcementAction?.btnArrow
                        : action?.btnArrow) ?? ArrowRight
                    }
                    glowEffect
                  />
                )}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

import "@/styles/layout/AppSectionBand.css";
import AppBreadcrumbs, { type BreadcrumbItem } from "./AppBreadcrumbs";
import Input from "../form/InputComponent";
import {
  ChefHat,
  Filter,
  LucideIcon,
  ArrowRight,
  RotateCcw,
  CalendarDays,
  LayoutGrid,
  List,
} from "lucide-react";
import SelectDropdown from "../form/SelectDropdown";
import { useUserAuth } from "@/hooks/useUserAuth";
import { usePathname, useRouter } from "next/navigation";
import PrimaryArrowButton from "../button/PrimaryArrowButton";
import { ratingService } from "@/services/ratingService";
import type { TournamentStatusFilter } from "@/types/tournamentFilters";
import PrimaryIconButton from "../button/PrimaryIconButton";
import DateFieldPicker from "../form/DateFieldPicker";

type ActionConfigItem = {
  text: string;
  path?: string;
  onClick?: () => void;
  btnArrow?: LucideIcon;
};

type AppSectionBandProps = {
  className?: string;
  greenTitle?: string;
  title: string;
  type?: "tournaments" | "clubs" | "rating" | "announcement" | "support" | "subscription";
  icon: LucideIcon;
  filters?: boolean;
  showFilters?: boolean;
  tournamentsCount?: number;
  clubsCount?: number;
  playersCount?: number;
  manager?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  statusValue?: TournamentStatusFilter;
  onStatusChange?: (value: TournamentStatusFilter) => void;
  tournamentDateFrom?: string;
  tournamentDateTo?: string;
  onTournamentDateFromChange?: (value: string) => void;
  onTournamentDateToChange?: (value: string) => void;
  clubsTab?: "list" | "map";
  onClubsTabChange?: (value: "list" | "map") => void;
  onRatingRefresh?: () => Promise<void>;
  viewMode?: "cards" | "list";
  onViewModeChange?: (mode: "cards" | "list") => void;
  announcementFilters?: {
    categories: Array<{ value: string; label: string }>;
    cities: Array<{ value: string; label: string }>;
    priceTypes: Array<{ value: string; label: string }>;
  };
  /** Скрыть поле поиска (например, на странице календарного плана) */
  hideSearch?: boolean;
  /** Только фильтр по датам без статуса (календарный план) */
  tournamentFiltersDatesOnly?: boolean;
  /** Явные подписи крошек (без смены URL) */
  breadcrumbItems?: BreadcrumbItem[];
};

export default function AppSectionBandFresh({
  className,
  greenTitle,
  icon,
  filters,
  showFilters,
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
  tournamentDateFrom = "",
  tournamentDateTo = "",
  onTournamentDateFromChange,
  onTournamentDateToChange,
  clubsTab = "list",
  onClubsTabChange,
  onRatingRefresh,
  viewMode = "cards",
  onViewModeChange,
  announcementFilters,
  hideSearch = false,
  tournamentFiltersDatesOnly = false,
  breadcrumbItems,
}: AppSectionBandProps) {
  const { user } = useUserAuth();
  const router = useRouter();
  const pathname = usePathname();
  const isCalendarPlanPage =
    pathname === "/tournaments/calendar" ||
    pathname.startsWith("/tournaments/calendar/");
  const canManagePlatform = Boolean(user?.subscription?.isActive);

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

  const action = type ? actionConfig[type] : undefined;
  const announcementDetailMatch = pathname.match(/^\/announcement\/([^/]+)$/);
  const isAnnouncementCreatePage =
    type === "announcement" && /^\/announcement\/create\/?$/.test(pathname);
  const isAnnouncementUpdatePage =
    type === "announcement" &&
    /^\/announcement\/[^/]+\/update\/?$/.test(pathname);
  const isAnnouncementDetailPage =
    type === "announcement" && Boolean(announcementDetailMatch);
  // const hideAnnouncementSearch = isAnnouncementCreatePage || isAnnouncementUpdatePage || isAnnouncementDetailPage;
  const hideAnnouncementAction =
    isAnnouncementCreatePage ||
    isAnnouncementUpdatePage ||
    isAnnouncementDetailPage;
  const announcementAction = action;
  const hasAnnouncementAction =
    type === "announcement" &&
    !hideAnnouncementAction &&
    Boolean(announcementAction);
  const hasDefaultAction = type !== "announcement" && Boolean(action);
  const shouldRenderManagerActions =
    user &&
    canManagePlatform &&
    manager &&
    (hasAnnouncementAction || hasDefaultAction);

  return (
    <section
      className={`app-section-band ${className} ${type === "announcement" ? "app-section-band--announcement" : ""}`}
    >
      <div className="app-section-band__bg" />
      <div className="app-section-band__container">
        <AppBreadcrumbs items={breadcrumbItems} />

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
            ) : type === "support" ? (
              <p>
                Мы благодарим всех, кто нам помогает, от всей души желаем вам
                больших профессиональных успехов и олимпийских достижений!
              </p>
            ) : type === "subscription" ? (
              <p>
                Доступ к созданию клубов, турниров и объявлений. Помесячная подписка
                по QR-коду или 14 дней бесплатно для новых организаторов.
              </p>
            ) : null}
            {type === "tournaments" && tournamentsCount !== undefined ? (
              <p>{tournamentsCount} официально зарегистрированных турнира</p>
            ) : type === "announcement" && tournamentsCount !== undefined ? (
              <p>{tournamentsCount} опубликованных объявлений</p>
            ) : clubsCount !== undefined && type !== "support" ? (
              <p>{clubsCount} официально зарегистрированных клуба</p>
            ) : null}
          </div>

          {/* Кнопка «Создать объявление» только для юрлиц (как турниры/клубы) */}
          {type === "announcement" && hasAnnouncementAction && canManagePlatform && (
            <div className="app-section-band__header-action">
              <div className="app-section-band__actions-text">
                <ChefHat size={13} />
                <span>Действия:</span>
              </div>
              <PrimaryArrowButton
                text={announcementAction?.text ?? ""}
                onClick={
                  announcementAction?.onClick
                    ? announcementAction?.onClick
                    : () => {
                        if (announcementAction?.path)
                          router.push(announcementAction.path);
                      }
                }
                className="band-button"
                arrow={announcementAction?.btnArrow ?? ArrowRight}
                glowEffect
              />
            </div>
          )}

          {type !== "announcement" &&
          type !== "support" &&
          type !== "subscription" &&
          !(hideSearch && type === "tournaments") ? (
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
            <div className="app-section-band__tabs app-section-band__tabs--clubs">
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
              <div
                className={`app-section-band__filters-actions tournaments-filters--stretched${tournamentFiltersDatesOnly ? " tournaments-filters--dates-only" : ""}`}
              >
                {!tournamentFiltersDatesOnly ? (
                  <SelectDropdown
                    value={statusValue}
                    options={statusOptions}
                    onChange={(value) =>
                      onStatusChange?.(value as TournamentStatusFilter)
                    }
                    ariaLabel="Все"
                    leadingIcon={<Filter size={14} />}
                  />
                ) : null}
                <div className="tournament-band__filters-date-range">
                  <div className="flex row items-center gap-3 flex-nowrap w-full">
                    с
                    <DateFieldPicker
                      value={tournamentDateFrom}
                      onChange={(value) => onTournamentDateFromChange?.(value)}
                      placeholder="Дата с"
                      ariaLabel="Дата начала турнира"
                    />
                  </div>
                  <div className="flex row items-center gap-3 flex-nowrap w-full">
                    по
                    <DateFieldPicker
                      value={tournamentDateTo}
                      onChange={(value) => onTournamentDateToChange?.(value)}
                      placeholder="Дата по"
                      ariaLabel="Дата окончания турнира"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}
          {filters && type === "announcement" && (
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
                  onClick={() => router.push("/tournaments/calendar")}
                  className="band-button"
                  icon={CalendarDays}
                  disabled={isCalendarPlanPage}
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
          ) : type === "announcement" && showFilters ? (
            <>
              {/* Filters block */}
              <div className="app-section-band__filters">
                <div className="app-section-band__filters-header">
                  <Filter size={13} />
                  <span>Фильтры:</span>
                </div>
                <div className="app-section-band__filters-actions">
                  {/* View mode switcher */}
                  <div
                    className="announcement-page__view-switch"
                    role="tablist"
                    aria-label="Режим отображения объявлений"
                  >
                    <button
                      type="button"
                      role="tab"
                      aria-selected={viewMode === "cards"}
                      className={[
                        "announcement-page__view-btn",
                        viewMode === "cards" ? "is-active" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      onClick={() => onViewModeChange?.("cards")}
                    >
                      <LayoutGrid size={14} />
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={viewMode === "list"}
                      className={[
                        "announcement-page__view-btn",
                        viewMode === "list" ? "is-active" : "",
                      ]
                        .filter(Boolean)
                        .join(" ")}
                      onClick={() => onViewModeChange?.("list")}
                    >
                      <List size={14} />
                    </button>
                  </div>

                  {/* Category filter */}
                  <SelectDropdown
                    value=""
                    options={[
                      { value: "", label: "Категория" },
                      ...(announcementFilters?.categories || []),
                    ]}
                    onChange={() => {}}
                    ariaLabel="Категория"
                    leadingIcon={<Filter size={14} />}
                  />

                  {/* City filter */}
                  <SelectDropdown
                    value=""
                    options={[
                      { value: "", label: "Город" },
                      ...(announcementFilters?.cities || []),
                    ]}
                    onChange={() => {}}
                    ariaLabel="Город"
                    leadingIcon={<Filter size={14} />}
                  />

                  {/* Price type filter */}
                  <SelectDropdown
                    value=""
                    options={[
                      { value: "", label: "Тип цены" },
                      ...(announcementFilters?.priceTypes || []),
                    ]}
                    onChange={() => {}}
                    ariaLabel="Тип цены"
                    leadingIcon={<Filter size={14} />}
                    className="announcement-price-filter"
                  />
                </div>
              </div>
            </>
          ) : type !== "announcement" && shouldRenderManagerActions ? (
            <div className="app-section-band__actions">
              <div className="app-section-band__actions-text">
                <ChefHat size={13} />
                <span>Действия:</span>
              </div>
              <div className="app-section-band__actions-buttons">
                {action && (
                  <PrimaryArrowButton
                    text={action.text}
                    onClick={
                      action.onClick
                        ? action.onClick
                        : () => {
                            if (action.path) router.push(action.path);
                          }
                    }
                    className="band-button"
                    arrow={action.btnArrow ?? ArrowRight}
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

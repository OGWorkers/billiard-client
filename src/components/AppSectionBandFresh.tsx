import "@/styles/AppSectionBand.css";
import AppBreadcrumbs from "./AppBreadcrumbs";
import Input from "./InputComponent";
import {
  ChefHat,
  Filter,
  LucideIcon,
  Trophy,
  ArrowRight,
  RotateCcw,
} from "lucide-react";
import SelectDropdown from "./SelectDropdown";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/store/authStore";
import { useRouter } from "next/navigation";
import PrimaryButton from "./button/PrimaryButton";
import { ratingService } from "@/services/ratingService";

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
  type: "clubs" | "tournaments" | "rating";
  filters?: boolean;
  tournamentsCount?: number;
  clubsCount?: number;
  playersCount?: number;
  manager?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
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
}: AppSectionBandProps) {
  const [status, setStatus] = useState("all");
  const pathname = usePathname();
  const pathSegments = pathname.split("/").filter(Boolean);
  const breadcrumbs = [
    { label: "Главная", href: "/" },
    ...pathSegments.map((segment, index) => {
      const href = "/" + pathSegments.slice(0, index + 1).join("/");

      let label = segment;

      if (segment === "club") label = "Клубы";
      if (segment === "tournaments") label = "Турниры";
      if (segment === "rating") label = "Рейтинг";
      if (segment === "profile") label = "Профиль";

      if (!isNaN(Number(segment))) label = `#${segment}`;

      return { label, href };
    }),
  ];
  const user = useAuth((s) => s.user);
  const router = useRouter();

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
      onClick: async () => await ratingService.getTop(),
      btnArrow: RotateCcw,
    },
  };

  const action = actionConfig[type];

  return (
    <section className={`app-section-band ${className}`}>
      <div className="app-section-band__bg" />
      <div className="app-section-band__container">
        <AppBreadcrumbs
          items={breadcrumbs}
          className="app-section-band__breadcrumbs"
        />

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
            ) : clubsCount !== undefined ? (
              <p>{clubsCount} официально зарегистрированных клуба</p>
            ) : null}
          </div>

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
        </div>
        <div className="app-section-band__actions-container">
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
                  value={status}
                  options={statusOptions}
                  onChange={setStatus}
                  ariaLabel="Все"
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
                <PrimaryButton
                  text={action.text}
                  onClick={
                    action.onClick
                      ? action.onClick
                      : () => action.path && router.push(action.path)
                  }
                  buttonArrow={action.btnArrow ?? ArrowRight}
                  glowEffect
                />
              )}
            </div>
          ) : user && manager ? (
            <div className="app-section-band__actions">
              <div className="app-section-band__actions-text">
                <ChefHat size={13} />
                <span>Действия:</span>
              </div>

              {action && (
                <PrimaryButton
                  text={action.text}
                  onClick={
                    action.onClick
                      ? action.onClick
                      : () => action.path && router.push(action.path)
                  }
                  buttonArrow={action.btnArrow ?? ArrowRight}
                  glowEffect
                />
              )}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

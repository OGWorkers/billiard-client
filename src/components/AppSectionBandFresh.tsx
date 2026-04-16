import "@/styles/AppSectionBand.css";
import AppBreadcrumbs from "./AppBreadcrumbs";
import Input from "./InputComponent";
import { ChefHat, Filter, LucideIcon } from "lucide-react";
import SelectDropdown from "./SelectDropdown";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/store/authStore";
import { useRouter } from "next/navigation";
import PrimaryButton from "./button/PrimaryButton";

type AppSectionBandProps = {
  className?: string;
  greenTitle: string;
  title: string;
  icon: LucideIcon;
  type: "clubs" | "tournaments" | "rating";
  filters?: boolean;
  tournamentsCount?: number;
  clubsCount?: number;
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

  const isManager = Boolean(user && manager);
  const clubsActionButton =
    isManager && type === "clubs" ? (
      <PrimaryButton
        text="Создать клуб"
        onClick={() => router.push("/club/create")}
      />
    ) : null;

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
                  : "Название клуба, города"
              }
            />
          </div>
        </div>
        <div className="app-section-band__actions-container">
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
          {user && manager ? (
            <div className="app-section-band__actions">
              <div className="app-section-band__actions-text">
                <ChefHat size={13} />
                <span>Действия:</span>
              </div>
              {type === "tournaments" ? (
                <PrimaryButton
                  text="Создать турнир"
                  onClick={() => router.push("/tournaments/create")}
                />
              ) : (
                <PrimaryButton
                  text="Создать клуб"
                  onClick={() => router.push("/club/create")}
                />
              )}
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}

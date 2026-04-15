import "@/styles/AppSectionBand.css";
import AppBreadcrumbs from "./AppBreadcrumbs";
import Input from "./InputComponent";
import { Filter, LucideIcon } from "lucide-react";
import SelectDropdown from "./SelectDropdown";
import { useState } from "react";
import { usePathname } from "next/navigation";

type AppSectionBandProps = {
  className?: string;
  greenTitle: string;
  title: string;
  icon: LucideIcon;
  type: "clubs" | "tournaments";
  filters?: boolean;
};

export default function AppSectionBandFresh({
  className,
  greenTitle,
  icon,
  filters,
  type,
  title,
}: AppSectionBandProps) {
  const [status, setStatus] = useState("all");
  const pathname = usePathname();
  const pathSegments = pathname.split("/").filter(Boolean);
  const breadcrumbs = [
    { label: "Главная", href: "/" },
    ...pathSegments.map((segment, index) => {
      const href = "/" + pathSegments.slice(0, index + 1).join("/");

      let label = segment;

      if (segment === "clubs") label = "Клубы";
      if (segment === "tournaments") label = "Турниры";

      if (!isNaN(Number(segment))) label = `#${segment}`;

      return { label, href };
    }),
  ];

  const Icon = icon;
  const totalTournaments = 42; // Заглушка, заменить на реальное значение
  const totalClubs = 17; // Заглушка, заменить на реальное значение

  const statusOptions = [
    { label: "Все", value: "all" },
    { label: "Предстоит", value: "upcoming" },
    { label: "В процессе", value: "ongoing" },
    { label: "Завершенные", value: "finished" },
  ];

  return (
    <section className={`app-section-band ${className}`}>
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
          {type === "tournaments" ? (
            <p>{totalTournaments} зарегистрированные турниры</p>
          ) : (
            <p>{totalClubs} зарегистрированные клубы</p>
          )}
        </div>
        {type === "tournaments" ? (
          <div className="app-section-band__search">
            <Input
              type="text"
              variant="theme-search"
              leadingIcon="search"
              placeholder="Искать по названию турнира"
            />
          </div>
        ) : (
          <div className="app-section-band__search">
            <Input
              type="text"
              variant="theme-search"
              leadingIcon="search"
              placeholder="Искать по названию клуба, городу или адресу"
            />
          </div>
        )}
      </div>

      {filters && type === "tournaments" ? (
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
      ) : null}
    </section>
  );
}

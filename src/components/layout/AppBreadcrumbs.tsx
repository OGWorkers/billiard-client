"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { usePathname } from "next/navigation";
import "@/styles/layout/AppBreadcrumbs.css";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

type AppBreadcrumbsProps = {
  /** Зарезервировано; крошки строятся по текущему pathname */
  items?: BreadcrumbItem[];
  ariaLabel?: string;
  className?: string;
};

function getLabel(segment: string) {
  if (segment === "club") return "Клубы";
  if (segment === "tournaments") return "Турниры";
  if (segment === "calendar") return "Календарный план";
  if (segment === "announcement") return "Объявления";
  if (segment === "rating") return "Рейтинг";
  if (segment === "support") return "Спонсоры";
  if (segment === "terms") return "Условия использования";
  if (segment === "profile") return "Профиль";
  if (segment === "create") return "Создать";
  if (segment === "update") return "Обновить";
  if (segment === "contact") return "Контакты";
  if (segment === "registration") return "Регистрация";


  if (!isNaN(Number(segment))) return `#${segment}`;

  return segment;
}

export default function AppBreadcrumbs({
  ariaLabel = "Хлебные крошки",
  className,
}: AppBreadcrumbsProps) {
  const pathname = usePathname();

  const segments = pathname.split("/").filter(Boolean);

  const items = [
    { label: "Главная", href: "/" },
    ...segments.map((segment, index) => {
      const href = "/" + segments.slice(0, index + 1).join("/");

      return {
        label: getLabel(segment),
        href,
      };
    }),
  ];

  return (
    <nav
      className={["app-breadcrumbs", className].filter(Boolean).join(" ")}
      aria-label={ariaLabel}
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;

        return (
          <span
            className="app-breadcrumbs__item"
            key={`${item.label}-${index}`}
          >
            {item.href && !isLast ? (
              <Link href={item.href} className="app-breadcrumbs__link">
                {item.label}
              </Link>
            ) : (
              <span className="app-breadcrumbs__current">
                {item.label}
              </span>
            )}

            {!isLast && <ChevronRight size={11} />}
          </span>
        );
      })}
    </nav>
  );
}
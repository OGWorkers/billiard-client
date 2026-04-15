import Link from "next/link";
import { ChevronRight } from "lucide-react";
import "@/styles/AppBreadcrumbs.css";

type BreadcrumbItem = {
  label: string;
  href?: string;
};

type AppBreadcrumbsProps = {
  items: BreadcrumbItem[];
  ariaLabel?: string;
  className?: string;
};

export default function AppBreadcrumbs({
  items,
  ariaLabel = "Хлебные крошки",
  className,
}: AppBreadcrumbsProps) {
  return (
    <nav className={["app-breadcrumbs", className].filter(Boolean).join(" ")} aria-label={ariaLabel}>
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        return (
          <span className="app-breadcrumbs__item" key={`${item.label}-${index}`}>
            {item.href && !isLast ? (
              <Link href={item.href} className="app-breadcrumbs__link">
                {item.label}
              </Link>
            ) : (
              <span className="app-breadcrumbs__current">{item.label}</span>
            )}
            {!isLast ? <ChevronRight size={11} aria-hidden /> : null}
          </span>
        );
      })}
    </nav>
  );
}

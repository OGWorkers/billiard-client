"use client";

import Link from "next/link";
import { useMemo } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";

import "@/styles/layout/BackLink.css";

/** Значения query `from` — расширяйте здесь и в `FROM_RESOLVERS`. */
export const NAV_FROM = {
  club: "club",
  rating: "rating",
  tournament: "tournament",
  home: "home",
  profile: "profile",
} as const;

export type NavigationFrom = (typeof NAV_FROM)[keyof typeof NAV_FROM];

const DEFAULT_HREF = "/rating";
const DEFAULT_LABEL = "← К рейтингу";

type Resolver = (id: string | null) => { href: string; label: string };

const FROM_RESOLVERS: Record<string, Resolver> = {
  [NAV_FROM.club]: (id) =>
    id
      ? { href: `/club/${id}`, label: "← К клубу" }
      : { href: DEFAULT_HREF, label: DEFAULT_LABEL },

  [NAV_FROM.rating]: () => ({ href: "/rating", label: "← К рейтингу" }),

  [NAV_FROM.tournament]: (id) =>
    id
      ? { href: `/tournaments/${id}`, label: "← К турниру" }
      : { href: "/tournaments", label: "← К турнирам" },

  [NAV_FROM.home]: () => ({ href: "/", label: "← На главную" }),

  [NAV_FROM.profile]: (id) =>
    id
      ? { href: `/profile/${id}`, label: "← К профилю" }
      : { href: DEFAULT_HREF, label: DEFAULT_LABEL },
};

function parseFromSearchParams(searchParams: URLSearchParams) {
  const legacyClub = searchParams.get("club");
  const from = searchParams.get("from") ?? (legacyClub ? NAV_FROM.club : null);
  const id = searchParams.get("id") ?? legacyClub;
  return { from, id };
}

/** Если в URL нет `from`, куда вести «назад» зависит от текущего маршрута. */
function fallbackWithoutFrom(pathname: string | null) {
  if (pathname && /^\/tournaments\/[^/]+/.test(pathname)) {
    return { href: "/tournaments", label: "← К турнирам" };
  }
  if (pathname && /^\/profile\/[^/]+/.test(pathname)) {
    return { href: DEFAULT_HREF, label: DEFAULT_LABEL };
  }
  return { href: DEFAULT_HREF, label: DEFAULT_LABEL };
}

export function resolveBackNavigation(searchParams: URLSearchParams, pathname?: string | null) {
  const { from, id } = parseFromSearchParams(searchParams);
  if (!from) {
    return fallbackWithoutFrom(pathname ?? null);
  }
  const resolver = FROM_RESOLVERS[from];
  if (!resolver) {
    return fallbackWithoutFrom(pathname ?? null);
  }
  return resolver(id);
}

/**
 * Добавляет `from` и при необходимости `id` к пути (сохраняет существующие query).
 * Используйте при ссылках на турнир / профиль и т.д., чтобы «Назад» знал источник.
 */
export function withNavigationFrom(
  pathnameWithOptionalQuery: string,
  ctx: { from: string; id?: string | number },
): string {
  const [path, query = ""] = pathnameWithOptionalQuery.split("?");
  const params = new URLSearchParams(query);
  params.set("from", ctx.from);
  if (ctx.id != null) {
    params.set("id", String(ctx.id));
  }
  const q = params.toString();
  return q ? `${path}?${q}` : path;
}

type Props = {
  /** Явный href — если нужен фиксированный «назад» (например, к списку клубов). */
  href?: string;
  children?: ReactNode;
  className?: string;
};

export default function BackLink({ href: hrefProp, children, className }: Props) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const { href, label } = useMemo(() => {
    if (hrefProp != null) {
      return { href: hrefProp, label: null as string | null };
    }
    return resolveBackNavigation(searchParams, pathname);
  }, [hrefProp, pathname, searchParams]);

  const text = hrefProp != null ? children : label;
  const cn = ["back-link", className].filter(Boolean).join(" ");

  return (
    <Link href={href} className={cn}>
      {text}
    </Link>
  );
}

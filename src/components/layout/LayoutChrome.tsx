"use client";

import type { ReactNode } from "react";
import { Suspense, useEffect } from "react";
import { usePathname } from "next/navigation";

import HeaderComponent from "@/components/layout/HeaderComponent";
import FooterComponent from "@/components/layout/FooterComponent";

type LayoutChromeProps = {
  children: ReactNode;
};

const HIDE_CHROME_PATHS = new Set(["/login", "/register", "/terms"]);

function resolvePageTitle(pathname: string | null): string {
  if (!pathname || pathname === "/") return "Главная";
  if (pathname === "/rating") return "Рейтинг";
  if (pathname === "/club") return "Клубы";
  if (pathname === "/club/create") return "Создание клуба";
  if (/^\/club\/[^/]+\/update$/.test(pathname)) return "Редактирование клуба";
  if (/^\/club\/[^/]+$/.test(pathname)) return "Клуб";
  if (pathname === "/tournaments") return "Турниры";
  if (pathname === "/tournaments/create") return "Создание турнира";
  if (/^\/tournaments\/[^/]+\/update$/.test(pathname)) return "Редактирование турнира";
  if (/^\/tournaments\/[^/]+$/.test(pathname)) return "Турнир";
  if (pathname === "/announcement") return "Объявления";
  if (pathname === "/announcement/create") return "Создание объявления";
  if (/^\/announcement\/[^/]+\/update$/.test(pathname)) return "Редактирование объявления";
  if (/^\/announcement\/[^/]+$/.test(pathname)) return "Объявление";
  if (pathname === "/profile") return "Профиль";
  if (pathname === "/profile/update") return "Редактирование профиля";
  if (/^\/profile\/[^/]+$/.test(pathname)) return "Профиль игрока";
  if (pathname === "/support") return "Поддержка";
  if (pathname === "/login") return "Вход";
  if (pathname === "/register") return "Регистрация";
  if (pathname === "/contact") return "Контакты";
  if (pathname === "/terms") return "Условия использования";
  return "BilliardFlow";
}

export default function LayoutChrome({ children }: LayoutChromeProps) {
  const pathname = usePathname();
  const shouldHideChrome = pathname != null && HIDE_CHROME_PATHS.has(pathname);

  useEffect(() => {
    const pageTitle = resolvePageTitle(pathname);
    document.title = pageTitle === "BilliardFlow" ? "BilliardFlow" : `${pageTitle} | BilliardFlow`;
  }, [pathname]);

  if (shouldHideChrome) {
    return <>{children}</>;
  }

  return (
    <>
      <Suspense fallback={null}>
        <HeaderComponent />
      </Suspense>
      {children}
      <FooterComponent />
    </>
  );
}

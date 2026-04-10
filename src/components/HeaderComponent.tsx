"use client";

import "@/styles/Header.css";
import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "Главная" },
  { href: "/rating", label: "Рейтинг" },
  { href: "/club", label: "Клубы" },
  { href: "/tournaments", label: "Турниры" },
  { href: "/coaches", label: "Тренера" },
  { href: "/masters", label: "Мастера" },
  { href: "/profile", label: "Кабинет" },
];

function navLinkClass(pathname: string, href: string) {
  const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
  return `header__nav-link${active ? " header__nav-link--active" : ""}`;
}

export default function Header2() {
  const pathname = usePathname();

  return (
    <header className="header">
      <div className="header__inner">
        <Link href="/" className="header__brand">
          <span className="header__brand-mark" aria-hidden />
          <span className="header__brand-text">
            <span className="header__brand-name">Billiard Hub</span>
            <span className="header__brand-tag">турниры и рейтинг</span>
          </span>
        </Link>

        <nav className="header__nav" aria-label="Основное меню">
          <div className="header__nav-scroll">
            <ul className="header__nav-list">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={navLinkClass(pathname, item.href)}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>

        <div className="header__actions">
          <Link href="/login" className="header__btn header__btn--ghost">
            Войти
          </Link>
          <Link href="/register" className="header__btn header__btn--accent">
            Регистрация
          </Link>
        </div>
      </div>
    </header>
  );
}

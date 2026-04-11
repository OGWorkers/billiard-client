"use client";

import "@/styles/Header.css";
import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import PrimaryButton from "./PrimaryButton";
import { useRouter } from "next/navigation";

const navItems = [
  { href: "/", label: "Главная" },
  { href: "/rating", label: "Рейтинг" },
  { href: "/club", label: "Клубы" },
  { href: "/tournaments", label: "Турниры" },
  // { href: "/coaches", label: "Тренера" },
  // { href: "/masters", label: "Мастера" },
  { href: "/profile", label: "Кабинет" },
];

function navLinkClass(pathname: string, href: string) {
  const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
  return `header__nav-link${active ? " header__nav-link--active" : ""}`;
}

export default function Header2() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) {
      return;
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setMenuOpen(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  const router = useRouter();

  return (
    <header className={`header${menuOpen ? " header--menu-open" : ""}`}>
      <button
        type="button"
        className="header__backdrop"
        aria-label="Закрыть меню"
        tabIndex={menuOpen ? 0 : -1}
        onClick={() => setMenuOpen(false)}
      />
      <div className="header__shell max-w w-full">
        <Link href="/" className="header__brand">
          <span className="header__brand-mark" aria-hidden />
          <span className="header__brand-text">
            <span className="header__brand-name">Billiard Hub</span>
            <span className="header__brand-tag">турниры и рейтинг</span>
          </span>
        </Link>
        
        <div
          className="header__mid"
          id="header-main-nav"
          onClick={(e) => {
            const a = (e.target as HTMLElement).closest("a[href]");
            if (a) {
              setMenuOpen(false);
            }
          }}
        >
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
            {user ? (
              <PrimaryButton text="Выйти" onClick={logout} className="header__btn--wide" />
            ) : (
              <>
                <PrimaryButton text="Войти" onClick={() => router.push("/login")} className="header__btn--ghost" />
                <PrimaryButton text="Регистрация" onClick={() => router.push("/register")} className="header__btn--accent" />
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          className="header__menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="header-main-nav"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span className="header__menu-toggle-bars" aria-hidden />
          <span className="header__visually-hidden">{menuOpen ? "Закрыть меню" : "Открыть меню"}</span>
        </button>
      </div>
    </header>
  );
}

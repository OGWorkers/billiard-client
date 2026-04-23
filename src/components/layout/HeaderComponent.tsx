"use client";

import "@/styles/layout/Header.css";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import PrimaryButton from "../button/PrimaryButton";
import { useRouter } from "next/navigation";
import { useAuth } from "@/store/authStore";

const navItems = [
  { href: "/", label: "Главная" },
  { href: "/rating", label: "Рейтинг" },
  { href: "/club", label: "Клубы" },
  { href: "/tournaments", label: "Турниры" },
  { href: "/announcement", label: "Объявления" },
  // { href: "/coaches", label: "Тренера" },
  // { href: "/masters", label: "Мастера" },
  // { href: "/profile", label: "Кабинет" },
];

function navLinkClass(pathname: string, href: string) {
  const active = href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
  return `header__nav-link${active ? " header__nav-link--active" : ""}`;
}

function IconProfile() {
  return (
    <svg className="header__action-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function IconLogout() {
  return (
    <svg className="header__action-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
      <polyline points="16 17 21 12 16 7" />
      <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}

export default function Header2() {
  const pathname = usePathname();

  const user = useAuth((s) => s.user);
  const initialized = useAuth((s) => s.initialized);
  const logout = useAuth((s) => s.logout);
  
  const [menuOpen, setMenuOpen] = useState(false);
  const [isHiddenOnScroll, setIsHiddenOnScroll] = useState(false);
  const lastScrollYRef = useRef(0);
  const router = useRouter();
  const ticking = useRef(false);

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

  useEffect(() => {
    if (menuOpen) {
      setIsHiddenOnScroll(false);
      return;
    }
  
    lastScrollYRef.current = window.scrollY;
  
    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
  
      requestAnimationFrame(() => {
        const currentScrollY = window.scrollY;
        const delta = currentScrollY - lastScrollYRef.current;
  
        if (currentScrollY <= 8) {
          setIsHiddenOnScroll(false);
        } else if (delta > 4) {
          setIsHiddenOnScroll(true);
        } else if (delta < -4) {
          setIsHiddenOnScroll(false);
        }
  
        lastScrollYRef.current = currentScrollY;
        ticking.current = false;
      });
    };
  
    window.addEventListener("scroll", onScroll, { passive: true });
  
    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, [menuOpen]);

  return (
    <header
      className={`header${menuOpen ? " header--menu-open" : ""}${
        isHiddenOnScroll ? " header--hidden-on-scroll" : ""
      } hf-paddings`}
    >
      <button
        type="button"
        className="header__backdrop"
        aria-label="Закрыть меню"
        tabIndex={menuOpen ? 0 : -1}
        onClick={() => setMenuOpen(false)}
      />
      <div className="header__shell max-w w-full">
        <Link href="/" className="header__brand">
          <span className="header__brand-mark" aria-hidden>
            <Image src="/logo.png" alt="" width={40} height={40} className="header__brand-logo" />
          </span>
          <span className="header__brand-text">
            <span className="header__brand-name">Billiard </span>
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
            {!initialized ? null : user ? (
              <div className="header__user-row">
                <Link
                  href="/profile"
                  className={`header__profile-link${pathname === "/profile" ? " header__profile-link--active" : ""}`}
                >
                  <IconProfile />
                  Профиль
                </Link>
                <button
                  type="button"
                  className="header__logout-btn"
                  onClick={() => {
                    setMenuOpen(false);
                    logout();
                  }}
                  aria-label="Выйти"
                >
                  <IconLogout />
                </button>
              </div>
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

"use client";

import "@/styles/layout/Header.css";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import PrimaryButton from "../button/PrimaryButton";
import { useRouter } from "next/navigation";
import { useUserAuth } from "@/hooks/useUserAuth";
import { Settings } from "lucide-react";

const navItems = [
  { href: "/", label: "Главная" },
  { href: "/tournaments", label: "Турниры" },
  { href: "/announcement", label: "Объявления" },
  { href: "/rating", label: "Рейтинг" },
  { href: "/club", label: "Клубы" },
  { href: "/contact", label: "Контакты" },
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

function IconChevronDown() {
  return (
    <svg className="header__action-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}

function IconSettings() {
  return (
    <Settings className="header__action-icon" size={18} aria-hidden />
  );
}

function IconStar() {
  return (
    <svg className="header__action-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
    </svg>
  );
}

function IconMegaphone() {
  return (
    <svg className="header__action-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="m3 11 18-5v12L3 14v-3Z" />
      <path d="M11 14v6" />
      <path d="M7 15v6" />
    </svg>
  );
}

export default function Header2() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const profileTab = searchParams.get("tab");

  const { user, initialized, logout } = useUserAuth();
  const hasOrganizerAccess = Boolean(user?.subscription?.isActive);
  
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [isHiddenOnScroll, setIsHiddenOnScroll] = useState(false);
  const lastScrollYRef = useRef(0);
  const router = useRouter();
  const ticking = useRef(false);
  const profileMenuRef = useRef<HTMLDivElement>(null);


  const toggleMenu = () => {
    setMenuOpen((prev) => {
      const next = !prev;
      if (next) {
        setIsHiddenOnScroll(false);
        setProfileMenuOpen(false);
      }
      return next;
    });
  };

  useEffect(() => {
    if (!menuOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [menuOpen]);

  useEffect(() => {
    if (!profileMenuOpen) return;

    const onClickOutside = (event: MouseEvent) => {
      if (!profileMenuRef.current?.contains(event.target as Node)) {
        setProfileMenuOpen(false);
      }
    };

    const onKeydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setProfileMenuOpen(false);
    };

    window.addEventListener("mousedown", onClickOutside);
    window.addEventListener("keydown", onKeydown);
    return () => {
      window.removeEventListener("mousedown", onClickOutside);
      window.removeEventListener("keydown", onKeydown);
    };
  }, [profileMenuOpen]);

  useEffect(() => {
    if (!profileMenuOpen) return;
    if (typeof window !== "undefined" && window.innerWidth <= 900) return;

    const onScrollClose = () => setProfileMenuOpen(false);

    window.addEventListener("scroll", onScrollClose, { passive: true });
    return () => window.removeEventListener("scroll", onScrollClose);
  }, [profileMenuOpen]);

  useEffect(() => {
    if (menuOpen) return;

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

    return () => window.removeEventListener("scroll", onScroll);
  }, [menuOpen]);

  const isEffectivelyHidden = isHiddenOnScroll && !menuOpen;

  return (
    <header
      className={`header${menuOpen ? " header--menu-open" : ""}${
        isEffectivelyHidden ? " header--hidden-on-scroll" : ""
      } hf-paddings`}
    >
      <button
        type="button"
        className="header__backdrop"
        aria-label="Закрыть меню"
        tabIndex={menuOpen ? 0 : -1}
        onClick={() => {
          setMenuOpen(false);
          setProfileMenuOpen(false);
        }}
      />
      <div className="header__shell max-w w-full">
        <Link href="/" className="header__brand">
          <span className="header__brand-mark" aria-hidden>
            <Image src="/logo.png" alt="" width={40} height={40} className="header__brand-logo" />
          </span>
          <span className="header__brand-text">
            <span className="header__brand-name">BilliardFlow </span>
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
              setProfileMenuOpen(false);
            }
          }}
        >
          <nav className="header__nav" aria-label="Основное меню">
            <div className="header__nav-scroll">
              <ul className="header__nav-list">
                {navItems.map((item) => (
                  <li key={item.href}>
                    <Link 
                      href={item.href} 
                      className={navLinkClass(pathname, item.href)} 
                      onClick={() => {
                        setMenuOpen(false); 
                        setProfileMenuOpen(false);
                      }}
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </nav>

          <div className="header__actions">
            {!initialized ? null : user ? (
              <div
                className="header__user-row header__user-row--menu"
                ref={profileMenuRef}
              >
                <button
                  type="button"
                  className={`header__profile-link header__profile-toggle${pathname.startsWith("/profile") ? " header__profile-link--active" : ""}`}
                  aria-haspopup="menu"
                  aria-expanded={profileMenuOpen}
                  onClick={() => setProfileMenuOpen((prev) => !prev)}
                >
                  <IconProfile />
                  Профиль
                  <span className={`header__profile-chevron${profileMenuOpen ? " is-open" : ""}`} aria-hidden>
                    <IconChevronDown />
                  </span>
                </button>
                <div className={`header__profile-menu${profileMenuOpen ? " is-open" : ""}`} role="menu" aria-label="Меню профиля">
                  <Link
                    href="/profile"
                    prefetch={false}
                    className={`header__profile-menu-item${pathname === "/profile" && !profileTab ? " header__profile-menu-item--active" : ""}`}
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setMenuOpen(false);
                    }}
                  >
                    <IconProfile />
                    Профиль
                  </Link>
                  <Link
                    href="/profile/update"
                    prefetch={false}
                    className={`header__profile-menu-item${pathname === "/profile/update" ? " header__profile-menu-item--active" : ""}`}
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setMenuOpen(false);
                    }}
                  >
                    <IconSettings />
                    Настройки
                  </Link>
                  <Link
                    href="/profile?tab=favorites"
                    prefetch={false}
                    className={`header__profile-menu-item${pathname === "/profile" && profileTab === "favorites" ? " header__profile-menu-item--active" : ""}`}
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setMenuOpen(false);
                    }}
                  >
                    <IconStar />
                    Избранное
                  </Link>
                  {hasOrganizerAccess ? (
                    <Link
                      href="/profile?tab=announcements"
                      prefetch={false}
                      className={`header__profile-menu-item${pathname === "/profile" && profileTab === "announcements" ? " header__profile-menu-item--active" : ""}`}
                      role="menuitem"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        setMenuOpen(false);
                      }}
                    >
                      <IconMegaphone />
                      Объявления
                    </Link>
                  ) : null}
                  <button
                    type="button"
                    className="header__profile-menu-item header__profile-menu-item--danger"
                    role="menuitem"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      setMenuOpen(false);
                      logout();
                    }}
                  >
                    <IconLogout />
                    Выход
                  </button>
                </div>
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
          onClick={toggleMenu}
        >
          <span className="header__menu-toggle-bars" aria-hidden />
          <span className="header__visually-hidden">{menuOpen ? "Закрыть меню" : "Открыть меню"}</span>
        </button>
      </div>
    </header>
  );
}
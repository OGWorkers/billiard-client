"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import "./header.css";

export function Header() {
  const pathname = usePathname();
  const isTournamentsActive = pathname.startsWith("/tournaments");

  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link href="/" className="site-header__brand">
          Billiard Hub
        </Link>
        <nav className="site-header__nav">
          <Link
            href="/tournaments"
            className={`site-header__nav-link ${
              isTournamentsActive ? "site-header__nav-link_active" : ""
            }`}
          >
            Турниры
          </Link>
        </nav>
      </div>
    </header>
  );
}

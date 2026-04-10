"use client"

import PrimaryButton from "@/components/PrimaryButton";
import "@/styles/Header.css";
import Link from "next/link";
import { useRouter } from "next/navigation";

const navItems = [
  { href: "/", label: "Главная" },
  { href: "/rating", label: "Рейтинг" },
  { href: "/clubs", label: "Клубы" },
  { href: "/tournaments", label: "Турниры" },
  { href: "/coaches", label: "Тренера" },
  { href: "/masters", label: "Мастера" },
  { href: "/profile", label: "Личный кабинет" },
];

export default function Header2() {
  const router = useRouter();

  return (
    <header className="header">
      <div className="header__logo">ЛОГОТИП</div>
      <nav className="header__nav">
        <ul className="header__nav-list">
          {navItems.map((item) => (
            <li key={item.href} className="header__nav-item">
              <Link href={item.href}>{item.label}</Link>
            </li>
          ))}
        </ul>
      </nav>
      <PrimaryButton text="Регистрация" onClick={() => router.push('/register')} />
      <PrimaryButton text="Войти" onClick={() => router.push('/login')} />
    </header>
  );
}

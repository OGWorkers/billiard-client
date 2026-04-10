import PrimaryButton from "@/app/components/PrimaryButton";
import "@/app/styles/Header.css";
import Link from "next/link";

const navItems = [
  { href: "/", label: "Главная" },
  { href: "/rating", label: "Рейтинг" },
  { href: "/clubs", label: "Клубы" },
  { href: "/tournaments", label: "Турниры" },
  { href: "/coaches", label: "Тренера" },
  { href: "/masters", label: "Мастера" },
  { href: "/profile", label: "Личный кабинет" },
];

export default function Header() {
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
      <PrimaryButton text="Войти" width="150px" />
    </header>
  );
}

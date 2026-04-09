import Link from "next/link";

const navItems = [
  { href: "/", label: "Главная" },
  { href: "/clubs", label: "Клубы" },
  { href: "/rating", label: "Рейтинг" },
  { href: "/about", label: "О нас" },
];

export default function Header() {
  return (
    <header className="header">
      <div className="header__inner">
        <Link href="/" className="header__logo">
          Billiard Elite
        </Link>
        <nav className="header__nav" aria-label="Основная навигация">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href} className="header__link">
              {item.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

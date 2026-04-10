import PrimaryButton from "@/app/components/primaryBtn";
import "@/app/styles/Header.css";
import Link from "next/link";

export default function Header() {
  return (
    <header className="header">
      <div className="header__logo">ЛОГОТИП</div>
      <nav className="header__nav">
        <ul className="header__nav-list">
          <li className="header__nav-item">
            <Link href="/">Главная</Link>
            <Link href="/tournaments">Турниры</Link>
          </li>
        </ul>
      </nav>
      <PrimaryButton text="Войти" width="150px" />
    </header>
  );
}

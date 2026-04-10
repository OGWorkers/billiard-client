import PrimaryButton from "@/app/components/primaryBtn";
import "@/app/styles/Header.css";

export default function Header() {
  return (
    <header className="header">
      <div className="header__logo">ЛОГОТИП</div>
      <PrimaryButton text="Войти" width="150px" />
    </header>
  );
}

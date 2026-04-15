import Link from "next/link";
import "@/styles/Footer.css";

const footerColumns = [
  {
    title: "Платформа",
    items: ["Турниры", "Рейтинг", "Клубы"],
  },
  {
    title: "Маркет",
    items: ["Объявления", "Продажа киев", "Аксессуары"],
  },
  {
    title: "Аккаунт",
    items: ["Профиль", "Мои турниры", "Настройки"],
  },
];

export default function FooterComponent() {
  return (
    <footer className="footer hf-paddings">
      <div className="footer__container max-w w-full">
        <div className="footer__grid">
          <section className="footer__brand">
            <div className="footer__logo-wrap">
              <span className="footer__logo-text">
                Billiard<span className="footer__logo-accent">Fed</span>
              </span>
            </div>
            <p className="footer__desc">
              Официальная платформа федерации бильярда: рейтинги, турниры, клубы и маркет.
            </p>
          </section>

          {footerColumns.map((column) => (
            <nav key={column.title} className="footer__col" aria-label={column.title}>
              <h4 className="footer__title">{column.title}</h4>
              <ul className="footer__list">
                {column.items.map((item) => (
                  <li key={`${column.title}-${item}`}>
                    <Link href="#" className="footer__link">
                      {item}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="footer__bottom">
          <p>© 2026 Billiard. Все права защищены.</p>
        </div>
      </div>
    </footer>
  );
}
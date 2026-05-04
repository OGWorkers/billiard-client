import Link from "next/link";
import "@/styles/layout/Footer.css";

const footerColumns = [
  {
    title: "Платформа",
    items: [
      { label: "Турниры", href: "/tournaments" },
      { label: "Объявления", href: "/announcement" },
      { label: "Рейтинг", href: "/rating" },
      { label: "Клубы", href: "/club" },
      { label: "Контакты", href: "/contact" },
    ],
  },
  {
    title: "Объявления",
    items: [
      { label: "Объявления", href: "/announcement" },
      { label: "Продажа киев", href: "/announcement" },
      { label: "Аксессуары", href: "/announcement" },
    ],
  },
  {
    title: "Аккаунт",
    items: [
      { label: "Профиль", href: "/profile" },
      { label: "Избранное", href: "/profile?tab=favorites" },
      { label: "Настройки", href: "/profile/update" },
    ],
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
                BilliardFlow
              </span>
            </div>
            <p className="footer__desc">
            Платформа для бильярдного сообщества: рейтинги, турниры, клубы и маркетплейс.
            </p>
          </section>

          {footerColumns.map((column) => (
            <nav key={column.title} className="footer__col" aria-label={column.title}>
              <h4 className="footer__title">{column.title}</h4>
              <ul className="footer__list">
                {column.items.map((item) => (
                  <li key={`${column.title}-${item.label}`}>
                    <Link
                      href={item.href}
                      prefetch={!item.href.startsWith("/profile")}
                      className="footer__link"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ))}
        </div>

        <div className="footer__bottom">
          <p>© 2026 BilliardFlow. Все права защищены.</p>
        </div>
      </div>
    </footer>
  );
}
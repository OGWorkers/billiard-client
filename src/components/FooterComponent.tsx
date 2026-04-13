import "@/styles/Footer.css";

export default function Footer() {
  return (
    <footer className="footer hf-paddings">
      <div className="footer__container max-w w-full">
        
        {/* ЛОГО + описание */}
        <div className="footer__brand">
          <div className="footer__logo">BILLIARD</div>
          <p className="footer__desc">
            Платформа для игроков: турниры, рейтинги, клубы и маркет.
          </p>
        </div>

        {/* Навигация */}
        <div className="footer__columns">
          <div className="footer__col">
            <p className="footer__title">Платформа</p>
            <a>Турниры</a>
            <a>Рейтинг</a>
            <a>Клубы</a>
          </div>

          <div className="footer__col">
            <p className="footer__title">Маркет</p>
            <a>Объявления</a>
            <a>Продажа киев</a>
            <a>Аксессуары</a>
          </div>

          <div className="footer__col">
            <p className="footer__title">Аккаунт</p>
            <a>Профиль</a>
            <a>Мои турниры</a>
            <a>Настройки</a>
          </div>
        </div>
      </div>

      {/* Низ */}
      <div className="footer__bottom max-w w-full">
        <p>© 2026 Billiard</p>
        <div className="footer__socials">
          <span>Telegram</span>
          <span>Instagram</span>
          <span>VK</span>
        </div>
      </div>
    </footer>
  );
}
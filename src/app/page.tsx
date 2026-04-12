"use client";

import "./home.css";
import Link from "next/link";
import { useRouter } from "next/navigation";
import InfoCard from "@/components/card/InfoCard";
import PrimaryButton from "@/components/button/PrimaryButton";

export default function MainPage() {
  const router = useRouter();

  return (
    <main className="home">
      <div className="home__wrap max-w w-full">
        <section className="home__hero" aria-labelledby="home-hero-title">
          <div className="home__hero-grid">
            <div className="home__hero-inner">
              <p className="home__eyebrow">Billiard Hub · 2025</p>
              <h1 id="home-hero-title" className="home__title">
                Играйте на своём уровне.
                <span className="home__title-accent">Турниры, рейтинг и клубы — без хаоса в чатах</span>
              </h1>
              <p className="home__lead">
                Одна экосистема для соперников и площадок: быстрый старт, понятные карточки событий и актуальная
                таблица — чтобы вы тратили время на партию, а не на поиск информации.
              </p>
              <div className="home__cta">
                <PrimaryButton text="Смотреть рейтинг" onClick={() => router.push("/rating")} />
                <PrimaryButton text="Афиша турниров" onClick={() => router.push("/tournaments")} />
                <Link className="home__ghost-btn" href="/club">
                  Клубы рядом
                </Link>
                <p className="home__cta-note">
                  <strong>Бесплатный вход</strong> — регистрация за минуту, кабинет для участия и истории игр.
                </p>
              </div>
            </div>
            <div className="home__hero-visual" aria-hidden>
              <div className="home__orb home__orb--a" />
              <div className="home__orb home__orb--b" />
              <div className="home__orb home__orb--c" />
            </div>
          </div>
        </section>

        <ul className="home__metrics">
          <li className="home__metric">
            <span className="home__metric-value">3 в 1</span>
            <p className="home__metric-label">Турниры, рейтинг и клубы — один привычный интерфейс</p>
          </li>
          <li className="home__metric">
            <span className="home__metric-value">24/7</span>
            <p className="home__metric-label">Доступ к рейтингу и карточкам клубов когда удобно</p>
          </li>
          <li className="home__metric">
            <span className="home__metric-value">0 лишнего</span>
            <p className="home__metric-label">Меньше переписок — больше матчей и практики</p>
          </li>
        </ul>

        <header className="home__section-head">
          <p className="home__section-kicker">Возможности</p>
          <h2 className="home__section-title">Всё, что нужно до первого удара</h2>
        </header>

        <section className="home__features" aria-label="Возможности платформы">
          <div className="home__feature">
            <InfoCard
              title={
                <span className="home__feature-top">
                  <span className="home__feature-icon" aria-hidden>
                    ◎
                  </span>
                  <span>
                    Рейтинг
                    <span className="app-info-card__subtitle"> живая таблица</span>
                  </span>
                </span>
              }
            >
              <p className="home__card-desc">
                Топ игроков и динамика — прозрачно для вас и соперника: меньше споров, больше фокуса на игре.
              </p>
              <PrimaryButton text="Открыть рейтинг" width="100%" onClick={() => router.push("/rating")} />
            </InfoCard>
          </div>
          <div className="home__feature">
            <InfoCard
              title={
                <span className="home__feature-top">
                  <span className="home__feature-icon" aria-hidden>
                    ⌖
                  </span>
                  <span>
                    Клубы
                    <span className="app-info-card__subtitle"> столы и контакты</span>
                  </span>
                </span>
              }
            >
              <p className="home__card-desc">
                Фильтруйте по городу и столам, смотрите описание площадки — выбирайте место без десяти звонков.
              </p>
              <PrimaryButton text="Найти клуб" width="100%" onClick={() => router.push("/club")} />
            </InfoCard>
          </div>
          <div className="home__feature">
            <InfoCard
              title={
                <span className="home__feature-top">
                  <span className="home__feature-icon" aria-hidden>
                    ⚡
                  </span>
                  <span>
                    Турниры
                    <span className="app-info-card__subtitle"> создать или вступить</span>
                  </span>
                </span>
              }
            >
              <p className="home__card-desc">
                Создавайте событие или присоединяйтесь к афише: даты, локация и детали в одной карточке турнира.
              </p>
              <PrimaryButton text="К турнирам" width="100%" onClick={() => router.push("/tournaments")} />
            </InfoCard>
          </div>
        </section>

        <section className="home__strip" aria-label="Регистрация и вход">
          <p className="home__strip-text">
            <strong>Следующий шаг — профиль</strong>
            Сохраняйте участие и историю игр: войдите или зарегистрируйтесь за пару шагов.
          </p>
          <div className="home__strip-actions">
            <PrimaryButton text="Личный кабинет" onClick={() => router.push("/profile")} />
            <Link className="home__ghost-btn" href="/login">
              Войти
            </Link>
            <Link className="home__ghost-btn" href="/register">
              Регистрация
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}

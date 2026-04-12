"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import Input from "@/components/InputComponent";
import Pagination from "@/components/Pagination";
import "./clubs.css";
import { Club, CreateClubRequest } from "@/types/club";
import { clubService } from "@/services/clubService";
import CreateClubModal from "@/components/CreateClubModal";
import PrimaryButton from "@/components/PrimaryButton";
import { useAuth } from "@/store/authStore";

export const CLUB_LIST_PATH = "/club";

function IconMapPin() {
  return (
    <svg className="clubs-hero__icon" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 21s7-4.35 7-10a7 7 0 1 0-14 0c0 5.65 7 10 7 10Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="11" r="2.25" stroke="currentColor" strokeWidth="1.75" />
    </svg>
  );
}

function IconTable() {
  return (
    <svg className="clubs-hero__icon" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.75" />
      <path d="M3 10h18M8 19V10M16 19V10" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

function IconPhoneWave() {
  return (
    <svg className="clubs-hero__icon" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6.5 4.5h3l2 4.5-2 1.5a11 11 0 0 0 5 5l1.5-2 4.5 2v3c0 .8-.6 1.5-1.4 1.6-8.6.9-15.7-6.2-14.8-14.8.1-.8.8-1.4 1.6-1.4Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function IconTrend() {
  return (
    <svg className="clubs-hero__icon" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 19V5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M4 19h16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <path
        d="M7 14l4-4 3 3 5-6"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17 7h4v4"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ClubCard({ club }: { club: Club }) {
  return (
    <article className="club-card">
      <Link href={`${CLUB_LIST_PATH}/${club.id}`} className="club-card__link">
        <Image
          className="club-card__image"
          src={`https://picsum.photos/seed/avatar-${club.id + 1}/640/640`}
          alt={club.name}
          width={640}
          height={420}
          sizes="(max-width: 720px) 100vw, 320px"
        />
        <div className="club-card__content">
          <h2 className="club-card__title">{club.name}</h2>
          <p className="club-card__text">{club.city}</p>
          <p className="club-card__text">{club.address}</p>
        </div>
      </Link>
      <div className="club-card__phone-row">
        <a className="club-card__phone" href={`tel:${club.contactPhone?.replace(/\s+/g, "")}`}>
          {club.contactPhone}
        </a>
      </div>
    </article>
  );
}

function ClubsToolbar({
  nameQuery,
  onNameQueryChange,
  cityQuery,
  onCityQueryChange,
  page,
  totalPages,
  onPageChange,
  paginationAriaLabel,
}: {
  nameQuery: string;
  onNameQueryChange: (value: string) => void;
  cityQuery: string;
  onCityQueryChange: (value: string) => void;
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  paginationAriaLabel: string;
}) {
  return (
    <div className="rating-toolbar rating-toolbar--top">
      <div className="rating-toolbar__left rating-toolbar__left--clubs">
        <Input
          value={nameQuery}
          onChange={onNameQueryChange}
          label="Поиск по названию клуба"
          placeholder="Название клуба..."
        />
        <Input
          value={cityQuery}
          onChange={onCityQueryChange}
          label="Поиск по городу"
          placeholder="Город..."
        />
      </div>

      <div className="rating-toolbar__pages-col">
        <span className="rating-toolbar__pages-spacer" aria-hidden="true" />
        <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} ariaLabel={paginationAriaLabel} />
      </div>
    </div>
  );
}


export default function ClubsListPage() {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [isCreateClubModalOpen, setIsCreateClubModalOpen] = useState(false);
  const [nameQuery, setNameQuery] = useState("");
  const [cityQuery, setCityQuery] = useState("");
  const [page, setPage] = useState(1);

  async function handleCreateClub(payload: CreateClubRequest) {
    const created = await clubService.create({
      name: payload.name,
      description: payload.description,
      photoUrl: payload.photoUrl,

      country: payload.country,
      city: payload.city,
      address: payload.address,
      latitude: payload.latitude,
      longitude: payload.longitude,

      tablesCount: payload.tablesCount,
      
      contactPhone: payload.contactPhone,
    });

    setClubs((prev) => [...prev, created]);
  }

  useEffect(() => {
    async function loadData() {
      const clubsData = await clubService.getAll();
      setClubs(clubsData);
    }

    void loadData();
  }, []);

  const filteredClubs = useMemo(() => {
    const nameNorm = nameQuery.trim().toLowerCase();
    const cityNorm = cityQuery.trim().toLowerCase();
    return clubs.filter((club) => {
      const byName = nameNorm ? club.name.toLowerCase().includes(nameNorm) : true;
      const byCity = cityNorm ? club.city.toLowerCase().includes(cityNorm) : true;
      return byName && byCity;
    });
  }, [clubs, nameQuery, cityQuery]);

  const pageSize = 40;
  const totalPages = Math.max(1, Math.ceil(filteredClubs.length / pageSize));
  const effectivePage = Math.min(page, totalPages);

  function handleNameQueryChange(value: string) {
    setNameQuery(value);
    setPage(1);
  }

  function handleCityQueryChange(value: string) {
    setCityQuery(value);
    setPage(1);
  }

  const paginatedClubs = useMemo(() => {
    const start = (effectivePage - 1) * pageSize;
    return filteredClubs.slice(start, start + pageSize);
  }, [filteredClubs, effectivePage]);

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <section className="clubs-hero" aria-labelledby="clubs-hero-title">
          <div className="clubs-hero__noise" aria-hidden />
          <div className="clubs-hero__glow clubs-hero__glow--a" aria-hidden />
          <div className="clubs-hero__glow clubs-hero__glow--b" aria-hidden />

          <div className="clubs-hero__inner">
            <div className="clubs-hero__main">

              <h1 id="clubs-hero-title" className="page-title clubs-hero__title">
                Клубы
              </h1>
              <p className="clubs-hero__hook">Создайте клуб — заявите о себе</p>
              <p className="clubs-hero__lead">
                Добавьте страницу с адресом и столами: игроки рядом узнают о вас и смогут связаться.
              </p>

              <ul className="clubs-hero__facts">
                <li className="clubs-hero__fact">
                  <IconMapPin />
                  <span>
                    <strong>Адрес на карте</strong> — без лишних уточнений в переписке
                  </span>
                </li>
                <li className="clubs-hero__fact">
                  <IconTable />
                  <span>
                    <strong>Столы и зал</strong> — покажите вместимость и формат игры
                  </span>
                </li>
                <li className="clubs-hero__fact">
                  <IconPhoneWave />
                  <span>
                    <strong>Контакт рядом</strong> — звонок в один тап из каталога
                  </span>
                </li>
                <li className="clubs-hero__fact">
                  <IconTrend />
                  <span>
                    <strong>Заметность</strong> — клуб в общем списке рядом с рейтингом и турнирами
                  </span>
                </li>
              </ul>

              <p className="clubs-hero__tagline">Игроки ищут столы рядом — дайте им понятный маршрут к вам.</p>
            </div>

            <aside className="clubs-hero__aside" aria-label="Создание клуба">
              <div className="clubs-hero__card">
                <p className="clubs-hero__card-kicker">Старт за пару минут</p>
                <p className="clubs-hero__card-text">
                  Карточка клуба — это ваша витрина: фото, описание, география и контакт так, как удобно игрокам.
                </p>
                <ul className="clubs-hero__chips">
                  <li>Онлайн-каталог</li>
                  <li>Понятный профиль</li>
                  <li>Без лишней бюрократии</li>
                </ul>
                {user ? (
                  <>
                     <PrimaryButton
                      text="Создать клуб"
                      className="clubs-cta-button"
                      onClick={() => setIsCreateClubModalOpen(true)}
                    />
                    <p className="clubs-hero__fineprint">Нажмите — откроется форма. Данные можно уточнить позже.</p>
                  </>
                ) : (
                  <>
                    <PrimaryButton
                      text="Регистрация"
                      className="clubs-cta-button"
                      onClick={() => router.push("/register")}
                    />
                    <p className="clubs-hero__fineprint">
                      Уже есть аккаунт?{" "}
                      <Link href="/login" className="clubs-hero__inline-link">
                        Войти
                      </Link>
                    </p>
                  </>
                )}
              </div>
            </aside>
          </div>
        </section>

        <ClubsToolbar
          nameQuery={nameQuery}
          onNameQueryChange={handleNameQueryChange}
          cityQuery={cityQuery}
          onCityQueryChange={handleCityQueryChange}
          page={effectivePage}
          totalPages={totalPages}
          onPageChange={setPage}
          paginationAriaLabel="Страницы списка клубов сверху"
        />

     
        <CreateClubModal
          isOpen={isCreateClubModalOpen}
          onClose={() => setIsCreateClubModalOpen(false)}
          onCreate={handleCreateClub}
        />

        <section className="clubs-grid">
          {paginatedClubs.map((clubItem) => (
            <ClubCard key={clubItem.id} club={clubItem} />
          ))}
        </section>

        <div className="rating-toolbar rating-toolbar--bottom">
          <div className="rating-toolbar__left rating-toolbar__left--spacer" aria-hidden="true" />
          <div className="rating-toolbar__pages-col">
            <span className="rating-toolbar__pages-spacer" aria-hidden="true" />
            <Pagination
              page={effectivePage}
              totalPages={totalPages}
              onPageChange={setPage}
              ariaLabel="Страницы списка клубов снизу"
            />
          </div>
        </div>
      </div>
    </main>
  );
}

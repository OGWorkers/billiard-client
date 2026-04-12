"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import PlayerTable from "./PlayerTable";
import Input from "@/components/InputComponent";
import Pagination from "@/components/Pagination";
import PrimaryButton from "@/components/PrimaryButton";
import { useAuth } from "@/store/authStore";
// import { useAuth } from "@/context/AuthContext"; // это шо такое Нихат?
import "./rating.css";
import { User } from "@/types/user";
import { userService } from "@/services/userService";

// type Discipline = "Снукер" | "Пирамида" | "Пул" | "Китайский бильярд";
// type Gender = "male" | "female";

// const disciplineOptions: SelectOption[] = [
//   { value: "Снукер", label: "Снукер" },
//   { value: "Пирамида", label: "Пирамида" },
//   { value: "Пул", label: "Пул" },
//   { value: "Китайский бильярд", label: "Китайский бильярд" },
// ];

// const genderLabels: Record<Gender, string> = {
//   male: "Мужская",
//   female: "Женская",
// };

// const genderOptions: SelectOption[] = [
//   { value: "male", label: genderLabels.male },
//   { value: "female", label: genderLabels.female },
// ];

// const RATING_POLL_MS =
//   typeof process.env.NEXT_PUBLIC_RATING_POLL_MS === "string"
//     ? Number(process.env.NEXT_PUBLIC_RATING_POLL_MS)
//     : process.env.NODE_ENV === "development"
//       ? 4000
//       : 15000;

function matchesNameQuery(player: User, raw: string): boolean {
  const q = raw.trim().toLowerCase();
  if (!q) return true;
  const full = [player.lastName, player.firstName, player.middleName].filter(Boolean).join(" ").toLowerCase();
  const tokens = q.split(/\s+/).filter(Boolean);
  return tokens.every((t) => full.includes(t));
}

function IconTrophy() {
  return (
    <svg className="rating-hero__icon" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M8 21h8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M12 17v4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <path
        d="M7 4h10v5a5 5 0 1 1-10 0V4Z"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinejoin="round"
      />
      <path d="M7 8H4a2 2 0 0 0 2 3h1M17 8h3a2 2 0 0 1-2 3h-1" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconSearchUser() {
  return (
    <svg className="rating-hero__icon" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="10" cy="8" r="3.5" stroke="currentColor" strokeWidth="1.75" />
      <path d="M5 19v-1a5 5 0 0 1 10 0v1" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M16 16l4.5 4.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

function IconPulse() {
  return (
    <svg className="rating-hero__icon" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path d="M4 19V5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M4 19h16" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      <path d="M8 14l2.5-3 2 2L16 8" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function IconOrbit() {
  return (
    <svg className="rating-hero__icon" width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden>
      <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.75" />
      <path
        d="M12 5a7 7 0 0 1 6.9 6M12 19a7 7 0 0 1-6.9-6"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="18" cy="11" r="1.35" fill="currentColor" />
      <circle cx="6" cy="13" r="1.35" fill="currentColor" />
    </svg>
  );
}

export default function RatingPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [players, setPlayers] = useState<User[]>([]);
  const [query, setQuery] = useState("");
  // const [gender, setGender] = useState<Gender>("male");
  // const [discipline, setDiscipline] = useState<Discipline>("Снукер");
  const [page, setPage] = useState(1);
  // const [totalPages, setTotalPages] = useState(1);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const pageSize = 40;
  // const ratingQueryKey = useMemo(
  //   () => ({ query, gender, discipline, page, pageSize }),
  //   [query, gender, discipline, page, pageSize],
  // );

  useEffect(() => {
    let cancelled = false;

    const loadData = async () => {
      setIsLoading(true);
      setError(null);

      try {
        const data = await userService.getAll();

        if (cancelled) return;

        // сортировка по rating (убывание)
        const sorted = [...data].sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));

        setPlayers(sorted);
        setPage(1);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Ошибка загрузки");
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, []);
  // useEffect(() => {
  //   setPage(1);
  // }, [query, gender, discipline]);

  const filteredPlayers = useMemo(
    () => players.filter((p) => matchesNameQuery(p, query)),
    [players, query],
  );

  const totalPages = useMemo(
    () => Math.max(1, Math.ceil(filteredPlayers.length / pageSize)),
    [filteredPlayers.length, pageSize],
  );

  const pagedPlayers = useMemo(
    () => filteredPlayers.slice((page - 1) * pageSize, page * pageSize),
    [filteredPlayers, page, pageSize],
  );

  useEffect(() => {
    setPage(1);
  }, [query]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  return (
    <>
      <main className="page-shell">
        <div className="page-shell__wrap max-w w-full">
        <section className="rating-hero" aria-labelledby="rating-hero-title">
          <div className="rating-hero__noise" aria-hidden />
          <div className="rating-hero__glow rating-hero__glow--a" aria-hidden />
          <div className="rating-hero__glow rating-hero__glow--b" aria-hidden />

          <div className="rating-hero__inner">
            <div className="rating-hero__main">

              <h1 id="rating-hero-title" className="page-title rating-hero__title">
                Рейтинг
              </h1>
              <p className="rating-hero__hook">Смотрите лидеров — следите за ростом</p>
              <p className="rating-hero__lead">
                Актуальные места игроков, поиск по ФИО и прозрачная картина турнирной формы на Billiard Hub.
              </p>

              <ul className="rating-hero__facts">
                <li className="rating-hero__fact">
                  <IconTrophy />
                  <span>
                    <strong>Топ и места</strong> — кто впереди в общем зачёте
                  </span>
                </li>
                <li className="rating-hero__fact">
                  <IconSearchUser />
                  <span>
                    <strong>Поиск по ФИО</strong> — быстро найдите игрока в списке
                  </span>
                </li>
                <li className="rating-hero__fact">
                  <IconPulse />
                  <span>
                    <strong>Динамика</strong> — рейтинг отражает результаты матчей
                  </span>
                </li>
                <li className="rating-hero__fact">
                  <IconOrbit />
                  <span>
                    <strong>Экосистема</strong> — те же игроки, что в клубах и на турнирах
                  </span>
                </li>
              </ul>

              <p className="rating-hero__tagline">Честная таблица — без догадок, только цифры и места.</p>
            </div>

            <aside className="rating-hero__aside" aria-label="Участие в рейтинге">
              <div className="rating-hero__card">
                <p className="rating-hero__card-kicker">Для игроков</p>
                <p className="rating-hero__card-text">
                  Зарегистрируйтесь — участвуйте в турнирах и отображайтесь в общей таблице рядом с сильнейшими.
                </p>
                <ul className="rating-hero__chips">
                  <li>Онлайн-таблица</li>
                  <li>Прозрачный учёт</li>
                  <li>Поиск за секунды</li>
                </ul>
                {user ? (
                  <>
                    <PrimaryButton
                      text="Мой профиль"
                      className="rating-cta-button"
                      onClick={() => router.push("/profile")}
                    />
                    <p className="rating-hero__fineprint">Смотрите своё участие в турнирах и данные в кабинете.</p>
                  </>
                ) : (
                  <>
                    <PrimaryButton
                      text="Регистрация"
                      className="rating-cta-button"
                      onClick={() => router.push("/register")}
                    />
                    <p className="rating-hero__fineprint">
                      Уже есть аккаунт?{" "}
                      <Link href="/login" className="rating-hero__inline-link">
                        Войти
                      </Link>
                    </p>
                  </>
                )}
              </div>
            </aside>
          </div>
        </section>

        {isLoading && <p className="status-text">Загрузка рейтинга...</p>}
        {error && <p className="status-text status-text--error">{error}</p>}

        <div className="rating-toolbar rating-toolbar--top">
          <div className="rating-toolbar__left">
            <Input
              value={query}
              onChange={setQuery}
              label="Поиск игрока по ФИО"
              placeholder="Введите ФИО..."
            />
            {/* <SelectDropdown
              label="Категория"
              value={gender}
              options={genderOptions}
              onChange={(nextValue) => setGender(nextValue as Gender)}
              ariaLabel="Фильтр пола"
            />
            <SelectDropdown
              className="discipline-filter"
              label="Вид бильярда"
              value={discipline}
              options={disciplineOptions}
              onChange={(nextValue) => setDiscipline(nextValue as Discipline)}
              ariaLabel="Фильтр дисциплины"
            /> */}
          </div>
          <div className="rating-toolbar__pages-col">
            <span className="rating-toolbar__pages-spacer" aria-hidden="true" />
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} ariaLabel="Страницы рейтинга сверху" />
          </div>
        </div>

        <PlayerTable players={pagedPlayers} offset={(page - 1) * pageSize} />

        <div className="rating-toolbar rating-toolbar--bottom">
          <div className="rating-toolbar__left rating-toolbar__left--spacer" aria-hidden="true" />
          <div className="rating-toolbar__pages-col">
            <span className="rating-toolbar__pages-spacer" aria-hidden="true" />
            <Pagination page={page} totalPages={totalPages} onPageChange={setPage} ariaLabel="Страницы рейтинга снизу" />
          </div>
        </div>
        </div>
      </main>
    </>
  );
}
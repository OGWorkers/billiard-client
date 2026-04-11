"use client";

import { useEffect, useMemo, useState } from "react";
import PlayerCard from "./PlayerCard";
import PlayerTable from "./PlayerTable";
import Input from "@/components/InputComponent";
import Pagination from "@/components/Pagination";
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

export default function RatingPage() {
  const [players, setPlayers] = useState<User[]>([]);
  const [query, setQuery] = useState("");
  // const [gender, setGender] = useState<Gender>("male");
  // const [discipline, setDiscipline] = useState<Discipline>("Снукер");
  const [page, setPage] = useState(1);
  // const [totalPages, setTotalPages] = useState(1);

  const [podiumOrder, setPodiumOrder] = useState<Array<{ player: User; rank: number }>>([]);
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
        setPodiumOrder(sorted.slice(0, 3).map((player, index) => ({ player, rank: index + 1, })));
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
        <h1 className="page-title">Рейтинг</h1>
        <p className="page-subtitle">Текущая статистика игроков, динамика рейтинга и результаты матчей.</p>
        {isLoading && <p className="status-text">Загрузка рейтинга...</p>}
        {error && <p className="status-text status-text--error">{error}</p>}

        <section className="rating-top3">
          {podiumOrder.map(({ player, rank }) => (
            <PlayerCard key={player.id} player={player} rank={rank} />
          ))}
        </section>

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
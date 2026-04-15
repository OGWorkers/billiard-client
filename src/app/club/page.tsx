"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import Input from "@/components/InputComponent";
import Pagination from "@/components/page/Pagination";
import "./clubs.css";
import "../tournaments/tournaments.css";
import "@/styles/TournamentListCard.css";
import { Club } from "@/types/club";
import { clubService } from "@/services/clubService";
import PrimaryButton from "@/components/button/PrimaryButton";
import { useAuth } from "@/store/authStore";
import { Building2, MapPin } from "lucide-react";

export const CLUB_LIST_PATH = "/club";

function formatClubsRange(start: number, end: number, total: number): string {
  if (total === 0) return "Показано 0 из 0 клубов";
  return `Показано ${start}–${end} из ${total} клубов`;
}

function ClubCard({ club }: { club: Club }) {
  return (
    <article className="tournaments-page__card clubs-page__card group">
      <Link href={`${CLUB_LIST_PATH}/${club.id}`} className="block">
        <div className="tournaments-page__card-media flex items-center justify-center overflow-hidden">
          <Image
            className="tournaments-page__card-image w-full h-full object-cover"
            src={club.photoUrl || `https://picsum.photos/seed/avatar-${club.id + 1}/640/640`}
            alt={club.name}
            width={640}
            height={360}
            sizes="(max-width: 720px) 100vw, 320px"
          />
        </div>
        <div className="tournaments-page__card-body">
          <h2 className="tournaments-page__card-title">{club.name}</h2>

          <div className="tournaments-page__meta-line">
            <MapPin size={15} />
            <span>{club.city}, {club.country}</span>
          </div>

          <div className="tournaments-page__meta-line">
            <Building2 size={15} />
            <span>{club.address}</span>
          </div>

          <div className="tournaments-page__card-footer">
            <span>{club.tablesCount} столов</span>
            <span>Подробнее →</span>
          </div>
        </div>
      </Link>
    </article>
  );
}

function ClubsToolbar({
  nameQuery,
  onNameQueryChange,
  cityQuery,
  onCityQueryChange,
}: {
  nameQuery: string;
  onNameQueryChange: (value: string) => void;
  cityQuery: string;
  onCityQueryChange: (value: string) => void;
}) {
  return (
    <div className="rating-toolbar rating-toolbar--top">
      <div className="rating-toolbar__left rating-toolbar__left--clubs">
        <Input
          variant="theme-search"
          value={nameQuery}
          onChange={onNameQueryChange}
          label="Поиск по названию клуба"
          placeholder="Название клуба..."
        />
        <Input
          variant="theme-search"
          leadingIcon="location"
          value={cityQuery}
          onChange={onCityQueryChange}
          label="Поиск по городу"
          placeholder="Город..."
        />
      </div>
    </div>
  );
}


export default function ClubsListPage() {
  const router = useRouter();
  const user = useAuth((s) => s.user);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [nameQuery, setNameQuery] = useState("");
  const [cityQuery, setCityQuery] = useState("");
  const [page, setPage] = useState(1);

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

  const listRange = useMemo(() => {
    const total = filteredClubs.length;
    if (total === 0) return { start: 0, end: 0, total: 0 };
    const start = (effectivePage - 1) * pageSize + 1;
    const end = Math.min(effectivePage * pageSize, total);
    return { start, end, total };
  }, [filteredClubs.length, effectivePage]);

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <section className="tournaments">
          <div className="tournaments-header">
            <h1 className="tournaments-title">Клубы</h1>
          {user ? (
            <div className="tournaments-actions">
              <PrimaryButton
                text="Создать клуб"
                onClick={() => router.push(`${CLUB_LIST_PATH}/create`)}
              />
            </div>
          ) : null}
          </div>

        <ClubsToolbar
          nameQuery={nameQuery}
          onNameQueryChange={handleNameQueryChange}
          cityQuery={cityQuery}
          onCityQueryChange={handleCityQueryChange}
        />

        <section className="clubs-grid">
          {paginatedClubs.map((clubItem) => (
            <ClubCard key={clubItem.id} club={clubItem} />
          ))}
        </section>

        <div className="rating-toolbar rating-toolbar--bottom">
          <p className="clubs-page__range-text" aria-live="polite">
            {formatClubsRange(listRange.start, listRange.end, listRange.total)}
          </p>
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
        </section>
      </div>
    </main>
  );
}

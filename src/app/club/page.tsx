"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import Input from "@/components/InputComponent";
import Pagination from "@/components/page/Pagination";
import "./clubs.css";
import "../tournaments/tournaments.css";
import { Club, CreateClubRequest } from "@/types/club";
import { clubService } from "@/services/clubService";
import CreateClubModal from "@/components/modal/CreateClubModal";
import PrimaryButton from "@/components/button/PrimaryButton";
import { useAuth } from "@/store/authStore";

export const CLUB_LIST_PATH = "/club";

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
          <p className="club-card__line">
            <span className="club-card__meta-label">Город</span>
            <span className="club-card__meta-value">{club.city}</span>
          </p>
          <p className="club-card__line">
            <span className="club-card__meta-label">Адрес</span>
            <span className="club-card__meta-value">{club.address}</span>
          </p>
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
    if (!user) return;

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

  useEffect(() => {
    if (!user && isCreateClubModalOpen) {
      setIsCreateClubModalOpen(false);
    }
  }, [user, isCreateClubModalOpen]);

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
        <section className="tournaments">
          <div className="tournaments-header">
            <h1 className="tournaments-title">Клубы</h1>
            <div className="tournaments-actions">
              <PrimaryButton
                text={user ? "Создать клуб" : "Войти"}
                onClick={() => (user ? setIsCreateClubModalOpen(true) : router.push("/login"))}
              />
            </div>
          </div>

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
        </section>
      </div>
    </main>
  );
}

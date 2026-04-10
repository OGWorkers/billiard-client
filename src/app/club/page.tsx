"use client";

import Image from "next/image";
import Link from "next/link";
import Script from "next/script";
import { useEffect, useMemo, useState } from "react";
import { getTempDataResponse } from "@/tempdata/route";
import Input from "@/components/InputComponent";
import Pagination from "@/components/Pagination";
import "./clubs.css";

export const CLUB_LIST_PATH = "/club";

export type ClubTournament = {
  id: string;
  name: string;
  date: string;
  role: string;
};

export type ClubManager = {
  fullName: string;
  photo: string;
};

export type Club = {
  id: number;
  name: string;
  city: string;
  address: string;
  tables: number;
  phone: string;
  img: string;
  manager: ClubManager;
  recentTournaments: ClubTournament[];
};

type YandexGeoObject = {
  geometry: {
    getCoordinates: () => [number, number];
  };
};

type YandexGeocodeResult = {
  geoObjects: {
    get: (index: number) => YandexGeoObject | undefined;
  };
};

declare global {
  interface Window {
    ymaps?: {
      ready: (callback: () => void) => void;
      geocode: (request: string, options?: { results?: number }) => Promise<YandexGeocodeResult>;
      Map: new (
        element: HTMLElement,
        state: { center: [number, number]; zoom: number },
        options?: Record<string, unknown>,
      ) => {
        destroy: () => void;
        geoObjects: {
          add: (geoObject: unknown) => void;
          getBounds: () => number[][] | null;
        };
        setCenter: (center: [number, number], zoom?: number) => void;
        setBounds: (
          bounds: number[][],
          options?: { checkZoomRange?: boolean; zoomMargin?: number | number[] },
        ) => void;
      };
      Placemark: new (
        coords: [number, number],
        properties: { balloonContentHeader?: string; balloonContentBody?: string },
        options?: Record<string, unknown>,
      ) => {
        events: {
          add: (eventName: string, handler: () => void) => void;
        };
      };
      Clusterer: new (options?: Record<string, unknown>) => {
        add: (objects: unknown | unknown[]) => void;
      };
    };
  }
}

function geocodeQueryForClub(club: Club): string {
  const country = club.city === "Минск" ? "Беларусь" : "Россия";
  return `${country}, ${club.address}`;
}

/** Параллельных запросов к геокодеру за раз (вместо цепочки await — в разы быстрее при многих клубах). */
const GEOCODE_CONCURRENCY = 10;

/** Центр карты, если ни один адрес не геокоднулся (без лишнего запроса «Россия»). */
const DEFAULT_MAP_CENTER: [number, number] = [55.751244, 37.618423];
const DEFAULT_MAP_ZOOM = 3;

type ClubWithCoords = { club: Club; coords: [number, number] };

function ClubCard({ club }: { club: Club }) {
  return (
    <article className="club-card">
      <Link href={`${CLUB_LIST_PATH}/${club.id}`} className="club-card__link">
        <Image
          className="club-card__image"
          src={club.img}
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
        <a className="club-card__phone" href={`tel:${club.phone.replace(/\s+/g, "")}`}>
          {club.phone}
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

function ClubsYandexMap({ clubs, mapContainerId = "clubs-map" }: { clubs: Club[]; mapContainerId?: string }) {
  const [mapReady, setMapReady] = useState(false);

  useEffect(() => {
    if (!mapReady || !window.ymaps) {
      return;
    }

    let mapInstance: { destroy: () => void } | null = null;
    let cancelled = false;
    const mapContainer = document.getElementById(mapContainerId);
    if (!mapContainer) {
      return;
    }

    window.ymaps.ready(() => {
      const ymapsApi = window.ymaps;
      if (!ymapsApi) {
        return;
      }

      void (async () => {
        const api = ymapsApi;

        async function geocodeOneClub(club: Club): Promise<ClubWithCoords | null> {
          try {
            const res = await api.geocode(geocodeQueryForClub(club), { results: 1 });
            const first = res.geoObjects.get(0);
            if (first) {
              return { club, coords: first.geometry.getCoordinates() };
            }
          } catch {
            /* клуб без координат — пропускаем */
          }
          return null;
        }

        const pairs: ClubWithCoords[] = [];
        for (let i = 0; i < clubs.length; i += GEOCODE_CONCURRENCY) {
          if (cancelled) {
            return;
          }
          const slice = clubs.slice(i, i + GEOCODE_CONCURRENCY);
          const batch = await Promise.all(slice.map((c) => geocodeOneClub(c)));
          for (const p of batch) {
            if (p) {
              pairs.push(p);
            }
          }
        }

        if (cancelled) {
          return;
        }

        const center = pairs.length > 0 ? pairs[0].coords : DEFAULT_MAP_CENTER;
        const zoom = pairs.length > 0 ? 4 : DEFAULT_MAP_ZOOM;

        const map = new api.Map(
          mapContainer,
          {
            center,
            zoom,
          },
          { suppressMapOpenBlock: true },
        );

        mapInstance = map;

        if (pairs.length === 0) {
          return;
        }

        const placemarks = pairs.map(
          ({ club, coords }) =>
            new api.Placemark(
              coords,
              {
                balloonContentHeader: club.name,
                balloonContentBody: `${club.city}, ${club.address}`,
              },
              {
                preset: "islands#redDotIcon",
                balloonAutoPan: false,
              },
            ),
        );

        const clusterer = new api.Clusterer({
          preset: "islands#invertedRedClusterIcons",
          groupByCoordinates: false,
          minClusterSize: 2,
          gridSize: 64,
        });
        clusterer.add(placemarks);
        map.geoObjects.add(clusterer);

        const bounds = map.geoObjects.getBounds();
        if (bounds) {
          map.setBounds(bounds, { checkZoomRange: true, zoomMargin: 48 });
        }
      })();
    });

    return () => {
      cancelled = true;
      if (mapInstance) {
        mapInstance.destroy();
      }
    };
  }, [clubs, mapReady, mapContainerId]);

  return (
    <Script
      src="https://api-maps.yandex.ru/2.1/?apikey=6ab843d8-34db-4314-8e54-315b72c25b89&lang=ru_RU"
      strategy="afterInteractive"
      onLoad={() => setMapReady(true)}
    />
  );
}

export default function ClubsListPage() {
  const clubs = useMemo(() => getTempDataResponse({}).clubs as Club[], []);
  const [nameQuery, setNameQuery] = useState("");
  const [cityQuery, setCityQuery] = useState("");
  const [page, setPage] = useState(1);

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

  useEffect(() => {
    setPage(1);
  }, [nameQuery, cityQuery]);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [page, totalPages]);

  const paginatedClubs = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filteredClubs.slice(start, start + pageSize);
  }, [filteredClubs, page]);

  return (
    <main className="page-shell">
      <h1 className="page-title">Клубы</h1>
      <p className="page-subtitle">
        На одной странице отображается не более {pageSize} клубов; остальные — на следующих страницах.
      </p>

      <ClubsToolbar
        nameQuery={nameQuery}
        onNameQueryChange={setNameQuery}
        cityQuery={cityQuery}
        onCityQueryChange={setCityQuery}
        page={page}
        totalPages={totalPages}
        onPageChange={setPage}
        paginationAriaLabel="Страницы списка клубов сверху"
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
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
            ariaLabel="Страницы списка клубов снизу"
          />
        </div>
      </div>

      <section className="clubs-map-block clubs-map-block--full" aria-label="Карта клубов">
        <ClubsYandexMap clubs={filteredClubs} />
        <div id="clubs-map" className="clubs-map" />
      </section>
    </main>
  );
}

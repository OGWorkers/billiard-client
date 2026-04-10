import { useEffect, useMemo, useState } from "react";
import Script from "next/script";
import Header from "@/ui/Header";
import ClubCard from "@/ui/ClubCard";
import SearchInput from "@/ui/SearchInput";

type Club = {
  id: number;
  name: string;
  city: string;
  address: string;
  tables: number;
  phone: string;
  img: string;
  manager: { fullName: string; photo: string };
  recentTournaments: { id: string; name: string; date: string; role: string }[];
};

type ApiPayload = {
  clubs: Club[];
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
      geocode: (
        request: string,
        options?: { results?: number }
      ) => Promise<YandexGeocodeResult>;
      Map: new (
        element: HTMLElement,
        state: { center: [number, number]; zoom: number },
        options?: Record<string, unknown>
      ) => {
        destroy: () => void;
        geoObjects: {
          add: (geoObject: unknown) => void;
          getBounds: () => number[][] | null;
        };
        setCenter: (center: [number, number], zoom?: number) => void;
        setBounds: (
          bounds: number[][],
          options?: { checkZoomRange?: boolean; zoomMargin?: number | number[] }
        ) => void;
      };
      Placemark: new (
        coords: [number, number],
        properties: { balloonContentHeader?: string; balloonContentBody?: string },
        options?: Record<string, unknown>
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

export default function ClubsPage() {
  const [clubs, setClubs] = useState<Club[]>([]);
  const [mapReady, setMapReady] = useState(false);
  const [nameQuery, setNameQuery] = useState("");
  const [cityQuery, setCityQuery] = useState("");
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const response = await fetch("/api/data");
        if (!response.ok) {
          throw new Error(`API error: ${response.status}`);
        }

        const data: ApiPayload = await response.json();
        setClubs(data.clubs);
      } catch (loadError) {
        setError(loadError instanceof Error ? loadError.message : "Не удалось загрузить клубы.");
      } finally {
        setIsLoading(false);
      }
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
  const pageNumbers = useMemo(() => Array.from({ length: totalPages }, (_, idx) => idx + 1), [totalPages]);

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

  useEffect(() => {
    if (!mapReady || !window.ymaps) {
      return;
    }

    let mapInstance: { destroy: () => void } | null = null;
    let cancelled = false;
    const mapContainer = document.getElementById("clubs-map");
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

        async function geocodeSingle(query: string): Promise<[number, number] | null> {
          try {
            const res = await api.geocode(query, { results: 1 });
            const first = res.geoObjects.get(0);
            if (first) {
              return first.geometry.getCoordinates();
            }
          } catch {
            /* пусто */
          }
          return null;
        }

        type ClubWithCoords = { club: Club; coords: [number, number] };
        const pairs: ClubWithCoords[] = [];

        for (const club of filteredClubs) {
          if (cancelled) {
            return;
          }
          try {
            const res = await api.geocode(geocodeQueryForClub(club), { results: 1 });
            const first = res.geoObjects.get(0);
            if (first) {
              pairs.push({ club, coords: first.geometry.getCoordinates() });
            }
          } catch {
            /* клуб без координат — не показываем на карте */
          }
        }

        if (cancelled) {
          return;
        }

        const center =
          pairs.length > 0 ? pairs[0].coords : await geocodeSingle("Россия");
        if (!center) {
          return;
        }

        const map = new api.Map(
          mapContainer,
          {
            center,
            zoom: pairs.length > 0 ? 4 : 3,
          },
          { suppressMapOpenBlock: true }
        );

        mapInstance = map;

        if (pairs.length === 0) {
          return;
        }

        const placemarks = pairs.map(({ club, coords }) =>
          new api.Placemark(
            coords,
            {
              balloonContentHeader: club.name,
              balloonContentBody: `${club.city}, ${club.address}`,
            },
            {
              preset: "islands#redDotIcon",
              balloonAutoPan: false,
            }
          )
        );

        /** Сетка в пикселях: близкие метки сливаются в кластер; клик по кластеру приближает карту (поведение API по умолчанию). */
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
  }, [filteredClubs, mapReady]);

  return (
    <>
      <Script
        src="https://api-maps.yandex.ru/2.1/?apikey=6ab843d8-34db-4314-8e54-315b72c25b89&lang=ru_RU"
        strategy="afterInteractive"
        onLoad={() => setMapReady(true)}
      />
      <Header />
      <main className="page-shell">
        <h1 className="page-title">Клубы</h1>
        <p className="page-subtitle">
          На одной странице отображается не более {pageSize} клубов; остальные — на следующих страницах.
        </p>
        {isLoading && <p className="status-text">Загрузка клубов...</p>}
        {error && <p className="status-text status-text--error">{error}</p>}
        <div className="rating-toolbar rating-toolbar--top">
          <div className="rating-toolbar__left rating-toolbar__left--clubs">
            <SearchInput
              value={nameQuery}
              onChange={setNameQuery}
              label="Поиск по названию клуба"
              placeholder="Название клуба..."
            />
            <SearchInput
              value={cityQuery}
              onChange={setCityQuery}
              label="Поиск по городу"
              placeholder="Город..."
            />
          </div>
          <div className="rating-toolbar__pages-col">
            <span className="rating-toolbar__pages-spacer" aria-hidden="true" />
            <nav className="rating-toolbar__pages" aria-label="Страницы списка клубов">
              {pageNumbers.map((num) => (
                <button
                  key={`top-${num}`}
                  type="button"
                  className={num === page ? "rating-pagination__page rating-pagination__page--active" : "rating-pagination__page"}
                  onClick={() => setPage(num)}
                >
                  {num}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <section className="clubs-grid">
          {paginatedClubs.map((club) => (
            <ClubCard key={club.id} club={club} />
          ))}
        </section>

        <div className="rating-toolbar rating-toolbar--bottom">
          <div className="rating-toolbar__left rating-toolbar__left--spacer" aria-hidden="true" />
          <div className="rating-toolbar__pages-col">
            <span className="rating-toolbar__pages-spacer" aria-hidden="true" />
            <nav className="rating-toolbar__pages" aria-label="Страницы списка клубов">
              {pageNumbers.map((num) => (
                <button
                  key={`bottom-${num}`}
                  type="button"
                  className={num === page ? "rating-pagination__page rating-pagination__page--active" : "rating-pagination__page"}
                  onClick={() => setPage(num)}
                >
                  {num}
                </button>
              ))}
            </nav>
          </div>
        </div>

        <section className="clubs-map-block clubs-map-block--full" aria-label="Карта клубов">
          <div id="clubs-map" className="clubs-map" />
        </section>
      </main>
    </>
  );
}

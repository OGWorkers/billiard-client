const clubCities = [
  "Москва",
  "Санкт-Петербург",
  "Казань",
  "Екатеринбург",
  "Новосибирск",
  "Минск",
  "Ростов-на-Дону",
  "Краснодар",
  "Челябинск",
  "Самара",
  "Пермь",
  "Воронеж",
  "Тюмень",
  "Уфа",
  "Нижний Новгород",
];

const clubManagers = [
  "Петров Александр Сергеевич",
  "Сидорова Мария Ивановна",
  "Козлов Дмитрий Викторович",
  "Новикова Елена Павловна",
  "Морозов Игорь Андреевич",
  "Волкова Анна Сергеевна",
  "Лебедев Максим Олегович",
  "Соколова Ольга Дмитриевна",
  "Егоров Павел Николаевич",
  "Кузнецова Татьяна Владимировна",
  "Орлов Артём Игоревич",
  "Фёдорова Ирина Александровна",
  "Белов Сергей Петрович",
  "Григорьев Роман Васильевич",
  "Тихонова Наталья Михайловна",
];

function buildClubTournaments(clubId) {
  const cityIdx = (clubId - 1) % clubCities.length;
  const city = clubCities[cityIdx];
  const rows = [
    { name: `Open Cup — пул-9 (${city})`, date: "2026-03-18", role: "организатор" },
    { name: "Pro League — снукер, этап II", date: "2026-02-22", role: "площадка проведения" },
    { name: "Кубок региона — русский бильярд", date: "2026-01-30", role: "участник" },
    { name: "Billiard Weekend — пул-8", date: "2025-12-07", role: "участник" },
  ];
  return rows.map((row, idx) => ({
    id: `club-${clubId}-t-${idx + 1}`,
    name: row.name,
    date: row.date,
    role: row.role,
  }));
}

const clubs = Array.from({ length: 50 }, (_, index) => {
  const id = index + 1;
  const city = clubCities[index % clubCities.length];
  return {
    id,
    name: `Billiard Lounge ${id}`,
    city,
    address: `ул. Зеленая, ${10 + id}, ${city}`,
    tables: 6 + (id % 5),
    phone: `+7 (900) 100-1${String(id).padStart(2, "0")}`,
    img: `https://picsum.photos/seed/club-${id}/640/420`,
    manager: {
      fullName: clubManagers[index % clubManagers.length],
      photo: `https://picsum.photos/seed/club-manager-${id}/240/240`,
    },
    recentTournaments: buildClubTournaments(id),
  };
});

const titles = [
  "МС",
  "КМС",
  "1 разряд",
  "2 разряд",
  "3 разряд",
  "Любитель",
  "Профи",
  "Эксперт",
  "Мастер лиги",
  "Кандидат",
  "МС",
  "КМС",
  "1 разряд",
  "2 разряд",
  "Профи",
];

const locations = [
  "Москва",
  "Санкт-Петербург",
  "Казань",
  "Екатеринбург",
  "Новосибирск",
  "Минск",
  "Ростов-на-Дону",
  "Краснодар",
  "Челябинск",
  "Самара",
  "Пермь",
  "Воронеж",
  "Тюмень",
  "Уфа",
  "Нижний Новгород",
];

/**
 * Рейтинги игроков (id 1…45) — явные данные: очки, прошлая отсечка, матчи и победы.
 * previousScore — на прошлой отсечё (столбец «Изм.»); winRate считается из wins/matches.
 */
const RATING_SCORES = [
  2400, 2578, 2557, 2536, 2515, 2494, 2473, 2452, 2431, 2410, 2389, 2368, 2347, 2326, 2305, 2284, 2263, 2242, 2221, 2200, 2179,
  2158, 2137, 2116, 2095, 2074, 2053, 2032, 2011, 1990, 1969, 1948, 1927, 1906, 1885, 1864, 1843, 1822, 1801, 1780, 1759, 1738,
  1717, 1696, 1675,
];

const RATING_PREVIOUS_SCORES = [
  2509, 2596, 2485, 2572, 2461, 2548, 2437, 2524, 2413, 2500, 2389, 2278, 2365, 2254, 2341, 2230, 2317, 2206, 2293, 2182, 2269,
  2158, 2047, 2134, 2023, 2110, 1999, 2086, 1975, 2062, 1951, 2038, 1927, 1816, 1903, 1792, 1879, 1768, 1855, 1744, 1831, 1720,
  1807, 1696, 1585,
];

/** Матчи и победы (id 1…45) — правьте числа здесь; wins ≤ matches, winRate считается ниже. */
const RATING_MATCHES = [
  26, 28, 30, 32, 34, 36, 38, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 62, 64, 66, 68, 70, 72, 74, 76, 78, 80, 82, 84, 86, 88,
  90, 92, 94, 96, 98, 100, 102, 104, 106, 108, 110, 112, 114,
];

const RATING_WINS = [
  14, 15, 16, 17, 18, 18, 19, 20, 21, 25, 26, 27, 28, 28, 29, 30, 30, 31, 31, 32, 33, 39, 40, 41, 41, 42, 42, 43, 43, 44, 44, 44,
  45, 54, 54, 54, 55, 55, 55, 56, 56, 56, 56, 56, 57,
];

function formatWinRate(wins, matches) {
  if (!matches || matches < 0 || wins < 0) {
    return "0%";
  }
  return `${Math.round((wins / matches) * 100)}%`;
}

/** Сравнение места в рейтинге по полу и дисциплине: текущий score vs прошлый previousScore. */
function assignRatingChanges(rows) {
  const groups = new Map();
  for (const r of rows) {
    const key = `${r.gender}|${r.discipline}`;
    if (!groups.has(key)) {
      groups.set(key, []);
    }
    groups.get(key).push(r);
  }

  for (const [, cohort] of groups) {
    const byCurrent = [...cohort].sort((a, b) => b.score - a.score || a.id - b.id);
    const byPrevious = [...cohort].sort((a, b) => b.previousScore - a.previousScore || a.id - b.id);
    const currentRank = new Map(byCurrent.map((r, i) => [r.id, i + 1]));
    const previousRank = new Map(byPrevious.map((r, i) => [r.id, i + 1]));

    for (const r of cohort) {
      const cr = currentRank.get(r.id);
      const pr = previousRank.get(r.id);
      if (cr < pr) {
        r.change = "up";
      } else if (cr > pr) {
        r.change = "down";
      } else {
        r.change = "same";
      }
    }
  }
}

const ratingsRaw = Array.from({ length: 45 }, (_, index) => {
  const id = index + 1;
  const score = RATING_SCORES[index];
  const previousScore = RATING_PREVIOUS_SCORES[index];
  const matches = RATING_MATCHES[index];
  const wins = RATING_WINS[index];
  const winRate = formatWinRate(wins, matches);

  return {
    id,
    player: `Игрок ${id} Иванов`,
    avatar: `https://picsum.photos/seed/avatar-${id}/120/120`,
    location: locations[index % locations.length],
    score,
    previousScore,
    title: titles[index % titles.length],
    wins,
    matches,
    winRate,
    /** Все 45 в одной ветке рейтинга (как фильтры по умолчанию: мужской + Снукер), иначе в каждой паре пол×дисциплина только ~12 человек. */
    gender: "male",
    discipline: "Снукер",
  };
});

assignRatingChanges(ratingsRaw);

const ratings = ratingsRaw.map(({ previousScore: _previousScore, ...rest }) => rest);

const playerProfiles = ratings.map((item, index) => {
  const age = 22 + (index % 11);
  const birthYear = 2025 - age;

  return {
    id: item.id,
    fullName: item.player,
    shortName: item.player,
    avatar: item.avatar,
    countryCode: "RU",
    country: "Россия",
    city: item.location,
    age,
    birthYear,
    rankTitle: item.title,
    gender: item.gender,
    discipline: item.discipline,
    gameRatings: [
      {
        game: "Снукер",
        mode: "личный зачет",
        rows: [
          {
            system: "ELO",
            place: Math.max(1, 12 - index),
            points: 1500 + (14 - index) * 18,
            matches: 60 + index * 2,
            wins: 48 + index,
            winRate: formatWinRate(48 + index, 60 + index * 2),
          },
          {
            system: "Всероссийский мужской",
            place: Math.max(1, 10 - index),
            points: 3000 + (14 - index) * 22,
            matches: 54 + index * 2,
            wins: 43 + index,
            winRate: formatWinRate(43 + index, 54 + index * 2),
          },
        ],
      },
      {
        game: "Пул",
        mode: "личный зачет",
        rows: [
          {
            system: "ELO",
            place: Math.max(1, 14 - index),
            points: 1360 + (14 - index) * 11,
            matches: 28 + index,
            wins: 18 + Math.floor(index * 0.8),
            winRate: formatWinRate(18 + Math.floor(index * 0.8), 28 + index),
          },
        ],
      },
      {
        game: "Китайский бильярд",
        mode: "личный зачет",
        rows: [
          {
            system: "ELO",
            place: Math.max(1, 9 - Math.floor(index / 2)),
            points: 1100 + (14 - index) * 9,
            matches: 10 + index,
            wins: 8 + Math.floor(index * 0.7),
            winRate: formatWinRate(8 + Math.floor(index * 0.7), 10 + index),
          },
        ],
      },
    ],
    videos: [
      { title: `Финал ${item.player} VS Соперник А`, author: "Катаев Максим" },
      { title: `Раунд 1/8 ${item.player} VS Соперник Б`, author: "Катаев Максим" },
      { title: `Полуфинал ${item.player} VS Соперник В`, author: "Кривда Вадим" },
    ],
  };
});

/**
 * Общая «мини-БД»: те же данные, что отдавал бы HTTP GET, но без маршрута в app/api.
 * Вызов без аргументов — полный снимок с параметрами пагинации по умолчанию.
 *
 * @param {URLSearchParams | Record<string, string | number | null | undefined> | undefined} input
 */
export function getTempDataResponse(input) {
  const searchParams = toSearchParams(input);

  const q = String(searchParams.get("q") ?? "")
    .trim()
    .toLowerCase();
  const gender = searchParams.get("gender");
  const discipline = searchParams.get("discipline");

  const pageRaw = Number(searchParams.get("page") ?? 1);
  const pageSizeRaw = Number(searchParams.get("pageSize") ?? 40);
  const pageSize = Number.isFinite(pageSizeRaw) ? Math.min(200, Math.max(1, Math.floor(pageSizeRaw))) : 40;
  const page = Number.isFinite(pageRaw) ? Math.max(1, Math.floor(pageRaw)) : 1;

  const filteredRatings = ratings
    .filter((item) => {
      const byGender = gender ? item.gender === gender : true;
      const byDiscipline = discipline ? item.discipline === discipline : true;
      const byName = q ? item.player.toLowerCase().includes(q) : true;
      return byGender && byDiscipline && byName;
    })
    .sort((a, b) => b.score - a.score || a.id - b.id);

  const total = filteredRatings.length;
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const safePage = Math.min(page, totalPages);
  const start = (safePage - 1) * pageSize;
  const ratingsPage = filteredRatings.slice(start, start + pageSize);

  const topThree = filteredRatings.slice(0, 3);
  const podiumOrder =
    topThree.length < 3
      ? topThree.map((player, index) => ({ player, rank: index + 1 }))
      : [
          { player: topThree[1], rank: 2 },
          { player: topThree[0], rank: 1 },
          { player: topThree[2], rank: 3 },
        ];

  return {
    clubs,
    playerProfiles,
    ratingPage: {
      q,
      gender: gender ?? null,
      discipline: discipline ?? null,
      page: safePage,
      pageSize,
      total,
      totalPages,
      podiumOrder,
      ratings: ratingsPage,
    },
  };
}

function toSearchParams(input) {
  if (!input) {
    return new URLSearchParams();
  }
  if (typeof URLSearchParams !== "undefined" && input instanceof URLSearchParams) {
    return input;
  }
  const sp = new URLSearchParams();
  for (const [key, value] of Object.entries(input)) {
    if (value != null && value !== "") {
      sp.set(key, String(value));
    }
  }
  return sp;
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  return Response.json(getTempDataResponse(searchParams));
}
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

const clubs = Array.from({ length: 15 }, (_, index) => {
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

const changes = ["up", "up", "same", "down", "up", "same", "down", "up", "same", "down", "up", "same", "down", "up", "same"];

const genders = ["male", "female"];

const ratings = Array.from({ length: 45 }, (_, index) => {
  const id = index + 1;
  const score = 2620 - id * 21;
  const matches = 24 + id * 2;
  const wins = Math.max(8, Math.floor(matches * (0.5 + ((45 - id) % 12) * 0.008)));
  const winRate = `${Math.round((wins / matches) * 100)}%`;

  return {
    id,
    player: `Игрок ${id} Иванов`,
    avatar: `https://picsum.photos/seed/avatar-${id}/120/120`,
    location: locations[index % locations.length],
    score,
    title: titles[index % titles.length],
    wins,
    matches,
    winRate,
    change: changes[index % changes.length],
    gender: genders[index % genders.length],
  };
});

const playerProfiles = ratings.map((item, index) => {
  const age = 22 + (index % 11);
  const birthYear = 2025 - age;

  return {
    id: item.id,
    fullName: item.player,
    shortName: item.player,
    countryCode: "RU",
    country: "Россия",
    city: item.location,
    age,
    birthYear,
    rankTitle: item.title,
    gender: item.gender,
    tournamentsCount: 18 + index,
    supportNotice:
      'Это платный контент, чтобы получить доступ перейдите по ссылке "Поддержать проект".',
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
            winRate: `${Math.min(97, 80 + index)}%`,
          },
          {
            system: "Всероссийский мужской",
            place: Math.max(1, 10 - index),
            points: 3000 + (14 - index) * 22,
            matches: 54 + index * 2,
            wins: 43 + index,
            winRate: `${Math.min(96, 78 + index)}%`,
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
            winRate: `${Math.min(92, 68 + index)}%`,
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
            winRate: `${Math.min(95, 73 + index)}%`,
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

export function handler(req, res) {
  if (req.method !== "GET") {
    res.status(405).end();
    return;
  }

  res.status(200).json({ clubs, ratings, playerProfiles });
}
export default handler;

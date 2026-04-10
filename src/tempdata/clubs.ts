export type ClubTempData = {
  id: string;
  name: string;
  country: string;
  city: string;
  address: string;
};

export const clubsTempData: ClubTempData[] = [
  {
    id: "club-1",
    name: "Billiard Lounge 1",
    country: "Россия",
    city: "Москва",
    address: "ул. Зеленая, 11",
  },
  {
    id: "club-2",
    name: "Royal Cue Club",
    country: "Беларусь",
    city: "Минск",
    address: "пр-т Победителей, 28",
  },
  {
    id: "club-3",
    name: "Ural Snooker Hall",
    country: "Россия",
    city: "Екатеринбург",
    address: "ул. Малышева, 74",
  },
  {
    id: "club-4",
    name: "Neva Billiard Arena",
    country: "Россия",
    city: "Санкт-Петербург",
    address: "Лиговский пр., 140",
  },
  {
    id: "club-5",
    name: "Siberia Pool Center",
    country: "Россия",
    city: "Новосибирск",
    address: "ул. Фрунзе, 88",
  },
];

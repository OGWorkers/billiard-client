export type Club = {
  id: string;
  name: string;
  city?: string;
};

export const clubToOrganizerSuggestion = (club: Club): string =>
  club.city ? `${club.name}, ${club.city}` : club.name;

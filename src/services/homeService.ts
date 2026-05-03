import { tournamentService } from "@/services/tournamentsService";
import { clubService } from "@/services/clubService";
import { ratingService } from "@/services/ratingService";
import { sponsorService } from "@/services/sponsorService";
import { advertisementService } from "@/services/advertisementService";
import type { TournamentListItem } from "@/types/tournament";
import type { ClubListItem } from "@/types/club";
import type { User } from "@/types/user";
import type { Sponsor } from "@/types/sponsor";
import type { AdvertisementBanner } from "@/types/advertisement";

const HOME_TOURNAMENTS_LIMIT = 3;
const HOME_CLUBS_LIMIT = 4;
const HOME_PLAYERS_LIMIT = 5;
const HOME_SPONSORS_LIMIT = 10;
const HOME_ADVERTISEMENTS_LIMIT = 5;

export type HomeDataState = {
  tournaments: TournamentListItem[];
  clubs: ClubListItem[];
  topPlayers: User[];
  sponsors: Sponsor[];
  featuredSponsors: Sponsor[];
  advertisementBanners: AdvertisementBanner[];
};

export type HomeErrorState = {
  tournaments: string | null;
  clubs: string | null;
  players: string | null;
  sponsors: string | null;
  featured: string | null;
  announcements: string | null;
};

export type HomeLoadingState = {
  tournaments: boolean;
  clubs: boolean;
  players: boolean;
  sponsors: boolean;
  featured: boolean;
  announcements: boolean;
};

export const initialHomeDataState: HomeDataState = {
  tournaments: [],
  clubs: [],
  topPlayers: [],
  sponsors: [],
  featuredSponsors: [],
  advertisementBanners: [],
};

export const initialHomeErrorState: HomeErrorState = {
  tournaments: null,
  clubs: null,
  players: null,
  sponsors: null,
  featured: null,
  announcements: null,
};

export const initialHomeLoadingState: HomeLoadingState = {
  tournaments: true,
  clubs: true,
  players: true,
  sponsors: true,
  featured: true,
  announcements: true,
};

export type HomePageLoadResult = {
  data: HomeDataState;
  errors: HomeErrorState;
};

class HomeService {
  async loadHomePageData(): Promise<HomePageLoadResult> {
    const [
      tournamentsResult,
      clubsResult,
      playersResult,
      sponsorsResult,
      featuredResult,
      announcementsResult,
    ] = await Promise.allSettled([
      tournamentService.getHomePageTournaments(HOME_TOURNAMENTS_LIMIT),
      clubService.getHomePageClubs(),
      ratingService.getTopRatedPlayers(),
      sponsorService.getHomePage(HOME_SPONSORS_LIMIT),
      sponsorService.getFeatured(),
      advertisementService.getHomePage(HOME_ADVERTISEMENTS_LIMIT),
    ]);

    const data: HomeDataState = {
      tournaments:
        tournamentsResult.status === "fulfilled"
          ? [...tournamentsResult.value]
              .sort((a, b) => b.id - a.id)
              .slice(0, HOME_TOURNAMENTS_LIMIT)
          : [],
      clubs:
        clubsResult.status === "fulfilled"
          ? [...clubsResult.value]
              .sort((a, b) => b.id - a.id)
              .slice(0, HOME_CLUBS_LIMIT)
          : [],
      topPlayers:
        playersResult.status === "fulfilled"
          ? playersResult.value.slice(0, HOME_PLAYERS_LIMIT)
          : [],
      sponsors: sponsorsResult.status === "fulfilled" ? sponsorsResult.value : [],
      featuredSponsors: featuredResult.status === "fulfilled" ? featuredResult.value : [],
      advertisementBanners:
        announcementsResult.status === "fulfilled" ? announcementsResult.value : [],
    };

    const errors: HomeErrorState = {
      tournaments:
        tournamentsResult.status === "rejected" ? "Не удалось загрузить турниры" : null,
      clubs: clubsResult.status === "rejected" ? "Не удалось загрузить клубы" : null,
      players: playersResult.status === "rejected" ? "Не удалось загрузить рейтинг" : null,
      sponsors: sponsorsResult.status === "rejected" ? "Не удалось загрузить спонсоров" : null,
      featured: featuredResult.status === "rejected" ? "Не удалось загрузить партнеров" : null,
      announcements:
        announcementsResult.status === "rejected"
          ? "Не удалось загрузить рекламные анонсы"
          : null,
    };

    return { data, errors };
  }

  async refreshTopPlayers(limit = HOME_PLAYERS_LIMIT): Promise<User[]> {
    const data = await ratingService.getTopRatedPlayers();
    return data.slice(0, limit);
  }
}

export const homeService = new HomeService();

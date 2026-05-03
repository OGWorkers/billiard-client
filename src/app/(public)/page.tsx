"use client";

import "./home.css";
import { useEffect, useState } from "react";
import HeroSection from "@/components/page/HeroSection";
import HomeAdvertisementsSection from "@/components/page/HomeAdvertisementsSection";
import HomeTournamentsSection from "@/components/page/HomeTournamentsSection";
import HomeClubsSection from "@/components/page/HomeClubsSection";
import HomeTopPlayersSection from "@/components/page/HomeTopPlayersSection";
import HomePartnersSection from "@/components/page/HomePartners";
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

export default function MainPage() {
  const [tournaments, setTournaments] = useState<TournamentListItem[]>([]);
  const [clubs, setClubs] = useState<ClubListItem[]>([]);
  const [topPlayers, setTopPlayers] = useState<User[]>([]);
  const [sponsors, setSponsors] = useState<Sponsor[]>([]);
  const [featuredSponsors, setFeaturedSponsors] = useState<Sponsor[]>([]);
  const [advertisementBanners, setAdvertisementBanners] = useState<AdvertisementBanner[]>([]);

  const [isLoadingTournaments, setIsLoadingTournaments] = useState(true);
  const [isLoadingClubs, setIsLoadingClubs] = useState(true);
  const [isLoadingPlayers, setIsLoadingPlayers] = useState(true);
  const [isLoadingSponsors, setIsLoadingSponsors] = useState(true);
  const [isLoadingFeatured, setIsLoadingFeatured] = useState(true);
  const [isLoadingAnnouncements, setIsLoadingAnnouncements] = useState(true);

  const [tournamentsError, setTournamentsError] = useState<string | null>(null);
  const [clubsError, setClubsError] = useState<string | null>(null);
  const [playersError, setPlayersError] = useState<string | null>(null);
  const [sponsorsError, setSponsorsError] = useState<string | null>(null);
  const [featuredError, setFeaturedError] = useState<string | null>(null);
  const [announcementsError, setAnnouncementsError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadHomeData() {
      setIsLoadingTournaments(true);
      setIsLoadingClubs(true);
      setIsLoadingPlayers(true);
      setIsLoadingSponsors(true);
      setIsLoadingFeatured(true);
      setIsLoadingAnnouncements(true);
      setTournamentsError(null);
      setClubsError(null);
      setPlayersError(null);
      setSponsorsError(null);
      setFeaturedError(null);
      setAnnouncementsError(null);

      const [
        tournamentsResult,
        clubsResult,
        playersResult,
        sponsorsResult,
        featuredResult,
        announcementsResult,
      ] = await Promise.allSettled([
        tournamentService.getHomePageTournaments(),
        clubService.getHomePageClubs(),
        ratingService.getTopRatedPlayers(),
        sponsorService.getHomePage(10),
        sponsorService.getFeatured(),
        advertisementService.getHomePage(5),
      ]);

      if (!active) return;

      if (tournamentsResult.status === "fulfilled") {
        const latestThree = [...tournamentsResult.value]
          .sort((a, b) => b.id - a.id)
          .slice(0, 3);
        setTournaments(latestThree);
      } else {
        setTournamentsError("Не удалось загрузить турниры");
      }

      if (clubsResult.status === "fulfilled") {
        const topClubs = [...clubsResult.value]
          .sort((a, b) => b.id - a.id)
          .slice(0, 4);
        setClubs(topClubs);
      } else {
        setClubsError("Не удалось загрузить клубы");
      }

      if (playersResult.status === "fulfilled") {
        setTopPlayers(playersResult.value.slice(0, 5));
      } else {
        setPlayersError("Не удалось загрузить рейтинг");
      }

      if (sponsorsResult.status === "fulfilled") {
        setSponsors(sponsorsResult.value);
      } else {
        setSponsorsError("Не удалось загрузить спонсоров");
      }

      if (featuredResult.status === "fulfilled") {
        setFeaturedSponsors(featuredResult.value);
      } else {
        setFeaturedError("Не удалось загрузить партнеров");
      }

      if (announcementsResult.status === "fulfilled") {
        setAdvertisementBanners(announcementsResult.value);
      } else {
        setAnnouncementsError("Не удалось загрузить рекламные анонсы");
      }

      setIsLoadingTournaments(false);
      setIsLoadingClubs(false);
      setIsLoadingPlayers(false);
      setIsLoadingSponsors(false);
      setIsLoadingFeatured(false);
      setIsLoadingAnnouncements(false);
    }

    void loadHomeData();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function refreshTopPlayers() {
      try {
        const data = await ratingService.getTopRatedPlayers();
        if (!cancelled) setTopPlayers(data.slice(0, 5));
      } catch {
        /* фоновое обновление блока «лучшие игроки» */
      }
    }

    const onVisibility = () => {
      if (document.visibilityState === "visible") void refreshTopPlayers();
    };

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return (
    <main className="home">
      <div className="home__wrap max-w w-full">
        <HeroSection />
        <div className="home-content">
          <HomeAdvertisementsSection
            banners={advertisementBanners}
            isLoading={isLoadingAnnouncements}
            error={announcementsError}
          />
          <HomeTournamentsSection
            tournaments={tournaments}
            sponsors={sponsors}
            isLoading={isLoadingTournaments}
            sponsorsLoading={isLoadingSponsors}
            error={tournamentsError}
            sponsorsError={sponsorsError}
          />
          <HomeClubsSection
            clubs={clubs}
            isLoading={isLoadingClubs}
            error={clubsError}
          />
          <HomeTopPlayersSection
            players={topPlayers}
            isLoading={isLoadingPlayers}
            error={playersError}
          />
          <HomePartnersSection
            sponsors={featuredSponsors}
            isLoading={isLoadingFeatured}
            error={featuredError}
          />
        </div>
      </div>
    </main>
  );
}

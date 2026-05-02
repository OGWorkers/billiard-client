"use client";

import "./home.css";
import { useEffect, useState } from "react";
import HeroSection from "@/components/page/HeroSection";
import HomeTournamentsSection from "@/components/page/HomeTournamentsSection";
import HomeClubsSection from "@/components/page/HomeClubsSection";
import HomeTopPlayersSection from "@/components/page/HomeTopPlayersSection";
import HomePartnersSection from "@/components/page/HomePartners";
import { tournamentService } from "@/services/tournamentsService";
import { clubService } from "@/services/clubService";
import { ratingService } from "@/services/ratingService";
import type { TournamentListItem } from "@/types/tournament";
import type { Club } from "@/types/club";
import type { User } from "@/types/user";

export default function MainPage() {
  const [tournaments, setTournaments] = useState<TournamentListItem[]>([]);
  const [clubs, setClubs] = useState<Club[]>([]);
  const [topPlayers, setTopPlayers] = useState<User[]>([]);

  const [isLoadingTournaments, setIsLoadingTournaments] = useState(true);
  const [isLoadingClubs, setIsLoadingClubs] = useState(true);
  const [isLoadingPlayers, setIsLoadingPlayers] = useState(true);

  const [tournamentsError, setTournamentsError] = useState<string | null>(null);
  const [clubsError, setClubsError] = useState<string | null>(null);
  const [playersError, setPlayersError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function loadHomeData() {
      setIsLoadingTournaments(true);
      setIsLoadingClubs(true);
      setIsLoadingPlayers(true);
      setTournamentsError(null);
      setClubsError(null);
      setPlayersError(null);

      const [tournamentsResult, clubsResult, playersResult] = await Promise.allSettled([
        tournamentService.getHomePageTournaments(),
        clubService.getHomePageClubs(),
        ratingService.getTopRatedPlayers(),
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

      setIsLoadingTournaments(false);
      setIsLoadingClubs(false);
      setIsLoadingPlayers(false);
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
          <HomeTournamentsSection
            tournaments={tournaments}
            isLoading={isLoadingTournaments}
            error={tournamentsError}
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
          <HomePartnersSection />
        </div>
      </div>
    </main>
  );
}

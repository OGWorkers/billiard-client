"use client";

import "./home.css";
import HeroSection from "@/components/page/HeroSection";
import HomeAdvertisementsSection from "@/components/page/HomeAdvertisementsSection";
import HomeTournamentsSection from "@/components/page/HomeTournamentsSection";
import HomeClubsSection from "@/components/page/HomeClubsSection";
import HomeTopPlayersSection from "@/components/page/HomeTopPlayersSection";
import HomePartnersSection from "@/components/page/HomePartners";
import { useHomePageData } from "@/hooks/useHomePageData";

export default function MainPage() {
  const { data, errors, loading } = useHomePageData();

  return (
    <main className="home">
      <div className="home__wrap max-w w-full">
        <HeroSection />
        <div className="home-content">
          <HomeAdvertisementsSection
            banners={data.advertisementBanners}
            isLoading={loading.announcements}
            error={errors.announcements}
          />
          <HomeTournamentsSection
            tournaments={data.tournaments}
            sponsors={data.sponsors}
            isLoading={loading.tournaments}
            sponsorsLoading={loading.sponsors}
            error={errors.tournaments}
            sponsorsError={errors.sponsors}
          />
          <HomeClubsSection
            clubs={data.clubs}
            isLoading={loading.clubs}
            error={errors.clubs}
          />
          <HomeTopPlayersSection
            players={data.topPlayers}
            isLoading={loading.players}
            error={errors.players}
          />
          <HomePartnersSection
            sponsors={data.featuredSponsors}
            isLoading={loading.featured}
            error={errors.featured}
          />
        </div>
      </div>
    </main>
  );
}

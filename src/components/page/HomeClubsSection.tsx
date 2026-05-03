"use client";

import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import ClubListCard from "@/components/club/ClubListCard";
import PrimaryArrowButton from "@/components/button/PrimaryArrowButton";
import type { ClubListItem } from "@/types/club";
import "@/app/(public)/club/clubs.css";

type HomeClubsSectionProps = {
  clubs: ClubListItem[];
  isLoading: boolean;
  error: string | null;
};

export default function HomeClubsSection({
  clubs,
  isLoading,
  error,
}: HomeClubsSectionProps) {
  return (
    <motion.section
      className="home-section home-section--clubs card-surface"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, ease: "easeOut", delay: 0.06 }}
      aria-labelledby="home-clubs-title"
    >
      <div className="home-section--clubs__background" aria-hidden="true">
        <div className="hero-section__felt-grid" />
        <div className="hero-section__radial-glow" />
      </div>

      <div className="home-section__content">
        <div className="home-section__head">
          <div>
            <p className="home-section__eyebrow">Площадки</p>
            <h2 id="home-clubs-title" className="home-section__title">
              Клубы
            </h2>
            <p className="home-section__lead">
              Выберите клуб для тренировок, рейтинговых матчей и участия в локальных турнирах.
            </p>
          </div>
          <PrimaryArrowButton
            text="Перейти в клубы"
            arrow={ArrowRight}
            href="/club"
            className="home-section__cta"
          />
        </div>

        {isLoading ? (
          <LoadingSkeleton lines={3} />
        ) : error ? (
          <p className="status-text status-text--error">{error}</p>
        ) : clubs.length === 0 ? (
          <p className="home-section__empty">Клубы пока не добавлены.</p>
        ) : (
          <div className="home-clubs-grid">
            {clubs.map((club) => (
              <ClubListCard key={club.id} club={club} hrefBasePath="/club" />
            ))}
          </div>
        )}
      </div>
    </motion.section>
  );
}

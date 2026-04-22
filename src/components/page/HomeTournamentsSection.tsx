"use client";

import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import LoadingSkeleton from "@/components/LoadingSkeleton";
import TournamentListCard from "@/components/card/TournamentListCard";
import PrimaryArrowButton from "@/components/button/PrimaryArrowButton";
import type { TournamentListItem } from "@/types/tournament";

type HomeTournamentsSectionProps = {
  tournaments: TournamentListItem[];
  isLoading: boolean;
  error: string | null;
};

export default function HomeTournamentsSection({
  tournaments,
  isLoading,
  error,
}: HomeTournamentsSectionProps) {
  return (
    <motion.section
      className="home-section home-section--tournaments card-surface"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      aria-labelledby="home-tournaments-title"
    >
      <div className="home-section__head">
        <div>
          <p className="home-section__eyebrow">Турнирный календарь</p>
          <h2 id="home-tournaments-title" className="home-section__title">
            Ближайшие турниры
          </h2>
          <p className="home-section__lead">
            Пять последних созданных турниров, доступных для регистрации и просмотра сетки.
          </p>
        </div>
        <PrimaryArrowButton
          text="Перейти в турниры"
          arrow={ArrowRight}
          href="/tournaments"
          className="home-section__cta"
          glowEffect
        />
      </div>

      {isLoading ? (
        <LoadingSkeleton lines={4} />
      ) : error ? (
        <p className="status-text status-text--error">{error}</p>
      ) : tournaments.length === 0 ? (
        <p className="home-section__empty">Турниры пока не опубликованы.</p>
      ) : (
        <TournamentListCard tournaments={tournaments} />
      )}
    </motion.section>
  );
}

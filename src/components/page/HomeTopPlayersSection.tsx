"use client";

import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import PlayerTable from "@/components/list/PlayerTable";
import PrimaryArrowButton from "@/components/button/PrimaryArrowButton";
import type { User } from "@/types/user";

type HomeTopPlayersSectionProps = {
  players: User[];
  isLoading: boolean;
  error: string | null;
};

export default function HomeTopPlayersSection({
  players,
  isLoading,
  error,
}: HomeTopPlayersSectionProps) {
  return (
    <motion.section
      className="home-section home-section--players card-surface"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, ease: "easeOut", delay: 0.12 }}
      aria-labelledby="home-top-players-title"
    >
      <div className="home-section__head">
        <div>
          <p className="home-section__eyebrow">Рейтинг</p>
          <h2 id="home-top-players-title" className="home-section__title">
            Лучшие игроки
          </h2>
          <p className="home-section__lead">
            Короткая сводка по лидерам рейтинга на текущий момент.
          </p>
        </div>
        <PrimaryArrowButton
          text="Перейти в рейтинг"
          arrow={ArrowRight}
          href="/rating"
          className="home-section__cta"
        />
      </div>

      {isLoading ? (
        <LoadingSkeleton lines={3} />
      ) : error ? (
        <p className="status-text status-text--error">{error}</p>
      ) : players.length === 0 ? (
        <p className="home-section__empty">Рейтинг пока пустой.</p>
      ) : (
        <div className="home-top-players player-table-scroll">
          <PlayerTable players={players} offset={0} hideChangeColumn />
        </div>
      )}
    </motion.section>
  );
}

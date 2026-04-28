"use client";

import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import TournamentListCard from "@/components/card/TournamentListCard";
import PrimaryArrowButton from "@/components/button/PrimaryArrowButton";
import "@/styles/components/HomeTournamentsSection.css";
import type { TournamentListItem } from "@/types/tournament";
import PrimaryIconButton from "../button/PrimaryIconButton";

type HomeTournamentsSectionProps = {
  tournaments: TournamentListItem[];
  isLoading: boolean;
  error: string | null;
};

const sponsors = [
  { name: "Иван Иванов", amount: 12500 },
  { name: "Алексей Петров", amount: 8000 },
  { name: "Дмитрий Соколо12312312", amount: 15000 },
  { name: "Ерлан Нуртаев", amount: 5000 },

  { name: "Андрей Смирнов", amount: 11000 },
  { name: "Максим Волков", amount: 6700 },
  { name: "Руслан Ахметов", amount: 1300 },
  { name: "Тимур Жумабаев", amount: 7600 },
  { name: "Павел Сидоров", amount: 8900 },
];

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
        />
      </div>

      <div className="home-section__content_tournaments">
  
        {/* ЛЕВЫЙ БЛОК */}
        <div className="home-section__support card-surface">
          <h2 className="support-title">Спонсоры</h2>

          <div className="support-list">
            {sponsors.map((sponsor, index) => (
              <div key={index} className="support-info">
                <p className="support-name">{sponsor.name}</p>
                <p className="support-amount">{sponsor.amount.toLocaleString()} ₸</p>
              </div>
            ))}
          </div>

          <PrimaryArrowButton
            text="Поддержать"
            arrow={ArrowRight}
            href="/support"
            className="home-section__cta"
          />
        </div>

        {/* ПРАВЫЙ БЛОК */}
        <div className="home-section__tournaments">
          {isLoading ? (
            <LoadingSkeleton lines={4} />
          ) : error ? (
            <p className="status-text status-text--error status-text--home">{error}</p>
          ) : tournaments.length === 0 ? (
            <p className="home-section__empty">Турниры пока не опубликованы.</p>
          ) : (
            <TournamentListCard tournaments={tournaments} />
          )}
        </div>
      </div>
    </motion.section>
  );
}

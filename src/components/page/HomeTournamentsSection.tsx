"use client";

import { motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import TournamentListCard from "@/components/card/TournamentListCard";
import PrimaryArrowButton from "@/components/button/PrimaryArrowButton";
import "@/styles/components/HomeTournamentsSection.css";
import type { Sponsor } from "@/types/sponsor";
import type { TournamentListItem } from "@/types/tournament";

type HomeTournamentsSectionProps = {
  tournaments: TournamentListItem[];
  sponsors: Sponsor[];
  isLoading: boolean;
  sponsorsLoading: boolean;
  error: string | null;
  sponsorsError: string | null;
};

function formatAmount(amount: number, currency: Sponsor["currency"]) {
  const locale = currency === "KZT" ? "kk-KZ" : "ru-RU";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function HomeTournamentsSection({
  tournaments,
  sponsors,
  isLoading,
  sponsorsLoading,
  error,
  sponsorsError,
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
            Последние турниры
          </h2>
          <p className="home-section__lead">
            Три последних созданных турнира, доступных для регистрации и просмотра сетки.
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
            {sponsorsLoading ? (
              <LoadingSkeleton lines={5} />
            ) : sponsorsError ? (
              <p className="status-text status-text--error status-text--home">{sponsorsError}</p>
            ) : sponsors.length === 0 ? (
              <p className="home-section__empty">Спонсоры пока не добавлены.</p>
            ) : (
              sponsors.map((sponsor) => (
                <div key={sponsor.id} className="support-info">
                  <p className="support-name">{sponsor.name}</p>
                  <p className="support-amount">{formatAmount(sponsor.amount, sponsor.currency)}</p>
                </div>
              ))
            )}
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

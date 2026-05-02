"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { HeartHandshake } from "lucide-react";
import type { Sponsor } from "@/types/sponsor";
import "@/styles/components/HomePartners.css";

type HomePartnersSectionProps = {
  sponsors: Sponsor[];
  isLoading?: boolean;
  error?: string | null;
};

function formatAmount(amount: number, currency: Sponsor["currency"]) {
  const locale = currency === "KZT" ? "kk-KZ" : "ru-RU";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export default function HomePartnersSection({
  sponsors,
  isLoading = false,
  error = null,
}: HomePartnersSectionProps) {
  return (
    <motion.section
      className="home-section home-section--partners"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, ease: "easeOut" }}
      aria-labelledby="home-partners-title"
    >
      <div className="home-section__head">
        <div>
          <p className="home-section__eyebrow">Партнерство</p>
          <h2 id="home-partners-title" className="home-section__title">
            Крупные спонсоры и партнеры
          </h2>
          <p className="home-section__lead">
            Отдельно показываем тех, кто внес самый заметный вклад в развитие платформы.
          </p>
        </div>
      </div>

      <div className="home-section__content">
        {isLoading ? (
          <p className="home-partners__state">Загрузка партнеров...</p>
        ) : error ? (
          <p className="home-partners__state home-partners__state--error">{error}</p>
        ) : sponsors.length === 0 ? (
          <p className="home-partners__state">Пока нет партнеров для отображения.</p>
        ) : (
          <div className="partners-grid">
            {sponsors.map((sponsor, index) => (
              <motion.div
                key={sponsor.id}
                className="partner-card"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.35, ease: "easeOut", delay: index * 0.06 }}
              >
                <div className="partner-card__icon">
                  <HeartHandshake size={24} />
                </div>
                <div className="partner-card__content">
                  <h3 className="partner-card__name">{sponsor.name}</h3>
                  <p className="partner-card__description">
                    Крупный вклад: {formatAmount(sponsor.amount, sponsor.currency)}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        <Link href="/support" className="home-partners__link">
          Смотреть всех спонсоров
        </Link>
      </div>
    </motion.section>
  );
}
"use client";

import { useEffect, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import LoadingSkeleton from "@/components/feedback/LoadingSkeleton";
import TournamentCoverPlaceholder from "@/components/tournament/TournamentCoverPlaceholder";
import { toApiAssetUrl } from "@/lib/apiAsset";
import type { AdvertisementBanner } from "@/types/advertisement";
import "@/styles/components/HomeAdvertisementsSection.css";

type HomeAdvertisementsSectionProps = {
  banners: AdvertisementBanner[];
  isLoading: boolean;
  error: string | null;
};

const SLIDE_INTERVAL_MS = 6500;

function isExternalHref(href: string): boolean {
  return /^https?:\/\//i.test(href);
}

function BannerAnchor({
  href,
  className,
  children,
}: {
  href: string;
  className: string;
  children: ReactNode;
}) {
  if (isExternalHref(href)) {
    return (
      <a href={href} className={className} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}

export default function HomeAdvertisementsSection({ banners, isLoading, error }: HomeAdvertisementsSectionProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  const safeActiveIndex = banners.length > 0 ? activeIndex % banners.length : 0;

  useEffect(() => {
    if (banners.length < 2) return;

    const timerId = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % banners.length);
    }, SLIDE_INTERVAL_MS);

    return () => {
      window.clearInterval(timerId);
    };
  }, [banners.length]);

  const activeBanner = useMemo(() => banners[safeActiveIndex], [safeActiveIndex, banners]);

  const toPrev = () => {
    setActiveIndex((prev) => {
      if (prev === 0) return banners.length - 1;
      return prev - 1;
    });
  };

  const toNext = () => {
    setActiveIndex((prev) => (prev + 1) % banners.length);
  };

  return (
    <motion.section
      className="home-section home-section--advertisements card-surface"
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.35, ease: "easeOut", delay: 0.04 }}
      aria-labelledby="home-advertisements-title"
    >
      <div className="home-section__head">
        <div>
          <p className="home-section__eyebrow">Анонсы</p>
          <h2 id="home-advertisements-title" className="home-section__title">
            Баннеры чемпионатов и партнеров
          </h2>
        </div>
      </div>

      {isLoading ? (
        <LoadingSkeleton lines={3} />
      ) : error ? (
        <p className="status-text status-text--error">{error}</p>
      ) : !activeBanner ? (
        <div className="home-advertisement-slider" aria-label="Реклама скоро появится">
          <div className="home-advertisement-slide home-advertisement-slide--placeholder" aria-hidden>
            <TournamentCoverPlaceholder
              variant="hero"
              className="home-advertisement-slide__placeholder-media"
            />
            <div className="home-advertisement-slide__overlay" />
            <div className="home-advertisement-slide__content">
              <h3 className="home-advertisement-slide__title">Ваш турнир может быть здесь</h3>
              <p className="home-advertisement-slide__subtitle">
                Рекламные размещения скоро появятся.
              </p>
            </div>
          </div>
        </div>
      ) : (
        <div className="home-advertisement-slider">
          <BannerAnchor href={activeBanner.href} className="home-advertisement-slide" key={activeBanner.id}>
            <Image
              className="home-advertisement-slide__image"
              src={toApiAssetUrl(activeBanner.imageUrl) || activeBanner.imageUrl}
              alt={activeBanner.title}
              width={1920}
              height={720}
              priority
              unoptimized
            />
            <div className="home-advertisement-slide__overlay" />
            <div className="home-advertisement-slide__content">
              <h3 className="home-advertisement-slide__title">{activeBanner.title}</h3>
              {activeBanner.subtitle ? (
                <p className="home-advertisement-slide__subtitle">{activeBanner.subtitle}</p>
              ) : null}
            </div>
          </BannerAnchor>

          {banners.length > 1 ? (
            <>
              <button
                type="button"
                className="home-advertisement-slider__control home-advertisement-slider__control--prev"
                onClick={toPrev}
                aria-label="Предыдущий баннер"
              >
                <ArrowLeft size={18} />
              </button>
              <button
                type="button"
                className="home-advertisement-slider__control home-advertisement-slider__control--next"
                onClick={toNext}
                aria-label="Следующий баннер"
              >
                <ArrowRight size={18} />
              </button>

              <div className="home-advertisement-slider__dots" role="tablist" aria-label="Навигация баннеров">
                {banners.map((item, index) => (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    className={`home-advertisement-slider__dot ${index === safeActiveIndex ? "is-active" : ""}`}
                    aria-selected={index === safeActiveIndex}
                    aria-label={`Баннер ${index + 1}`}
                    onClick={() => setActiveIndex(index)}
                  />
                ))}
              </div>
            </>
          ) : null}
        </div>
      )}
    </motion.section>
  );
}

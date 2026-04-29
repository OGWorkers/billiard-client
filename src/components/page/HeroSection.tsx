"use client";
import { useState, useEffect } from "react";
import { Trophy, ArrowRight, ChevronRight } from "lucide-react";
import { statsService } from "@/services/statsService";
import { StatsResponse } from "@/types/stats";
import PrimaryIconArrowButton from "../button/PrimaryIconArrowButton";
import { useRouter } from "next/navigation";
import SecondaryArrowButton from "../button/SecondaryArrowButton";

const DISCIPLINES = ["Пул", "Снукер", "Русский бильярд"];

export default function HeroSection() {
  const [currentDisc, setCurrentDisc] = useState(0);
  const [statsData, setStatsData] = useState<StatsResponse>();
  const router = useRouter();

  // Интервал смены дисциплин
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentDisc((prev) => (prev + 1) % DISCIPLINES.length);
    }, 4000);
    return () => clearInterval(interval);
  }, []);

  // Загрузка статистики
  useEffect(() => {
    let isMounted = true;

    async function fetchData() {
      try {
        const data = await statsService.getStats();
        if (isMounted) {
          setStatsData(data);
        }
      } catch (error) {
        console.error("Failed to load hero stats:", error);
      }
    }

    fetchData();

    return () => {
      isMounted = false;
    };
  }, []);

  const stats = [
    { value: statsData?.users, label: "Зарегистрированных игроков" },
    { value: statsData?.clubs, label: "Активных клубов" },
    { value: statsData?.tournaments, label: "Турниров в 2026 году" },
  ];

  return (
    <section className="hero-section">
      <div className="hero-section__background">
        <div className="hero-section__felt-grid" />
        <div className="hero-section__radial-glow" />
      </div>
      <div className="hero-section__container">
        <div className="hero-section__content">
          <div className="hero-section__federation-badge">
            <span className="hero-section__federation-badge-dot"></span>
            <span className="hero-section__federation-badge-text">
              Бильярдное игровое сообщество
            </span>
          </div>

          <h1 className="hero-section__title">Здесь начинается</h1>
          <div className="hero-section__discipline-wrapper">
            <span
              key={`disc-${currentDisc}`}
              className="hero-section__discipline-value"
            >
              {DISCIPLINES[currentDisc]}
            </span>
          </div>
          <p className="hero-section__description">
            Рейтинги, турниры, клубы и игроки — платформа, где строится
            современная экосистема бильярда и формируется спортивная история
            каждого участника.
          </p>

          <div className="hero-section__actions">
            <PrimaryIconArrowButton
              text="Смотреть рейтинг"
              onClick={() => router.push("/rating")}
              icon={Trophy}
              arrow={ArrowRight}
              glowEffect={true}
            />
            <SecondaryArrowButton
              text="Предстоящие турниры"
              onClick={() => router.push("/tournaments")}
              arrow={ChevronRight}
            />
          </div>

          <div className="hero-section__stats">
            {stats.map((stat) => (
              <div
                key={`hero-stat-${stat.label?.replace(/\s+/g, "-")?.toLowerCase()}`}
                className="hero-section__stat"
              >
                <div className="hero-section__stat-value">{stat.value}</div>
                <div className="hero-section__stat-label">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="hero-section__rack-decoration">
        <div className="hero-section__rack-grid">
          {[
            { top: "10%", left: "50%" },
            { top: "28%", left: "35%" },
            { top: "28%", left: "65%" },
            { top: "46%", left: "20%" },
            { top: "46%", left: "50%" },
            { top: "46%", left: "80%" },
            { top: "64%", left: "7%" },
            { top: "64%", left: "35%" },
            { top: "64%", left: "65%" },
            { top: "64%", left: "93%" },
            { top: "82%", left: "0%" },
            { top: "82%", left: "22%" },
            { top: "82%", left: "50%" },
            { top: "82%", left: "78%" },
            { top: "82%", left: "100%" },
          ].map((pos, i) => (
            <div
              key={`rack-dot-${i}`}
              className="hero-section__rack-dot"
              style={{
                top: pos.top,
                left: pos.left,
                background:
                  i === 0
                    ? "#f59e0b"
                    : i % 3 === 0
                      ? "#16a34a"
                      : i % 3 === 1
                        ? "#dc2626"
                        : "#2563eb",
                boxShadow: "0 4px 12px rgba(0,0,0,0.5)",
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
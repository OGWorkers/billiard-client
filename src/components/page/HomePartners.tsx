"use client";

import { motion } from "motion/react";
import { Building2, Users, Handshake } from "lucide-react";
import "@/styles/components/HomePartners.css";

const partners = [
  {
    name: "GOOD CLUB",
    description: "Официальный партнер турниров",
    icon: Building2,
    status: "active"
  },
  {
    name: "Night Club", 
    description: "Партнер соревнований",
    icon: Users,
    status: "active"
  },
  {
    name: "BILLARD TRAVEL",
    description: "Туристический партнер",
    icon: Handshake,
    status: "active"
  }
];

export default function HomePartnersSection() {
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
            Наши партнеры
          </h2>
          <p className="home-section__lead">
            Компании и организации, которые поддерживают развитие бильярдного спорта.
          </p>
        </div>
      </div>

      <div className="home-section__content">
        <div className="home-clubs-grid">
          {partners.map((partner, index) => {
            const Icon = partner.icon;
            return (
              <motion.div
                key={index}
                className="partner-card"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ 
                  duration: 0.35, 
                  ease: "easeOut", 
                  delay: index * 0.1 
                }}
              >
                <div className="partner-card__icon">
                  <Icon size={24} />
                </div>
                <div className="partner-card__content">
                  <h3 className="partner-card__name">{partner.name}</h3>
                  <p className="partner-card__description">{partner.description}</p>
                </div>
                <div className="partner-card__status">
                  <span className={`partner-status partner-status--${partner.status}`}>
                    {partner.status === 'active' ? 'Активен' : 'Неактивен'}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </motion.section>
  );
}
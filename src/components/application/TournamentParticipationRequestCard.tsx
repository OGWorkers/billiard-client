import { useState } from "react";
import PrimaryButton from "@/components/button/PrimaryButton";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import { Check, ChevronDown, Mail, MapPin, Phone } from "lucide-react";
import "@/styles/application/cards.css";

type TournamentParticipationRequestCardProps = {
  applicantName: string;
  tournamentName: string;
  formData: {
    birthDate: string;
    email: string;
    phone: string;
    country: string;
    city: string;
    gender: string;
    description: string;
  };
};

export default function TournamentParticipationRequestCard({
  applicantName,
  formData,
}: TournamentParticipationRequestCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [status, setStatus] = useState<'pending' | 'approved' | 'rejected'>('pending');

  // const handleApprove = () => {
  //   setStatus('approved');
  // };

  // const handleReject = () => {
  //   setStatus('rejected');
  // };
  const detailedDescription =
    "Я занимаюсь бильярдом несколько лет и регулярно выступаю на локальных турнирах. Хочу принять участие в этом турнире, чтобы получить больше соревновательной практики. К каждой игре подхожу ответственно и заранее готовлюсь к матчам. Для меня важно соблюдать правила, регламент и спортивную этику на площадке. Также я стремлюсь показать стабильный уровень игры в течение всего турнира. При необходимости готов оперативно предоставить дополнительные данные для подтверждения заявки. Буду благодарен за возможность участвовать и представить себя достойно.";
  const avatarFallback =
    applicantName
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase())
      .join("") || "U";

  return (
    <article className="application-card">
      <button
        type="button"
        className="application-card__toggle"
        onClick={() => setExpanded((prev) => !prev)}
        aria-expanded={expanded}
      >
        <div className="application-card__identity">
          <span className="application-card__avatar" aria-hidden="true">
            {avatarFallback}
          </span>
          <span className="application-card__identity-content">
            <p className="application-card__eyebrow">Заявка на участие в турнире</p>
            <p className="application-card__name">{applicantName}</p>
          </span>
        </div>
        <div className="application-card__right-section">
          <span
            className={`application-card__status-chip ${
              status === 'approved'
                ? 'application-card__status-chip--approved'
                : status === 'rejected'
                ? 'application-card__status-chip--rejected'
                : 'application-card__status-chip--pending'
            }`}
          >
            {status === 'approved' ? 'Одобрено' : status === 'rejected' ? 'Отказано' : 'Ожидание'}
          </span>
          <ChevronDown
            size={18}
            className={`application-card__toggle-icon ${expanded ? 'is-open' : ''}`}
          />
        </div>
      </button>

      <div className={`application-card__expand ${expanded ? "is-open" : ""}`}>
        <section className="application-card__section">
          <h4 className="application-card__section-title">Основное</h4>
          <div className="application-card__grid">
            <div className="application-card__row">
              <span className="application-card__label">Дата рождения</span>
              <span className="application-card__value">{formData.birthDate}</span>
            </div>
            <div className="application-card__row">
              <span className="application-card__label">Пол</span>
              <span className="application-card__value">{formData.gender}</span>
            </div>
          </div>
        </section>

        <section className="application-card__section">
          <h4 className="application-card__section-title">Контакты</h4>
          <div className="application-card__grid">
            <div className="application-card__row">
              <span className="application-card__label">
                <Mail size={14} aria-hidden="true" />
                Почта
              </span>
              <span className="application-card__value">{formData.email}</span>
            </div>
            <div className="application-card__row">
              <span className="application-card__label">
                <Phone size={14} aria-hidden="true" />
                Телефон
              </span>
              <span className="application-card__value">{formData.phone}</span>
            </div>
          </div>
        </section>

        <section className="application-card__section">
          <h4 className="application-card__section-title">Локация</h4>
          <div className="application-card__grid">
            <div className="application-card__row">
              <span className="application-card__label">Страна</span>
              <span className="application-card__value">{formData.country}</span>
            </div>
            <div className="application-card__row">
              <span className="application-card__label">
                <MapPin size={14} aria-hidden="true" />
                Город
              </span>
              <span className="application-card__value">{formData.city}</span>
            </div>
          </div>
        </section>

        <section className="application-card__section">
          <h4 className="application-card__section-title">Описание</h4>
          <div className="application-card__description-box">
            <p className="application-card__description">{detailedDescription}</p>
          </div>
        </section>

        <div className="application-card__status">
          {status === 'pending' && (
            <span className="application-card__status-text application-card__status-text--pending">
              Ожидает рассмотрения
            </span>
          )}
          {status === 'approved' && (
            <span className="application-card__status-text application-card__status-text--approved">
              Одобрено
            </span>
          )}
          {status === 'rejected' && (
            <span className="application-card__status-text application-card__status-text--rejected">
              Отказано
            </span>
          )}
        </div>
        
        <div className="application-card__actions">
          <PrimaryButton
            text="Отказать"
            className="application-card__button application-card__button--decline"
            onClick={() => setStatus('rejected')}
          />
          <PrimaryIconButton
            text="Подтвердить"
            icon={Check}
            className="application-card__button application-card__button--approve"
            onClick={() => setStatus('approved')}
          />
        </div>
      </div>
    </article>
  );
}

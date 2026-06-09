"use client";

import { Mail, MapPin, MessageCircle, Phone, ChevronDown } from "lucide-react";
import "./contact.css";
import AppBreadcrumbs from "@/components/layout/AppBreadcrumbs";
import { useSiteContactInfo } from "@/hooks/useSiteContactInfo";
import { buildTelHref, displayOrFallback } from "@/services/siteContactService";
import "@/styles/layout/AppSectionBand.css";
import "@/styles/buttons/PrimaryButton.css";
import "@/styles/forms/Input.css";

// type ContactFormState = {
//   name: string;
//   email: string;
//   subject: string;
//   message: string;
// };

// type ContactFormErrors = Partial<Record<keyof ContactFormState, string>>;

// const INITIAL_FORM: ContactFormState = {
//   name: "",
//   email: "",
//   subject: "",
//   message: "",
// };

const FAQ_ITEMS = [
  {
    question: "Как быстро вы отвечаете на обращения?",
    answer:
      "Обычно мы отвечаем в рабочее время в течение 1-2 часов. В нерабочее время — до следующего дня.",
  },
  {
    question: "Можно ли связаться по вопросам турниров напрямую?",
    answer:
      "Да, напишите в Telegram или на email, указав название турнира и краткое описание запроса — это ускорит обработку.",
  },
  {
    question: "Куда писать по вопросам аккаунта?",
    answer:
      "Для вопросов профиля, безопасности и восстановления доступа напишите нам в Telegram или на email.",
  },
  {
    question: "Вы консультируете клубы по размещению на платформе?",
    answer:
      "Да, напишите нам удобным способом, и менеджер свяжется с вами для обсуждения условий.",
  },
];

export default function ContactPage() {
  const { settings, loading } = useSiteContactInfo();

  const telegramUrl = settings.telegramUrl?.trim();
  const whatsappUrl = settings.whatsappUrl?.trim();
  const phone = settings.phone?.trim();
  const email = settings.email?.trim();
  const address = settings.address?.trim();

  return (
      <main className="page-shell contact-page">
        <div className="page-shell__wrap max-w w-full">
          <section className="app-section-band contact-page__band">
            <div className="app-section-band__bg" />
            <div className="app-section-band__container contact-page__band-container">
              <AppBreadcrumbs
                className="contact-page__breadcrumbs"
                ariaLabel="Навигация по контактам"
              />
              <div className="app-section-band__content">
                <div className="app-section-band__content-text">
                  <span className="app-section-band__subtitle">
                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-message-circle" aria-hidden="true">
                      <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"></path>
                      <path d="M8 12V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v8"></path>
                      <path d="M18 12v4a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-4"></path>
                      <path d="m12 8 4 4"></path>
                    </svg>
                    Поддержка
                  </span>
                  <span className="app-section-band__title">Связаться с нами</span>
                  <p>Если у вас есть вопросы по турнирам, клубам или аккаунту — напишите нам удобным способом.</p>
                </div>
              </div>
            </div>
          </section>

      <section className="contact-page__grid">
        <article className="contact-card card-surface" aria-label="Контактная информация">
          <h2>Свяжитесь с нами</h2>
          <p className="contact-card__text">
            Мы на связи в мессенджерах и по email. Выберите любой удобный канал.
          </p>

          <div className="contact-card__messengers">
            {telegramUrl ? (
              <a
                href={telegramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="custom-button primary-button"
              >
                <MessageCircle size={20} />
                Telegram
              </a>
            ) : null}
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="custom-button primary-button"
              >
                <MessageCircle size={20} />
                WhatsApp
              </a>
            ) : null}
          </div>

          <ul className="contact-card__list">
            <li>
              <Phone size={16} aria-hidden />
              {phone ? (
                <a href={`tel:${buildTelHref(phone)}`}>{phone}</a>
              ) : (
                <span>{loading ? "Загрузка..." : "Телефон не указан"}</span>
              )}
            </li>
            <li>
              <Mail size={16} aria-hidden />
              {email ? (
                <a href={`mailto:${email}`}>{email}</a>
              ) : (
                <span>{loading ? "Загрузка..." : "Email не указан"}</span>
              )}
            </li>
            <li>
              <MapPin size={16} aria-hidden />
              <span>
                {loading && !address ? "Загрузка..." : displayOrFallback(address, "Адрес не указан")}
              </span>
            </li>
          </ul>
        </article>

        <section className="contact-faq card-surface" aria-label="Частые вопросы">
          <h2>Часто задаваемые вопросы</h2>
          <div className="contact-faq__list">
            {FAQ_ITEMS.map((item) => (
              <details key={item.question} className="contact-faq__item">
                <summary>
                  {item.question}
                  <ChevronDown size={16} className="contact-faq__icon" />
                </summary>
                <p>{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      </section>
    </div>
  </main>
  );
}

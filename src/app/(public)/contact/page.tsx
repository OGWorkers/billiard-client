"use client";

import { FormEvent, useMemo, useState } from "react";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone, ChevronDown } from "lucide-react";
import "./contact.css";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import AppSectionBand from "@/components/layout/AppSectionBand";
import AppBreadcrumbs from "@/components/layout/AppBreadcrumbs";
import "@/styles/layout/AppSectionBand.css";
import "@/styles/buttons/PrimaryButton.css";

type ContactFormState = {
  name: string;
  email: string;
  subject: string;
  message: string;
};

type ContactFormErrors = Partial<Record<keyof ContactFormState, string>>;

const INITIAL_FORM: ContactFormState = {
  name: "",
  email: "",
  subject: "",
  message: "",
};

const FAQ_ITEMS = [
  {
    question: "Как быстро вы отвечаете на обращения?",
    answer:
      "Обычно мы отвечаем в рабочее время в течение 1-2 часов. В нерабочее время — до следующего дня.",
  },
  {
    question: "Можно ли связаться по вопросам турниров напрямую?",
    answer:
      "Да, укажите в теме письма ID турнира и коротко опишите запрос — это ускорит обработку.",
  },
  {
    question: "Куда писать по вопросам аккаунта?",
    answer:
      "Для вопросов профиля, безопасности и восстановления доступа используйте эту форму или Telegram.",
  },
  {
    question: "Вы консультируете клубы по размещению на платформе?",
    answer:
      "Да, оставьте контакты в форме, и менеджер свяжется с вами для обсуждения условий.",
  },
];

function isValidEmail(value: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

export default function ContactPage() {
  const [form, setForm] = useState<ContactFormState>(INITIAL_FORM);
  const [errors, setErrors] = useState<ContactFormErrors>({});
  const [isSubmitted, setIsSubmitted] = useState(false);

  const messageLength = useMemo(() => form.message.trim().length, [form.message]);

  const handleFieldChange = (field: keyof ContactFormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => {
      if (!prev[field]) return prev;
      const next = { ...prev };
      delete next[field];
      return next;
    });
    setIsSubmitted(false);
  };

  const validateForm = () => {
    const nextErrors: ContactFormErrors = {};

    if (!form.name.trim()) {
      nextErrors.name = "Введите ваше имя.";
    }

    if (!form.email.trim()) {
      nextErrors.email = "Введите email.";
    } else if (!isValidEmail(form.email.trim())) {
      nextErrors.email = "Введите корректный email.";
    }

    if (!form.subject.trim()) {
      nextErrors.subject = "Укажите тему обращения.";
    }

    if (!form.message.trim()) {
      nextErrors.message = "Введите сообщение.";
    } else if (form.message.trim().length < 20) {
      nextErrors.message = "Сообщение должно содержать минимум 20 символов.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!validateForm()) {
      return;
    }

    console.log("Contact form submit:", {
      name: form.name.trim(),
      email: form.email.trim(),
      subject: form.subject.trim(),
      message: form.message.trim(),
    });

    setForm(INITIAL_FORM);
    setErrors({});
    setIsSubmitted(true);
  };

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
          <div className="contact-page__hero">
            <div className="contact-page__hero-copy">
              <span className="app-section-band__subtitle">Поддержка</span>
              <h1 className="contact-page__title">Связаться с нами</h1>
              <p className="contact-page__lead">
                Если у вас есть вопросы по турнирам, клубам или аккаунту — напишите
                нам удобным способом.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="contact-form card-surface" aria-label="Форма обратной связи">
        <h2>Отправить сообщение</h2>
        <form onSubmit={handleSubmit} noValidate>
          <label className="contact-field">
            <span>Имя</span>
            <input
              type="text"
              value={form.name}
              onChange={(event) => handleFieldChange("name", event.target.value)}
              placeholder="Ваше имя"
              autoComplete="name"
            />
            {errors.name ? <small className="contact-field__error">{errors.name}</small> : null}
          </label>

          <label className="contact-field">
            <span>Email</span>
            <input
              type="email"
              value={form.email}
              onChange={(event) => handleFieldChange("email", event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
            />
            {errors.email ? <small className="contact-field__error">{errors.email}</small> : null}
          </label>

          <label className="contact-field">
            <span>Тема</span>
            <input
              type="text"
              value={form.subject}
              onChange={(event) => handleFieldChange("subject", event.target.value)}
              placeholder="Тема обращения"
            />
            {errors.subject ? <small className="contact-field__error">{errors.subject}</small> : null}
          </label>

          <label className="contact-field">
            <span>Сообщение</span>
            <textarea
              value={form.message}
              onChange={(event) => handleFieldChange("message", event.target.value)}
              placeholder="Опишите ваш вопрос"
              rows={6}
            />
            <div className="contact-field__meta">
              <small>Минимум 20 символов</small>
              <small>{messageLength}/20</small>
            </div>
            {errors.message ? <small className="contact-field__error">{errors.message}</small> : null}
          </label>

          <PrimaryIconButton
            text="Отправить"
            icon={MessageCircle} 
          />

          {isSubmitted ? (
            <p className="contact-form__success">
              Сообщение отправлено. API можно подключить на следующем шаге.
            </p>
          ) : null}
        </form>
      </section>

      <div className="contact-or-divider">
        <span>ИЛИ!</span>
      </div>

      <section className="contact-page__grid">
        <article className="contact-card card-surface" aria-label="Контактная информация">
          <h2>Свяжитесь с нами</h2>
          <p className="contact-card__text">
            Мы на связи в мессенджерах и по email. Выберите любой удобный канал.
          </p>

          <div className="contact-card__messengers">
            <a
              href="https://t.me/billiard_support"
              target="_blank"
              rel="noopener noreferrer"
              className="custom-button primary-button"
            >
              <MessageCircle size={20} />
              Telegram
            </a>
            <a
              href="https://wa.me/77000000000"
              target="_blank"
              rel="noopener noreferrer"
              className="custom-button primary-button"
            >
              <MessageCircle size={20} />
              WhatsApp
            </a>
          </div>

          <ul className="contact-card__list">
            <li>
              <Phone size={16} aria-hidden />
              <a href="tel:+77000000000">+7 (700) 000-00-00</a>
            </li>
            <li>
              <Mail size={16} aria-hidden />
              <a href="mailto:support@billiard.kz">support@billiard.kz</a>
            </li>
            <li>
              <MapPin size={16} aria-hidden />
              <span>Алматы, ул. Абая 150/230, офис 5</span>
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

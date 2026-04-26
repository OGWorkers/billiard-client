"use client";

import { FormEvent, useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, Phone, ChevronDown, User, Edit } from "lucide-react";
import "./contact.css";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import AppSectionBand from "@/components/layout/AppSectionBand";
import AppBreadcrumbs from "@/components/layout/AppBreadcrumbs";
import Input from "@/components/form/InputComponent";
import { useToast } from "@/components/toast/ToastProvider";
import "@/styles/layout/AppSectionBand.css";
import "@/styles/buttons/PrimaryButton.css";
import "@/styles/forms/Input.css";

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
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [submitAttempted, setSubmitAttempted] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const messageLength = useMemo(() => message.trim().length, [message]);

  const invalid = useMemo(() => ({
    name: !name.trim(),
    email: !email.trim() || !isValidEmail(email.trim()),
    subject: !subject.trim(),
    message: !message.trim() || message.trim().length < 20
  }), [name, email, subject, message]);

  const show = submitAttempted;

  function getValidationMessage(): string {
    if (!name.trim()) return "Введите ваше имя.";
    if (!email.trim()) return "Введите email.";
    if (!isValidEmail(email.trim())) return "Введите корректный email.";
    if (!subject.trim()) return "Укажите тему обращения.";
    if (!message.trim()) return "Введите сообщение.";
    if (message.trim().length < 20) return "Минимум 20 символов в сообщении.";
    return "Проверьте заполнение формы.";
  }

  async function handleSubmit() {
    setSubmitAttempted(true);
    if (Object.values(invalid).some(Boolean)) {
      const message = getValidationMessage();
      setValidationError(message);
      showToast({
        title: "Ошибка валидации",
        message: message,
        variant: "error"
      });
      return;
    }
    setValidationError(null);

    console.log("Contact form submit:", {
      name: name.trim(),
      email: email.trim(),
      subject: subject.trim(),
      message: message.trim(),
    });

    setName("");
    setEmail("");
    setSubject("");
    setMessage("");
    setSubmitAttempted(false);
    
    showToast({
      title: "Сообщение отправлено",
      message: "Ваше сообщение успешно отправлено. Мы свяжемся с вами в ближайшее время.",
      variant: "success"
    });
  }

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

      <section className="contact-form card-surface" aria-label="Форма обратной связи">
        <h2>Отправить сообщение</h2>
        <form>
          <label className="contact-field">
            <Input
              label="Имя"
              required
              value={name}
              onChange={setName}
              placeholder="Ваше имя"
              invalid={show && invalid.name}
              leadingIcon={<User size={14} />}
            />
          </label>

          <label className="contact-field">
            <Input
              label="Email"
              required
              type="email"
              value={email}
              onChange={setEmail}
              placeholder="you@example.com"
              invalid={show && invalid.email}
              leadingIcon={<Mail size={14} />}
            />
          </label>

          <label className="contact-field">
            <Input
              label="Тема"
              required
              value={subject}
              onChange={setSubject}
              placeholder="Тема обращения"
              invalid={show && invalid.subject}
              leadingIcon={<Edit size={14} />}
            />
          </label>

          <label className={`contact-field contact-field--textarea ${show && invalid.message ? "contact-field--invalid" : ""}`}>
            <span className="app-input__label">
              Сообщение
              <span className="app-input__label-star" aria-hidden="true">
                *
              </span>
            </span>
            <div className="contact-field__textarea-wrap">
              <Edit size={14} />
              <textarea
                value={message}
                placeholder="Опишите ваш вопрос"
                onChange={(event) => setMessage(event.target.value)}
                className={show && invalid.message ? "contact-field__control--invalid" : ""}
                rows={6}
              />
            </div>
            <div className="contact-field__meta">
              <small>Минимум 20 символов</small>
              <small>{messageLength}/20</small>
            </div>
          </label>

          {validationError ? (
            <div className="auth-alert auth-alert--error" role="alert">
              {validationError}
            </div>
          ) : null}

          <PrimaryIconButton
            text="Отправить"
            onClick={handleSubmit}
            icon={MessageCircle}
          />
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

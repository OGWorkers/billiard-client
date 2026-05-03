"use client";

import "./profileContactsCard.css";

import { Mail, Phone, Users } from "lucide-react";
import type { UserMeSettings } from "@/types/user";
import ProfileContactSwitch from "./ProfileContactSwitch";

type Field = "showEmail" | "showPhoneNumber";

type Props = {
  settings: UserMeSettings | null;
  privacySaving: Field | null;
  onToggle: (field: Field, checked: boolean) => void;
  loadError?: string | null;
};

export default function ProfileContactsVisibilityCard({
  settings,
  privacySaving,
  onToggle,
  loadError = null,
}: Props) {
  if (!settings) {
    if (loadError) {
      return (
        <article className="profile-contacts-card profile-update-page__settings-card">
          <div className="auth-alert auth-alert--error" role="alert">
            {loadError}
          </div>
        </article>
      );
    }
    return (
      <article className="profile-contacts-card profile-update-page__settings-card">
        <p className="profile-contacts-card__loading">Загрузка контактов…</p>
      </article>
    );
  }

  const emailTrim = settings.email?.trim() ?? "";
  const phoneTrim = settings.phone?.trim() ?? "";

  const previewEmail =
    settings.showEmail && emailTrim.length > 0 ? emailTrim : null;
  const previewPhone =
    settings.showPhoneNumber && phoneTrim.length > 0 ? phoneTrim : null;
  const previewEmpty = previewEmail === null && previewPhone === null;

  return (
    <article className="profile-contacts-card profile-update-page__settings-card">
      <header className="profile-contacts-card__head">
        <h2 className="profile-update-page__card-title">Контакты профиля</h2>
        <p className="profile-update-page__card-subtitle">
          Выберите, какие данные будут видны другим пользователям
        </p>
      </header>

      <div className="profile-contacts-card__rows">
        <div className="profile-contact-row">
          <div className="profile-contact-row__info">
            <Mail
              className="profile-contact-row__icon"
              size={20}
              strokeWidth={1.75}
              aria-hidden
            />
            <div className="profile-contact-row__text">
              <span className="profile-contact-row__label">Email</span>
              <span
                className={
                  settings.showEmail
                    ? "profile-contact-row__value"
                    : "profile-contact-row__value profile-contact-row__value--hidden"
                }
              >
                {settings.showEmail ? emailTrim || "—" : "Скрыт"}
              </span>
            </div>
          </div>
          <ProfileContactSwitch
            checked={settings.showEmail}
            disabled={privacySaving !== null && privacySaving !== "showEmail"}
            ariaLabel="Показывать email в профиле"
            onCheckedChange={(next) => onToggle("showEmail", next)}
          />
        </div>

        <div className="profile-contact-row">
          <div className="profile-contact-row__info">
            <Phone
              className="profile-contact-row__icon"
              size={20}
              strokeWidth={1.75}
              aria-hidden
            />
            <div className="profile-contact-row__text">
              <span className="profile-contact-row__label">Телефон</span>
              <span
                className={
                  settings.showPhoneNumber
                    ? "profile-contact-row__value"
                    : "profile-contact-row__value profile-contact-row__value--hidden"
                }
              >
                {settings.showPhoneNumber ? phoneTrim || "—" : "Скрыт"}
              </span>
            </div>
          </div>
          <ProfileContactSwitch
            checked={settings.showPhoneNumber}
            disabled={privacySaving !== null && privacySaving !== "showPhoneNumber"}
            ariaLabel="Показывать телефон в профиле"
            onCheckedChange={(next) => onToggle("showPhoneNumber", next)}
          />
        </div>
      </div>

      <div className="profile-contacts-card__preview" aria-live="polite">
        <div className="profile-contacts-card__preview-head">
          <Users className="profile-contacts-card__preview-icon" strokeWidth={1.6} aria-hidden />
          <span>Как это видят другие</span>
        </div>
        {previewEmpty ? (
          <p className="profile-contacts-card__preview-empty">Контакты в профиле не показываются</p>
        ) : (
          <ul className="profile-contacts-card__preview-list">
            {previewEmail ? (
              <li>
                <span className="profile-contacts-card__preview-kind">Email</span>
                <span className="profile-contacts-card__preview-val">{previewEmail}</span>
              </li>
            ) : null}
            {previewPhone ? (
              <li>
                <span className="profile-contacts-card__preview-kind">Телефон</span>
                <span className="profile-contacts-card__preview-val">{previewPhone}</span>
              </li>
            ) : null}
          </ul>
        )}
      </div>
    </article>
  );
}

"use client";

import { useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import {
  BILLIARD_TYPE_OPTIONS,
  DISCIPLINES_BY_BILLIARD_TYPE,
  TOURNAMENT_CATEGORY_OPTIONS,
  TOURNAMENT_FORMAT_OPTIONS,
  type BilliardTypeOption,
} from "@/lib/tournaments/tournament-form-options";
import type { Tournament } from "@/types/tournaments";

import "./create-tournament-modal.css";

type CreateTournamentModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onCreated: (tournament: Tournament) => void;
};

type TournamentForm = {
  title: string;
  format: string;
  category: string;
  billiardType: string;
  discipline: string;
  organizer: string;
  address: string;
  city: string;
  club: string;
  startDate: string;
  endDate: string;
  playersCount: string;
  prizeKzt: string;
};

const initialForm: TournamentForm = {
  title: "",
  format: "",
  category: "",
  billiardType: "",
  discipline: "",
  organizer: "",
  address: "",
  city: "",
  club: "",
  startDate: "",
  endDate: "",
  playersCount: "",
  prizeKzt: "",
};

export function CreateTournamentModal({
  isOpen,
  onClose,
  onCreated,
}: CreateTournamentModalProps) {
  const [form, setForm] = useState<TournamentForm>(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen) {
    return null;
  }

  const handleChange =
    (key: keyof TournamentForm) =>
      (event: ChangeEvent<HTMLInputElement>) => {
        setForm((prev) => ({ ...prev, [key]: event.target.value }));
      };

  const handleSelectChange =
    (key: keyof TournamentForm) =>
      (event: ChangeEvent<HTMLSelectElement>) => {
        const value = event.target.value;
        setForm((prev) => {
          const next = { ...prev, [key]: value };
          if (key === "billiardType") {
            next.discipline = "";
          }
          return next;
        });
      };

  const disciplineOptions: readonly string[] = form.billiardType
    ? DISCIPLINES_BY_BILLIARD_TYPE[form.billiardType as BilliardTypeOption] ??
      []
    : [];

  const resetAndClose = () => {
    setForm(initialForm);
    onClose();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsSubmitting(true);

    const response = await fetch("/api/tournaments", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title: form.title,
        format: form.format,
        category: form.category,
        billiardType: form.billiardType,
        discipline: form.discipline,
        organizer: form.organizer,
        address: form.address,
        city: form.city,
        club: form.club,
        startDate: new Date(form.startDate).toISOString(),
        endDate: new Date(form.endDate).toISOString(),
        playersCount: Number(form.playersCount),
        prizeKzt: Number(form.prizeKzt),
      }),
    });

    setIsSubmitting(false);
    if (!response.ok) {
      return;
    }

    const data = (await response.json()) as { tournament: Tournament };
    onCreated(data.tournament);
    resetAndClose();
  };

  return (
    <div className="create-tournament-modal__overlay">
      <div className="create-tournament-modal__content">
        <div className="create-tournament-modal__head">
          <h2 className="create-tournament-modal__title">
            Создать турнир
          </h2>
          <button
            type="button"
            className="create-tournament-modal__close"
            onClick={resetAndClose}
          >
            ×
          </button>
        </div>

        <form
          className="create-tournament-modal__form"
          onSubmit={handleSubmit}
        >
          <label className="create-tournament-modal__field create-tournament-modal__field_wide">
            <span className="create-tournament-modal__label">
              Название
            </span>
            <input
              required
              className="create-tournament-modal__input"
              value={form.title}
              onChange={handleChange("title")}
            />
          </label>

          <label className="create-tournament-modal__field">
            <span className="create-tournament-modal__label">Формат</span>
            <select
              required
              className="create-tournament-modal__select"
              value={form.format}
              onChange={handleSelectChange("format")}
            >
              <option value="" disabled>
                Выберите формат
              </option>
              {TOURNAMENT_FORMAT_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="create-tournament-modal__field">
            <span className="create-tournament-modal__label">Категория</span>
            <select
              required
              className="create-tournament-modal__select"
              value={form.category}
              onChange={handleSelectChange("category")}
            >
              <option value="" disabled>
                Выберите категорию
              </option>
              {TOURNAMENT_CATEGORY_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="create-tournament-modal__field">
            <span className="create-tournament-modal__label">
              Разновидность бильярда
            </span>
            <select
              required
              className="create-tournament-modal__select"
              value={form.billiardType}
              onChange={handleSelectChange("billiardType")}
            >
              <option value="" disabled>
                Выберите разновидность
              </option>
              {BILLIARD_TYPE_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="create-tournament-modal__field">
            <span className="create-tournament-modal__label">Дисциплина</span>
            <select
              required
              className="create-tournament-modal__select"
              value={form.discipline}
              onChange={handleSelectChange("discipline")}
              disabled={!form.billiardType}
            >
              <option value="" disabled>
                {form.billiardType
                  ? "Выберите дисциплину"
                  : "Сначала выберите разновидность"}
              </option>
              {disciplineOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </label>

          <label className="create-tournament-modal__field">
            <span className="create-tournament-modal__label">Организатор</span>
            <input
              required
              className="create-tournament-modal__input"
              value={form.organizer}
              onChange={handleChange("organizer")}
            />
          </label>

          <label className="create-tournament-modal__field create-tournament-modal__field_wide">
            <span className="create-tournament-modal__label">Адрес</span>
            <input
              required
              className="create-tournament-modal__input"
              value={form.address}
              onChange={handleChange("address")}
            />
          </label>

          <label className="create-tournament-modal__field">
            <span className="create-tournament-modal__label">Город</span>
            <input
              required
              className="create-tournament-modal__input"
              value={form.city}
              onChange={handleChange("city")}
            />
          </label>

          <label className="create-tournament-modal__field">
            <span className="create-tournament-modal__label">Клуб</span>
            <input
              required
              className="create-tournament-modal__input"
              value={form.club}
              onChange={handleChange("club")}
            />
          </label>

          <label className="create-tournament-modal__field">
            <span className="create-tournament-modal__label">
              Дата начала
            </span>
            <input
              required
              type="datetime-local"
              className="create-tournament-modal__input"
              value={form.startDate}
              onChange={handleChange("startDate")}
            />
          </label>

          <label className="create-tournament-modal__field">
            <span className="create-tournament-modal__label">
              Дата окончания
            </span>
            <input
              required
              type="datetime-local"
              className="create-tournament-modal__input"
              value={form.endDate}
              onChange={handleChange("endDate")}
            />
          </label>

          <label className="create-tournament-modal__field">
            <span className="create-tournament-modal__label">
              Количество игроков
            </span>
            <input
              required
              min={2}
              type="number"
              className="create-tournament-modal__input"
              value={form.playersCount}
              onChange={handleChange("playersCount")}
            />
          </label>

          <label className="create-tournament-modal__field">
            <span className="create-tournament-modal__label">
              Призовой фонд (тг)
            </span>
            <input
              required
              min={0}
              type="number"
              className="create-tournament-modal__input"
              value={form.prizeKzt}
              onChange={handleChange("prizeKzt")}
            />
          </label>

          <div className="create-tournament-modal__footer">
            <button
              disabled={isSubmitting}
              type="submit"
              className="create-tournament-modal__submit"
            >
              {isSubmitting ? "Создание..." : "Создать турнир"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

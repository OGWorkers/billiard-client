"use client";

import { useEffect, useState } from "react";
import type { ChangeEvent, FormEvent } from "react";

import {
  BILLIARD_TYPE_OPTIONS,
  DISCIPLINES_BY_BILLIARD_TYPE,
  TOURNAMENT_BRACKET_TYPE_OPTIONS,
  TOURNAMENT_CATEGORY_OPTIONS,
  TOURNAMENT_FORMAT_OPTIONS,
  type BilliardTypeOption,
} from "@/lib/tournaments/tournament-form-options";
import { clubToOrganizerSuggestion, type Club } from "@/types/clubs";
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
  bracketType: string;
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
  bracketType: "",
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
  const [myClubs, setMyClubs] = useState<Club[]>([]);
  const [organizerIsVenueClub, setOrganizerIsVenueClub] = useState(true);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const controller = new AbortController();

    void (async () => {
      try {
        const response = await fetch("/api/clubs", {
          signal: controller.signal,
        });
        if (!response.ok) {
          return;
        }
        const data = (await response.json()) as { clubs: Club[] };
        setMyClubs(data.clubs);
      } catch (error: unknown) {
        if (
          error instanceof DOMException &&
          error.name === "AbortError"
        ) {
          return;
        }
      }
    })();

    return () => controller.abort();
  }, [isOpen]);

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

  const selectedVenueClubId =
    myClubs.find(
      (club) => clubToOrganizerSuggestion(club) === form.club,
    )?.id ?? "";

  const resetAndClose = () => {
    setForm(initialForm);
    setOrganizerIsVenueClub(true);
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
        bracketType: form.bracketType,
        organizer: organizerIsVenueClub ? form.club : form.organizer,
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
            <span className="create-tournament-modal__label">Сетка</span>
            <select
              required
              className="create-tournament-modal__select"
              value={form.bracketType}
              onChange={handleSelectChange("bracketType")}
            >
              <option value="" disabled>
                Выберите тип сетки
              </option>
              {TOURNAMENT_BRACKET_TYPE_OPTIONS.map(({ value, label }) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <label className="create-tournament-modal__field create-tournament-modal__field_wide">
            <span className="create-tournament-modal__label">
              Клуб (место проведения)
            </span>
            <span className="create-tournament-modal__hint">
              Выберите свой клуб из списка.
            </span>
            {myClubs.length > 0 ? (
              <select
                required
                className="create-tournament-modal__select"
                value={selectedVenueClubId}
                onChange={(event: ChangeEvent<HTMLSelectElement>) => {
                  const id = event.target.value;
                  if (!id) {
                    return;
                  }
                  const picked = myClubs.find((item) => item.id === id);
                  if (!picked) {
                    return;
                  }
                  const line = clubToOrganizerSuggestion(picked);
                  setForm((prev) => ({
                    ...prev,
                    club: line,
                    organizer: organizerIsVenueClub ? line : prev.organizer,
                  }));
                }}
              >
                <option value="" disabled>
                  Выберите клуб
                </option>
                {myClubs.map((club) => (
                  <option key={club.id} value={club.id}>
                    {clubToOrganizerSuggestion(club)}
                  </option>
                ))}
              </select>
            ) : (
              <input
                required
                className="create-tournament-modal__input"
                placeholder="Название клуба"
                value={form.club}
                onChange={handleChange("club")}
              />
            )}
          </label>

          <div className="create-tournament-modal__field create-tournament-modal__field_wide">
            <span className="create-tournament-modal__label">Организатор</span>
            <label
              className="create-tournament-modal__checkbox"
              htmlFor="create-tournament-organizer-is-club"
            >
              <input
                id="create-tournament-organizer-is-club"
                type="checkbox"
                checked={organizerIsVenueClub}
                onChange={(event: ChangeEvent<HTMLInputElement>) => {
                  const checked = event.target.checked;
                  setOrganizerIsVenueClub(checked);
                  setForm((prev) => ({
                    ...prev,
                    organizer: prev.club,
                  }));
                }}
              />
              <span>Установить организатором клуб</span>
            </label>
            <input
              required={!organizerIsVenueClub}
              disabled={organizerIsVenueClub}
              className="create-tournament-modal__input"
              autoComplete="off"
              aria-label="Название организатора"
              placeholder={
                organizerIsVenueClub
                  ? "Совпадает с выбранным клубом"
                  : "Федерация, другое юрлицо…"
              }
              value={organizerIsVenueClub ? form.club : form.organizer}
              onChange={handleChange("organizer")}
            />
          </div>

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

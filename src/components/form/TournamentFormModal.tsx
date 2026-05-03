"use client";

import { useEffect, useState } from "react";
import { Building2 } from "lucide-react";
import Input from "@/components/form/InputComponent";
import SelectDropdown, { type SelectOption } from "@/components/form/SelectDropdown";
import PrimaryButton from "@/components/button/PrimaryButton";
import Modal from "@/components/modal/Modal";
import type { ClubListItem } from "@/types/club";

type TournamentFormValues = {
  title: string;
  description: string;
  clubId: string;
};

type TournamentFormModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    title: string;
    description: string;
    clubId: number;
  }) => Promise<void> | void;

  clubs: ClubListItem[];

  initialValues?: {
    title: string;
    description: string;
    clubId: number;
  };

  titleText: string;
  submitText: string;
};

export default function TournamentFormModal({
  isOpen,
  onClose,
  onSubmit,
  clubs,
  initialValues,
  titleText,
  submitText,
}: TournamentFormModalProps) {
  const [form, setForm] = useState<TournamentFormValues>({
    title: "",
    description: "",
    clubId: "",
  });

  useEffect(() => {
    if (!isOpen) return;

    const reset = async () => {
      if (initialValues) {
        setForm({
          title: initialValues.title ?? "",
          description: initialValues.description ?? "",
          clubId: String(initialValues.clubId ?? ""),
        });
      } else {
        setForm({
          title: "",
          description: "",
          clubId: "",
        });
      }
    };

    void reset();
  }, [isOpen, initialValues]);

  const venueOptions: SelectOption[] = [
    { value: "", label: "Выберите клуб" },
    ...clubs.map((club) => ({
      value: String(club.id),
      label: `${club.name} (${club.displayCity})`,
    })),
  ];

  function handleChange<K extends keyof TournamentFormValues>(
    key: K,
    value: TournamentFormValues[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit() {
    if (!form.title.trim() || !form.description.trim() || !form.clubId) {
      return;
    }

    await onSubmit({
      title: form.title.trim(),
      description: form.description.trim(),
      clubId: Number(form.clubId),
    });

    onClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={titleText}>
      <div className="tournament-create-form">
        <div className="tournament-create-form__grid">

          {clubs.length === 0 && (
            <p className="tournament-details__muted">
              Сначала создайте хотя бы один клуб.
            </p>
          )}

          <div className="tournament-create-form__field tournament-create-form__field--full">
            <Input
              label="Название турнира"
              value={form.title}
              onChange={(v) => handleChange("title", v)}
            />
          </div>

          <div className="tournament-create-form__field tournament-create-form__field--full">
            <label className="app-input">
              <span className="app-input__label">Описание турнира</span>
              <textarea
                className="app-input__field tournament-create-form__textarea"
                value={form.description}
                onChange={(e) => handleChange("description", e.target.value)}
              />
            </label>
          </div>

          <div className="tournament-create-form__field tournament-create-form__field--full">
            <SelectDropdown
              label="Клуб"
              value={form.clubId}
              options={venueOptions}
              onChange={(v) => handleChange("clubId", v)}
              ariaLabel="Клуб"
              leadingIcon={<Building2 size={14} />}
            />
          </div>

        </div>

        <div className="tournament-create-form__actions">
          <PrimaryButton text="Отмена" onClick={onClose} />
          <PrimaryButton text={submitText} onClick={handleSubmit} />
        </div>
      </div>
    </Modal>
  );
}
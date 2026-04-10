"use client";

import { useState } from "react";
import Input from "@/components/InputComponent";
import SelectDropdown, { type SelectOption } from "@/components/SelectDropdown";
import PrimaryButton from "@/components/PrimaryButton";
import Modal from "@/components/Modal";
import type { Club } from "@/types/club";
import type { CreateTournamentRequest } from "@/types/tournament";

type CreateTournamentModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (payload: CreateTournamentRequest) => Promise<void> | void;
  clubs: Club[];
};

export default function CreateTournamentModal({ isOpen, onClose, onCreate, clubs }: CreateTournamentModalProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [venueClubId, setVenueClubId] = useState("");
  const [tablesCount, setTablesCount] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");

  const venueOptions: SelectOption[] = [
    { value: "", label: "Выберите клуб" },
    ...clubs.map((club) => ({
      value: String(club.id),
      label: `${club.name} (${club.city})`,
    })),
  ];

  function resetForm() {
    setTitle("");
    setDescription("");
    setVenueClubId("");
    setTablesCount("");
    setContactPhone("");
    setPhotoUrl("");
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  function handleVenueClubChange(value: string) {
    setVenueClubId(value);
  }

  async function handleSubmit() {
    const parsedTablesCount = Number(tablesCount);
    const selectedClub = clubs.find((club) => club.id === Number(venueClubId));
    const hasValidTablesCount = tablesCount.trim().length > 0 && parsedTablesCount > 0;

    if (
      !title.trim() ||
      !description.trim() ||
      !venueClubId ||
      !selectedClub ||
      Number.isNaN(parsedTablesCount) ||
      !hasValidTablesCount
    ) {
      return;
    }

    await onCreate({
      clubId: selectedClub.id,
      title: title.trim(),
      description: description.trim(),
      photoUrl: photoUrl.trim(),
      address: selectedClub.address,
      latitude: 0,
      longitude: 0,
      tablesCount: Math.max(1, Math.floor(parsedTablesCount)),
      contactPhone: contactPhone.trim() || null,
    });

    handleClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Создать турнир">
      <div className="tournament-create-form">
        <div className="tournament-create-form__grid">
          {clubs.length === 0 ? (
            <p className="tournament-details__muted">
              Сначала создайте хотя бы один клуб, после этого он появится в списке.
            </p>
          ) : null}
          <div className="tournament-create-form__field tournament-create-form__field--full">
            <Input label="Название турнира" placeholder="Например: Night Cup" value={title} onChange={setTitle} />
          </div>
          <div className="tournament-create-form__field tournament-create-form__field--full">
            <label className="app-input">
              <span className="app-input__label">Описание турнира</span>
              <textarea
                className="app-input__field tournament-create-form__textarea"
                value={description}
                placeholder="Краткое описание турнира"
                onChange={(event) => setDescription(event.target.value)}
              />
            </label>
          </div>
          <div className="tournament-create-form__field tournament-create-form__field--full">
            <SelectDropdown
              label="Клуб"
              value={venueClubId}
              options={venueOptions}
              onChange={handleVenueClubChange}
              ariaLabel="Клуб места проведения"
            />
          </div>
          <div className="tournament-create-form__field">
            <Input
              label="Количество столов"
              type="number"
              placeholder="Введите количество"
              value={tablesCount}
              onChange={setTablesCount}
            />
          </div>
          <div className="tournament-create-form__field">
            <Input
              label="Контактный телефон"
              placeholder="+7 (999) 000-00-00"
              value={contactPhone}
              onChange={setContactPhone}
            />
          </div>
          <div className="tournament-create-form__field tournament-create-form__field--full">
            <Input label="URL фото (необязательно)" placeholder="https://..." value={photoUrl} onChange={setPhotoUrl} />
          </div>
        </div>
        <div className="tournament-create-form__actions">
          <PrimaryButton text="Отмена" onClick={handleClose} />
          <PrimaryButton text="Создать турнир" onClick={handleSubmit} />
        </div>
      </div>
    </Modal>
  );
}

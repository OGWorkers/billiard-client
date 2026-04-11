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
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  function handleVenueClubChange(value: string) {
    setVenueClubId(value);
  }

  async function handleSubmit() {
    const selectedClub = clubs.find((club) => club.id === Number(venueClubId));

    if (
      !title.trim() ||
      !description.trim() ||
      !venueClubId ||
      !selectedClub
    ) {
      return;
    }

    await onCreate({
      clubId: selectedClub.id,
      title: title.trim(),
      description: description.trim(),
      address: selectedClub.address,
      latitude: 0,
      longitude: 0,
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
        </div>
        <div className="tournament-create-form__actions">
          <PrimaryButton text="Отмена" onClick={handleClose} />
          <PrimaryButton text="Создать турнир" onClick={handleSubmit} />
        </div>
      </div>
    </Modal>
  );
}

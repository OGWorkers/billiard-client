"use client";

import { useState } from "react";
import Input from "@/components/InputComponent";
import SelectDropdown, { type SelectOption } from "@/components/SelectDropdown";
import PrimaryButton from "@/components/PrimaryButton";
import Modal from "@/components/Modal";
import { clubsTempData } from "@/tempdata/clubs";
import type { TournamentCreatePayload } from "@/services/tournaments/tournamentsService";

type CreateTournamentModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (payload: TournamentCreatePayload) => void;
};

const bracketOptions: SelectOption[] = [{ value: "single_elimination", label: "single_elimination" }];
const disciplineOptionsByType: Record<string, SelectOption[]> = {
  "Пирамида": [{ value: "Свободная пирамида", label: "Свободная пирамида" }],
};

export default function CreateTournamentModal({ isOpen, onClose, onCreate }: CreateTournamentModalProps) {
  const [name, setName] = useState("");
  const [startAt, setStartAt] = useState("");
  const [endAt, setEndAt] = useState("");
  const [description, setDescription] = useState("");
  const [venueClubId, setVenueClubId] = useState("");
  const [bracket, setBracket] = useState("single_elimination");
  const [participantsCount, setParticipantsCount] = useState("");

  const venueOptions: SelectOption[] = [
    { value: "", label: "Выберите клуб" },
    ...clubsTempData.map((club) => ({
      value: club.id,
      label: `${club.name} (${club.city})`,
    })),
  ];

  function resetForm() {
    setName("");
    setStartAt("");
    setEndAt("");
    setDescription("");
    setVenueClubId("");
    setBracket("single_elimination");
    setParticipantsCount("");
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  function handleVenueClubChange(value: string) {
    setVenueClubId(value);
  }

  function handleSubmit() {
    const parsedParticipants = Number(participantsCount);
    const selectedClub = clubsTempData.find((club) => club.id === venueClubId);
    const hasParticipants = participantsCount.trim().length > 0 && parsedParticipants > 0;
    const isDateRangeValid = startAt && endAt && new Date(endAt).getTime() > new Date(startAt).getTime();

    if (
      !name.trim() ||
      !startAt ||
      !endAt ||
      !isDateRangeValid ||
      !description.trim() ||
      !venueClubId ||
      !selectedClub ||
      Number.isNaN(parsedParticipants) ||
      !hasParticipants
    ) {
      return;
    }

    onCreate({
      name: name.trim(),
      startAt: new Date(startAt),
      endAt: new Date(endAt),
      description: description.trim(),
      country: selectedClub.country,
      city: selectedClub.city,
      address: selectedClub.address,
      venueClubId,
      organizerType: "Юр. лицо",
      organizerName: selectedClub.name,
      format: "Индивидуальный",
      category: "Региональный",
      billiardType: "Пирамида",
      discipline: disciplineOptionsByType["Пирамида"]?.[0]?.value ?? "Свободная пирамида",
      bracket,
      participantsCount: Math.max(1, Math.floor(parsedParticipants)),
    });

    handleClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Создать турнир">
      <div className="tournament-create-form">
        <div className="tournament-create-form__grid">
          <div className="tournament-create-form__field tournament-create-form__field--full">
            <Input label="Название турнира" placeholder="Например: Night Cup" value={name} onChange={setName} />
          </div>
          <div className="tournament-create-form__field">
            <Input
              label="Дата и время начала"
              type="datetime-local"
              value={startAt}
              onChange={setStartAt}
            />
          </div>
          <div className="tournament-create-form__field">
            <Input
              label="Дата и время конца"
              type="datetime-local"
              value={endAt}
              onChange={setEndAt}
            />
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
          {/* TODO: Эти поля временно скрыты, оставлены для будущего расширения формы.
          <div className="tournament-create-form__field">
            <Input label="Страна" placeholder="Россия" value={country} onChange={setCountry} />
          </div>
          <div className="tournament-create-form__field">
            <Input label="Город" placeholder="Москва" value={city} onChange={setCity} />
          </div>
          <div className="tournament-create-form__field">
            <Input label="Адрес" placeholder="Улица, дом" value={address} onChange={setAddress} />
          </div>
          <div className="tournament-create-form__field">
            <Input
              label="Организатор"
              placeholder="Название организатора"
              value={organizerName}
              onChange={setOrganizerName}
              disabled={useClubAsOrganizer}
            />
          </div>
          <div className="tournament-create-form__field tournament-create-form__field--full tournament-create-form__checkbox-row">
            <Checkbox
              label="Установить организатором клуб"
              checked={useClubAsOrganizer}
              onChange={handleUseClubAsOrganizerChange}
            />
          </div>
          <div className="tournament-create-form__field">
            <SelectDropdown
              label="Формат"
              value={format}
              options={formatOptions}
              onChange={setFormat}
              ariaLabel="Формат турнира"
            />
          </div>
          <div className="tournament-create-form__field">
            <SelectDropdown
              label="Категория"
              value={category}
              options={categoryOptions}
              onChange={setCategory}
              ariaLabel="Категория турнира"
            />
          </div>
          <div className="tournament-create-form__field">
            <SelectDropdown
              label="Разновидность бильярда"
              value={billiardType}
              options={billiardTypeOptions}
              onChange={handleBilliardTypeChange}
              ariaLabel="Разновидность бильярда"
            />
          </div>
          <div className="tournament-create-form__field">
            <SelectDropdown
              label="Дисциплина"
              value={discipline}
              options={disciplineOptionsByType[billiardType] ?? []}
              onChange={setDiscipline}
              ariaLabel="Дисциплина"
            />
          </div>
          */}
          <div className="tournament-create-form__field">
            <SelectDropdown
              label="Сетка"
              value={bracket}
              options={bracketOptions}
              onChange={setBracket}
              ariaLabel="Формат сетки"
            />
          </div>
          <div className="tournament-create-form__field">
            <Input
              label="Количество участников"
              type="number"
              placeholder="Введите количество"
              value={participantsCount}
              onChange={setParticipantsCount}
            />
          </div>
          {/* TODO: Временно отключено. По умолчанию организатор = выбранный клуб.
          <div className="tournament-create-form__field tournament-create-form__field--full tournament-create-form__checkbox-row">
            <Checkbox
              label="Установить организатором клуб"
              checked={useClubAsOrganizer}
              onChange={handleUseClubAsOrganizerChange}
            />
          </div>
          */}
        </div>
        <div className="tournament-create-form__actions">
          <PrimaryButton text="Отмена" onClick={handleClose} />
          <PrimaryButton text="Создать турнир" onClick={handleSubmit} />
        </div>
      </div>
    </Modal>
  );
}

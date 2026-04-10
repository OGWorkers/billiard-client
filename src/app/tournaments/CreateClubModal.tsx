"use client";

import { useState } from "react";
import Input from "@/components/InputComponent";
import PrimaryButton from "@/components/PrimaryButton";
import Modal from "@/components/Modal";
import type { Club } from "@/types/club";

type CreateClubModalProps = {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (payload: Club) => Promise<void> | void;
};

export default function CreateClubModal({ isOpen, onClose, onCreate }: CreateClubModalProps) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [country, setCountry] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [latitude, setLatitude] = useState("");
  const [longitude, setLongitude] = useState("");
  const [tablesCount, setTablesCount] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [photoUrl, setPhotoUrl] = useState("");

  function resetForm() {
    setName("");
    setDescription("");
    setCountry("");
    setCity("");
    setAddress("");
    setLatitude("");
    setLongitude("");
    setTablesCount("");
    setContactPhone("");
    setPhotoUrl("");
  }

  function handleClose() {
    resetForm();
    onClose();
  }

  async function handleSubmit() {
    const parsedLatitude = Number(latitude);
    const parsedLongitude = Number(longitude);
    const parsedTablesCount = Number(tablesCount);
    const hasValidTablesCount = tablesCount.trim().length > 0 && parsedTablesCount > 0;
    const latitudeValue = Number.isFinite(parsedLatitude) ? parsedLatitude : 0;
    const longitudeValue = Number.isFinite(parsedLongitude) ? parsedLongitude : 0;

    if (
      !name.trim() ||
      !description.trim() ||
      !country.trim() ||
      !city.trim() ||
      !address.trim() ||
      Number.isNaN(parsedTablesCount) ||
      !hasValidTablesCount
    ) {
      return;
    }

    await onCreate({
      id: 0,
      name: name.trim(),
      description: description.trim(),
      photoUrl: photoUrl.trim(),
      managers: [],
      country: country.trim(),
      city: city.trim(),
      address: address.trim(),
      latitude: latitudeValue,
      longitude: longitudeValue,
      tablesCount: Math.max(1, Math.floor(parsedTablesCount)),
      contactPhone: contactPhone.trim() || null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    handleClose();
  }

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Создать клуб">
      <div className="tournament-create-form">
        <div className="tournament-create-form__grid">
          <div className="tournament-create-form__field tournament-create-form__field--full">
            <Input label="Название клуба" placeholder="Например: Night Club" value={name} onChange={setName} />
          </div>
          <div className="tournament-create-form__field tournament-create-form__field--full">
            <label className="app-input">
              <span className="app-input__label">Описание клуба</span>
              <textarea
                className="app-input__field tournament-create-form__textarea"
                value={description}
                placeholder="Краткое описание клуба"
                onChange={(event) => setDescription(event.target.value)}
              />
            </label>
          </div>
          <div className="tournament-create-form__field">
            <Input label="Страна" placeholder="Россия" value={country} onChange={setCountry} />
          </div>
          <div className="tournament-create-form__field">
            <Input label="Город" placeholder="Москва" value={city} onChange={setCity} />
          </div>
          <div className="tournament-create-form__field tournament-create-form__field--full">
            <Input label="Адрес" placeholder="Улица, дом" value={address} onChange={setAddress} />
          </div>
          <div className="tournament-create-form__field">
            <Input label="Широта" type="number" placeholder="55.7558" value={latitude} onChange={setLatitude} />
          </div>
          <div className="tournament-create-form__field">
            <Input label="Долгота" type="number" placeholder="37.6173" value={longitude} onChange={setLongitude} />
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
          <PrimaryButton text="Создать клуб" onClick={handleSubmit} />
        </div>
      </div>
    </Modal>
  );
}

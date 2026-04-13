"use client";

import "@/app/tournaments/tournaments.css";
import { ReactNode, useEffect, useMemo, useState } from "react";
import Input from "@/components/InputComponent";
import PrimaryButton from "@/components/button/PrimaryButton";
import type { CreateClubRequest, UpdateClubRequest } from "@/types/club";
import { isValidContactPhone } from "@/utils/contactPhone";

type ClubFormProps = {
  className?: string;
  /** Данные для режима редактирования; без него — пустая форма (создание). */
  initialData?: CreateClubRequest | UpdateClubRequest;
  onSubmit: (payload: CreateClubRequest | UpdateClubRequest) => Promise<void> | void;
  onCancel?: () => void;
  extraAction?: ReactNode;
  submitButtonText: string;
  cancelButtonText?: string;
};

type FieldInvalid = {
  name: boolean;
  description: boolean;
  country: boolean;
  city: boolean;
  address: boolean;
  latitude: boolean;
  longitude: boolean;
  tablesCount: boolean;
  contactPhone: boolean;
  photoUrl: boolean;
};

function emptyFormState() {
  return {
    name: "",
    description: "",
    country: "",
    city: "",
    address: "",
    latitude: "",
    longitude: "",
    tablesCount: "",
    contactPhone: "",
    photoUrl: "",
  };
}

function stateFromInitial(initial: CreateClubRequest | UpdateClubRequest) {
  return {
    name: initial.name ?? "",
    description: initial.description ?? "",
    country: initial.country ?? "",
    city: initial.city ?? "",
    address: initial.address ?? "",
    latitude:
      initial.latitude !== undefined && initial.latitude !== null
        ? String(initial.latitude)
        : "",
    longitude:
      initial.longitude !== undefined && initial.longitude !== null
        ? String(initial.longitude)
        : "",
    tablesCount:
      initial.tablesCount !== undefined && initial.tablesCount !== null
        ? String(initial.tablesCount)
        : "",
    contactPhone: initial.contactPhone?.trim() ?? "",
    photoUrl: initial.photoUrl?.trim() ?? "",
  };
}

export default function ClubForm({
  className,
  initialData,
  onSubmit,
  onCancel,
  extraAction,
  submitButtonText,
  cancelButtonText = "Отмена",
}: ClubFormProps) {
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
  const [submitAttempted, setSubmitAttempted] = useState(false);

  useEffect(() => {
    if (initialData) {
      const s = stateFromInitial(initialData);
      setName(s.name);
      setDescription(s.description);
      setCountry(s.country);
      setCity(s.city);
      setAddress(s.address);
      setLatitude(s.latitude);
      setLongitude(s.longitude);
      setTablesCount(s.tablesCount);
      setContactPhone(s.contactPhone);
      setPhotoUrl(s.photoUrl);
    } else {
      const s = emptyFormState();
      setName(s.name);
      setDescription(s.description);
      setCountry(s.country);
      setCity(s.city);
      setAddress(s.address);
      setLatitude(s.latitude);
      setLongitude(s.longitude);
      setTablesCount(s.tablesCount);
      setContactPhone(s.contactPhone);
      setPhotoUrl(s.photoUrl);
    }
    setSubmitAttempted(false);
  }, [initialData]);

  const invalid = useMemo((): FieldInvalid => {
    const latN = Number(latitude.replace(",", "."));
    const lonN = Number(longitude.replace(",", "."));
    const tablesN = Number(tablesCount);
    const phone = contactPhone.trim();
    const photo = photoUrl.trim();

    let photoInvalid = false;
    if (photo) {
      try {
        const parsed = new URL(photo);
        photoInvalid = parsed.protocol !== "http:" && parsed.protocol !== "https:";
      } catch {
        photoInvalid = true;
      }
    }

    return {
      name: !name.trim(),
      description: !description.trim(),
      country: !country.trim(),
      city: !city.trim(),
      address: !address.trim(),
      latitude:
        !latitude.trim() ||
        !Number.isFinite(latN) ||
        latN < -90 ||
        latN > 90,
      longitude:
        !longitude.trim() ||
        !Number.isFinite(lonN) ||
        lonN < -180 ||
        lonN > 180,
      tablesCount: tablesCount.trim() === "" || Number.isNaN(tablesN) || tablesN < 1,
      contactPhone: !phone || !isValidContactPhone(phone),
      photoUrl: photoInvalid,
    };
  }, [
    name,
    description,
    country,
    city,
    address,
    latitude,
    longitude,
    tablesCount,
    contactPhone,
    photoUrl,
  ]);

  const show = submitAttempted;

  async function handleSubmit() {
    setSubmitAttempted(true);
    if (Object.values(invalid).some(Boolean)) {
      return;
    }

    const latN = Number(latitude.replace(",", "."));
    const lonN = Number(longitude.replace(",", "."));
    const tablesN = Number(tablesCount);

    await onSubmit({
      name: name.trim(),
      description: description.trim(),
      photoUrl: photoUrl.trim(),

      country: country.trim(),
      city: city.trim(),
      address: address.trim(),
      latitude: latN,
      longitude: lonN,

      tablesCount: Math.max(1, Math.floor(tablesN)),

      contactPhone: contactPhone.trim(),
    });
  }

  return (
    <div className={["tournament-create-form", className].filter(Boolean).join(" ")}>
      <div className="tournament-create-form__grid">
        <div className="tournament-create-form__field tournament-create-form__field--full">
          <Input
            required
            invalid={show && invalid.name}
            label="Название клуба"
            placeholder="Например: Night Club"
            value={name}
            onChange={setName}
          />
        </div>
        <div className="tournament-create-form__field tournament-create-form__field--full">
          <label className="app-input">
            <span className="app-input__label">
              Описание клуба
              <span className="app-input__label-star" aria-hidden="true">
                {" *"}
              </span>
            </span>
            <textarea
              className={[
                "app-input__field",
                "tournament-create-form__textarea",
                show && invalid.description ? "app-input__field--invalid" : "",
              ]
                .filter(Boolean)
                .join(" ")}
              value={description}
              placeholder="Краткое описание клуба"
              onChange={(event) => setDescription(event.target.value)}
            />
          </label>
        </div>
        <div className="tournament-create-form__field">
          <Input
            required
            invalid={show && invalid.country}
            label="Страна"
            placeholder="Россия"
            value={country}
            onChange={setCountry}
          />
        </div>
        <div className="tournament-create-form__field">
          <Input
            required
            invalid={show && invalid.city}
            label="Город"
            placeholder="Москва"
            value={city}
            onChange={setCity}
          />
        </div>
        <div className="tournament-create-form__field tournament-create-form__field--full">
          <Input
            required
            invalid={show && invalid.address}
            label="Адрес"
            placeholder="Улица, дом"
            value={address}
            onChange={setAddress}
          />
        </div>
        <div className="tournament-create-form__field">
          <Input
            required
            invalid={show && invalid.latitude}
            label="Широта"
            type="number"
            placeholder="55.7558"
            value={latitude}
            onChange={setLatitude}
          />
        </div>
        <div className="tournament-create-form__field">
          <Input
            required
            invalid={show && invalid.longitude}
            label="Долгота"
            type="number"
            placeholder="37.6173"
            value={longitude}
            onChange={setLongitude}
          />
        </div>
        <div className="tournament-create-form__field">
          <Input
            required
            invalid={show && invalid.tablesCount}
            label="Количество столов"
            type="number"
            placeholder="Введите количество"
            value={tablesCount}
            onChange={setTablesCount}
          />
        </div>
        <div className="tournament-create-form__field">
          <Input
            required
            invalid={show && invalid.contactPhone}
            label="Контактный телефон"
            type="tel"
            placeholder="+7 (999) 000-00-00"
            value={contactPhone}
            onChange={setContactPhone}
          />
        </div>
        <div className="tournament-create-form__field tournament-create-form__field--full">
          <Input
            invalid={show && invalid.photoUrl}
            label="URL фото"
            placeholder="https://... (необязательно)"
            value={photoUrl}
            onChange={setPhotoUrl}
          />
        </div>
      </div>
      <div className="tournament-create-form__actions">
        {onCancel ? <PrimaryButton text={cancelButtonText} onClick={onCancel} /> : null}
        {extraAction}
        <PrimaryButton text={submitButtonText} onClick={handleSubmit} />
      </div>
    </div>
  );
}

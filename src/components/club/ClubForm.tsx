"use client";

import "@/app/tournaments/tournaments.css";
import { ReactNode, useEffect, useMemo, useState } from "react";
import PrimaryButton from "@/components/button/PrimaryButton";
import type { CreateClubRequest, UpdateClubRequest } from "@/types/club";
import { isValidContactPhone } from "@/utils/contactPhone";
import { Building2, Image as ImageIcon, MapPin, Phone, Text, Hash, Globe } from "lucide-react";

import "@/styles/ClubFormFresh.css";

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

function formatPhoneNumber(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (!digits) return "";

  let normalized = digits;
  if (normalized[0] === "8") {
    normalized = `7${normalized.slice(1)}`;
  } else if (normalized[0] !== "7") {
    normalized = `7${normalized}`;
  }

  const phoneDigits = normalized.slice(1, 11);
  const part1 = phoneDigits.slice(0, 3);
  const part2 = phoneDigits.slice(3, 6);
  const part3 = phoneDigits.slice(6, 8);
  const part4 = phoneDigits.slice(8, 10);

  let result = "+7";

  if (part1) result += ` ${part1}`;
  if (part2) result += ` ${part2}`;
  if (part3) result += `-${part3}`;
  if (part4) result += `-${part4}`;

  return result;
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
    <div className={["club-form-fresh", className].filter(Boolean).join(" ")}>
      <div className="club-form-fresh__grid">
        <label className="club-form-fresh__field club-form-fresh__field--full">
          <span>
            Название клуба <span className="club-form-fresh__req">*</span>
          </span>
          <div className="club-form-fresh__input-wrap">
            <Building2 size={14} />
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Например: Night Club"
              className={show && invalid.name ? "club-form-fresh__control--invalid" : ""}
            />
          </div>
        </label>

        <label className="club-form-fresh__field club-form-fresh__field--full">
          <span>
            Описание клуба <span className="club-form-fresh__req">*</span>
          </span>
          <div className="club-form-fresh__textarea-wrap">
            <Text size={14} />
            <textarea
              value={description}
              placeholder="Краткое описание клуба"
              onChange={(event) => setDescription(event.target.value)}
              className={show && invalid.description ? "club-form-fresh__control--invalid" : ""}
            />
          </div>
        </label>

        <label className="club-form-fresh__field">
          <span>
            Страна <span className="club-form-fresh__req">*</span>
          </span>
          <div className="club-form-fresh__input-wrap">
            <Globe size={14} />
            <input
              value={country}
              onChange={(event) => setCountry(event.target.value)}
              placeholder="Россия"
              className={show && invalid.country ? "club-form-fresh__control--invalid" : ""}
            />
          </div>
        </label>

        <label className="club-form-fresh__field">
          <span>
            Город <span className="club-form-fresh__req">*</span>
          </span>
          <div className="club-form-fresh__input-wrap">
            <MapPin size={14} />
            <input
              value={city}
              onChange={(event) => setCity(event.target.value)}
              placeholder="Москва"
              className={show && invalid.city ? "club-form-fresh__control--invalid" : ""}
            />
          </div>
        </label>

        <label className="club-form-fresh__field club-form-fresh__field--full">
          <span>
            Адрес <span className="club-form-fresh__req">*</span>
          </span>
          <div className="club-form-fresh__input-wrap">
            <MapPin size={14} />
            <input
              value={address}
              onChange={(event) => setAddress(event.target.value)}
              placeholder="Улица, дом"
              className={show && invalid.address ? "club-form-fresh__control--invalid" : ""}
            />
          </div>
        </label>

        <label className="club-form-fresh__field">
          <span>
            Широта <span className="club-form-fresh__req">*</span>
          </span>
          <div className="club-form-fresh__input-wrap">
            <Hash size={14} />
            <input
              type="number"
              value={latitude}
              onChange={(event) => setLatitude(event.target.value)}
              placeholder="55.7558"
              className={show && invalid.latitude ? "club-form-fresh__control--invalid" : ""}
            />
          </div>
        </label>

        <label className="club-form-fresh__field">
          <span>
            Долгота <span className="club-form-fresh__req">*</span>
          </span>
          <div className="club-form-fresh__input-wrap">
            <Hash size={14} />
            <input
              type="number"
              value={longitude}
              onChange={(event) => setLongitude(event.target.value)}
              placeholder="37.6173"
              className={show && invalid.longitude ? "club-form-fresh__control--invalid" : ""}
            />
          </div>
        </label>

        <label className="club-form-fresh__field">
          <span>
            Количество столов <span className="club-form-fresh__req">*</span>
          </span>
          <div className="club-form-fresh__input-wrap">
            <Hash size={14} />
            <input
              type="number"
              value={tablesCount}
              onChange={(event) => setTablesCount(event.target.value)}
              placeholder="Введите количество"
              className={show && invalid.tablesCount ? "club-form-fresh__control--invalid" : ""}
            />
          </div>
        </label>

        <label className="club-form-fresh__field">
          <span>
            Контактный телефон <span className="club-form-fresh__req">*</span>
          </span>
          <div className="club-form-fresh__input-wrap">
            <Phone size={14} />
            <input
              type="tel"
              value={contactPhone}
              onChange={(event) => setContactPhone(formatPhoneNumber(event.target.value))}
              placeholder="+7 000 000-00-00"
              className={show && invalid.contactPhone ? "club-form-fresh__control--invalid" : ""}
            />
          </div>
        </label>

        <label className="club-form-fresh__field club-form-fresh__field--full">
          <span>URL фото</span>
          <div className="club-form-fresh__input-wrap">
            <ImageIcon size={14} />
            <input
              value={photoUrl}
              onChange={(event) => setPhotoUrl(event.target.value)}
              placeholder="https://... (необязательно)"
              className={show && invalid.photoUrl ? "club-form-fresh__control--invalid" : ""}
            />
          </div>
        </label>
      </div>

      <div className="club-form-fresh__actions">
        {onCancel ? <PrimaryButton text={cancelButtonText} onClick={onCancel} /> : null}
        {extraAction}
        <PrimaryButton text={submitButtonText} onClick={handleSubmit} />
      </div>
    </div>
  );
}

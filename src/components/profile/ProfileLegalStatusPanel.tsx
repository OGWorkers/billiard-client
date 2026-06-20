"use client";

import { Building2, MapPin, SendHorizontal, User, X } from "lucide-react";
import Input from "@/components/form/InputComponent";
import SelectDropdown from "@/components/form/SelectDropdown";
import ComboboxComponent from "@/components/form/ComboboxComponent";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import {
  ORGANIZATION_TYPE_OPTIONS,
  PROFILE_GENDER_OPTIONS,
} from "@/constants/profileUpdateForm";
import type { LegalStatusFormState } from "@/types/profileLegalApplicationForm";
import {
  labeledOptionKey,
  labeledOptionLabel,
  type LabeledOption,
} from "@/utils/labeledOption";
import "@/styles/forms/ProfileEditorForm.css";

const ICON_USER = <User size={14} />;
const ICON_MAP = <MapPin size={14} />;
const ICON_BUILDING = <Building2 size={14} />;

function digits12(value: string): string {
  return value.replace(/\D/g, "").slice(0, 12);
}

type Props = {
  form: LegalStatusFormState;
  onPatchForm: (patch: Partial<LegalStatusFormState>) => void;
  onOrganizationTypeChange: (value: string) => void;
  onCountryChange: (code: string) => void;
  legalCountryCode: string;
  legalCountries: LabeledOption[];
  legalCities: LabeledOption[];
  countriesLoading: boolean;
  countriesError: string | null;
  citiesLoading: boolean;
  citiesError: string | null;
  clubItems: LabeledOption[];
  clubsLoading: boolean;
  clubsError: string | null;
  selectedClubId: string;
  onClubChange: (id: string) => void;
  /** Селектор способа оформления показывается только если передан onPlanChange. */
  plan?: string;
  onPlanChange?: (value: string) => void;
  trialAvailable?: boolean;
  canSubmit?: boolean;
  submitLabel?: string;
  onSubmit: () => void;
  onCancel: () => void;
  isSubmitting: boolean;
};

export default function ProfileLegalStatusPanel({
  form,
  onPatchForm,
  onOrganizationTypeChange,
  onCountryChange,
  legalCountryCode,
  legalCountries,
  legalCities,
  countriesLoading,
  countriesError,
  citiesLoading,
  citiesError,
  clubItems,
  clubsLoading,
  clubsError,
  selectedClubId,
  onClubChange,
  plan = "",
  onPlanChange,
  trialAvailable = false,
  canSubmit,
  submitLabel = "Отправить заявку",
  onSubmit,
  onCancel,
  isSubmitting,
}: Props) {
  return (
    <>
      {countriesError ? (
        <div className="auth-alert auth-alert--error profile-editor-form__alert" role="alert">
          {countriesError}
        </div>
      ) : null}
      {clubsError ? (
        <div className="auth-alert auth-alert--error profile-editor-form__alert" role="alert">
          {clubsError}
        </div>
      ) : null}

      <div className="profile-editor-form__grid register-card__grid">
        {onPlanChange ? (
          <div className="profile-editor-form__field profile-editor-form__field--full register-field">
            <SelectDropdown
              label="Способ оформления"
              required
              value={plan}
              options={[
                {
                  value: "trial",
                  label: "Пробный период — 14 дней бесплатно",
                  disabled: !trialAvailable,
                },
                { value: "paid", label: "Оплата по QR Kaspi" },
              ]}
              onChange={onPlanChange}
              ariaLabel="Способ оформления подписки"
              leadingIcon={ICON_BUILDING}
            />
            {!trialAvailable ? (
              <p className="profile-contacts-card__loading">
                Пробный период доступен только при первом оформлении подписки.
              </p>
            ) : null}
          </div>
        ) : null}
        <label className="profile-editor-form__field register-field">
          <Input
            label="Имя"
            required
            value={form.firstName}
            onChange={(value) => onPatchForm({ firstName: value })}
            placeholder="Введите имя"
            leadingIcon={ICON_USER}
          />
        </label>
        <label className="profile-editor-form__field register-field">
          <Input
            label="Фамилия"
            required
            value={form.lastName}
            onChange={(value) => onPatchForm({ lastName: value })}
            placeholder="Введите фамилию"
            leadingIcon={ICON_USER}
          />
        </label>
        <label className="profile-editor-form__field register-field">
          <Input
            label="Отчество"
            required
            value={form.middleName}
            onChange={(value) => onPatchForm({ middleName: value })}
            placeholder="Введите отчество"
            leadingIcon={ICON_USER}
          />
        </label>
        <label className="profile-editor-form__field register-field">
          <Input
            label="Электронная почта"
            required
            type="email"
            value={form.email}
            onChange={(value) => onPatchForm({ email: value })}
            placeholder="Введите почту"
            leadingIcon={ICON_USER}
          />
        </label>
        <div className="profile-editor-form__field register-field">
          <SelectDropdown
            label="Пол"
            required
            value={form.gender}
            options={PROFILE_GENDER_OPTIONS}
            onChange={(value) => onPatchForm({ gender: value })}
            ariaLabel="Пол"
            leadingIcon={ICON_USER}
          />
        </div>
        <label className="profile-editor-form__field register-field">
          <Input
            label="Номер телефона"
            required
            type="tel"
            value={form.phone}
            onChange={(value) => onPatchForm({ phone: value })}
            placeholder="+7 000 000-00-00"
            leadingIcon={ICON_USER}
          />
        </label>
        <div className="profile-editor-form__field register-field">
          {countriesLoading ? (
            <p className="profile-contacts-card__loading">Загрузка стран…</p>
          ) : null}
          <ComboboxComponent
            items={legalCountries}
            label="Страна"
            required
            value={legalCountryCode}
            placeholder="Страна"
            getKey={labeledOptionKey}
            getValue={labeledOptionLabel}
            onChange={onCountryChange}
            leadingIcon={ICON_MAP}
          />
        </div>
        <div className="profile-editor-form__field register-field">
          {citiesLoading ? (
            <p className="profile-contacts-card__loading">Загрузка городов…</p>
          ) : null}
          {citiesError ? (
            <div className="auth-alert auth-alert--error profile-editor-form__alert" role="alert">
              {citiesError}
            </div>
          ) : null}
          <ComboboxComponent
            items={legalCities}
            label="Город"
            required
            value={form.city}
            placeholder="Город"
            getKey={labeledOptionKey}
            getValue={labeledOptionLabel}
            onChange={(key) => onPatchForm({ city: key })}
            leadingIcon={ICON_MAP}
          />
        </div>
        <div className="profile-editor-form__field profile-editor-form__field--full register-field">
          <SelectDropdown
            label="Тип организации"
            required
            value={form.organizationType}
            options={ORGANIZATION_TYPE_OPTIONS}
            onChange={onOrganizationTypeChange}
            ariaLabel="Тип организации"
            leadingIcon={ICON_BUILDING}
          />
        </div>
        {form.organizationType === "too" ? (
          <label className="profile-editor-form__field profile-editor-form__field--full register-field">
            <Input
              label="БИН"
              required
              value={form.bin}
              onChange={(value) => onPatchForm({ bin: digits12(value) })}
              placeholder="123456789012"
              leadingIcon={ICON_BUILDING}
            />
          </label>
        ) : null}
        {form.organizationType === "ip" ? (
          <label className="profile-editor-form__field profile-editor-form__field--full register-field">
            <Input
              label="ИИН"
              required
              value={form.iin}
              onChange={(value) => onPatchForm({ iin: digits12(value) })}
              placeholder="987654321098"
              leadingIcon={ICON_USER}
            />
          </label>
        ) : null}
        <label className="profile-editor-form__field profile-editor-form__field--full register-field">
          <Input
            label="Название организации / Название ИП"
            required
            value={form.organizationName}
            onChange={(value) => onPatchForm({ organizationName: value })}
            placeholder="ООО «Пример» или ИП Пример П.П."
            leadingIcon={ICON_BUILDING}
          />
        </label>
        <label className="profile-editor-form__field profile-editor-form__field--full register-field">
          {clubsLoading ? (
            <p className="profile-contacts-card__loading">Загрузка клубов…</p>
          ) : null}
          <ComboboxComponent
            items={clubItems}
            label="Выберите клуб руководителем которого вы являетесь (при его наличии)"
            value={selectedClubId}
            placeholder="Клуб"
            getKey={labeledOptionKey}
            getValue={labeledOptionLabel}
            onChange={onClubChange}
            leadingIcon={ICON_MAP}
          />
        </label>
      </div>
      <div className="profile-editor-form__actions">
        <PrimaryIconButton
          text="Отмена"
          icon={X}
          onClick={onCancel}
          className="profile-update-page__btn"
        />
        <PrimaryIconButton
          text={isSubmitting ? "Отправка..." : submitLabel}
          icon={SendHorizontal}
          onClick={onSubmit}
          className="profile-update-page__btn"
          disabled={isSubmitting || canSubmit === false}
        />
      </div>
    </>
  );
}

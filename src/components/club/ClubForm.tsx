"use client";

import "@/app/(public)/tournaments/tournaments.css";
import { memo, useCallback, type ReactNode } from "react";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import Input from "@/components/form/InputComponent";
import ComboboxComponent from "@/components/form/ComboboxComponent";
import Image from "next/image";
import { ClubLogo } from "@/components/club/ClubLogo";
import type {
  Club,
  CreateClubRequest,
  UpdateClubRequest,
} from "@/types/club";
import { formatPhoneNumber } from "@/utils/contactPhone";
import { toApiAssetUrl } from "@/lib/apiAsset";
import {
  Building2,
  Edit,
  Globe,
  MapPin,
  Phone,
  Plus,
  Save,
  Trash2,
  X,
} from "lucide-react";
import {
  type BranchDraft,
  type ClubFormSubmitMeta,
  type GeoOption,
  geoOptionKey,
  geoOptionLabel,
} from "@/lib/clubForm";
import { useClubForm } from "@/hooks/useClubForm";

import "@/styles/forms/ClubFormFresh.css";

export type { ClubFormSubmitMeta };

const ICON_BUILDING = <Building2 size={14} />;
const ICON_GLOBE = <Globe size={14} />;
const ICON_MAP = <MapPin size={14} />;
const ICON_PHONE = <Phone size={14} />;

type ClubFormProps = {
  className?: string;
  onCancel?: () => void;
  extraAction?: ReactNode;
  submitButtonText: string;
  cancelButtonText?: string;
  showPhotoUrlField?: boolean;
  allowBranchesOnCreate?: boolean;
  onValidationError?: (message: string) => void;
};

type ClubFormCreateProps = ClubFormProps & {
  initialData?: undefined;
  onSubmit: (payload: CreateClubRequest, meta?: ClubFormSubmitMeta) => Promise<void> | void;
};

type ClubFormUpdateProps = ClubFormProps & {
  initialData: Club | UpdateClubRequest;
  onSubmit: (payload: UpdateClubRequest, meta?: ClubFormSubmitMeta) => Promise<void> | void;
};

export type ClubFormAllProps = ClubFormCreateProps | ClubFormUpdateProps;

type BranchRowProps = {
  draft: BranchDraft;
  items: GeoOption[];
  effectiveCountryCode: string;
  onPatch: (key: string, patch: Partial<BranchDraft>) => void;
  onRemove: (key: string) => void;
};

const BranchDraftRow = memo(function BranchDraftRow({
  draft,
  items,
  effectiveCountryCode,
  onPatch,
  onRemove,
}: BranchRowProps) {
  const onCityChange = useCallback(
    (_key: string, value: string) => {
      onPatch(draft.key, { city: value });
    },
    [draft.key, onPatch],
  );

  const onAddressChange = useCallback(
    (value: string) => {
      onPatch(draft.key, { address: value });
    },
    [draft.key, onPatch],
  );

  const onBranchPhoneChange = useCallback(
    (value: string) => {
      onPatch(draft.key, { contactPhone: formatPhoneNumber(value) });
    },
    [draft.key, onPatch],
  );

  const onRemoveClick = useCallback(() => {
    onRemove(draft.key);
  }, [draft.key, onRemove]);

  return (
    <div className="club-form-fresh__branch-row">
      <div className="club-form-fresh__branch-fields">
        <ComboboxComponent
          items={items}
          label="Выберите город"
          value={draft.city}
          placeholder={effectiveCountryCode ? "Город" : "Сначала выберите страну выше"}
          disabled={!effectiveCountryCode}
          emptyText={effectiveCountryCode ? "Не найдено" : "Выберите страну в блоке выше"}
          getKey={geoOptionKey}
          getValue={geoOptionLabel}
          onChange={onCityChange}
        />
        <Input
          label="Адрес"
          value={draft.address}
          onChange={onAddressChange}
          placeholder="Улица, дом"
          leadingIcon={ICON_MAP}
        />
        <Input
          label="Телефон филиала"
          type="tel"
          value={draft.contactPhone}
          onChange={onBranchPhoneChange}
          placeholder="+7 000 000-00-00"
          leadingIcon={ICON_PHONE}
        />
      </div>
      <button
        type="button"
        className="club-form-fresh__branch-remove"
        onClick={onRemoveClick}
        aria-label="Убрать строку филиала"
      >
        <Trash2 size={18} />
      </button>
    </div>
  );
});

export default function ClubForm(props: ClubFormAllProps) {
  const {
    className,
    onCancel,
    extraAction,
    submitButtonText,
    cancelButtonText = "Отмена",
    showPhotoUrlField = true,
    allowBranchesOnCreate = false,
    onValidationError,
  } = props;

  const isUpdate = props.initialData != null;
  const form = useClubForm(
    isUpdate
      ? {
          initialData: props.initialData,
          isCreate: false,
          onSubmit: props.onSubmit,
          showPhotoUrlField,
          allowBranchesOnCreate,
          onValidationError,
        }
      : {
          initialData: undefined,
          isCreate: true,
          onSubmit: props.onSubmit,
          showPhotoUrlField,
          allowBranchesOnCreate,
          onValidationError,
        },
  );

  const {
    name,
    setName,
    description,
    country,
    city,
    address,
    setAddress,
    contactPhone,
    uploadedPhoto,
    countries,
    cities,
    countriesLoading,
    countriesError,
    citiesLoading,
    citiesError,
    geoEmptyCountries,
    geoEmptyCities,
    effectiveCountryCode,
    branchDrafts,
    extraBranchCityItems,
    invalid,
    showValidation,
    validationError,
    isCreateMode,
    handleSubmit,
    isSubmitting,
    patchBranch,
    removeBranch,
    addBranch,
    onCountryComboChange,
    onCityComboChange,
    onDescriptionChange,
    onContactPhoneChange,
    onPhotoFileChange,
    clearPhoto,
  } = form;

  const submitIcon = isCreateMode ? Plus : Save;
  const countryComboDisabled = countriesLoading || !!countriesError || geoEmptyCountries;
  const cityComboDisabled =
    countryComboDisabled || !effectiveCountryCode || (citiesLoading && cities.length === 0);

  return (
    <div className={["club-form-fresh", className].filter(Boolean).join(" ")}>
      {countriesError ? (
        <div className="auth-alert auth-alert--error" role="alert">
          {countriesError}
        </div>
      ) : null}
      {citiesError && effectiveCountryCode ? (
        <div className="club-form-fresh__coord-hint" role="status">
          {citiesError}
        </div>
      ) : null}

      <div className="club-form-fresh__grid">
        <label className="club-form-fresh__field club-form-fresh__field--full">
          <Input
            label="Название клуба"
            required
            value={name}
            onChange={setName}
            placeholder="Например: Клуб на Тверской"
            invalid={showValidation && invalid.name}
            leadingIcon={ICON_BUILDING}
          />
        </label>

        <label className="club-form-fresh__field club-form-fresh__field--full">
          <span>
            Описание клуба <span className="club-form-fresh__req">*</span>
          </span>
          <div className="club-form-fresh__textarea-wrap">
            <Edit size={14} />
            <textarea
              value={description}
              placeholder="Краткое описание клуба"
              onChange={onDescriptionChange}
              className={
                showValidation && invalid.description ? "club-form-fresh__control--invalid" : ""
              }
            />
          </div>
        </label>

        <div className="club-form-fresh__field club-form-fresh__field--full club-form-fresh__main-branch-head">
          <span className="club-form-fresh__block-title">Главный филиал</span>
          <p className="club-form-fresh__coord-hint club-form-fresh__coord-hint--tight">
            {allowBranchesOnCreate && isCreateMode
              ? "Страна, город, адрес и телефон основной площадки — это главный филиал клуба. Ниже можно сразу добавить дополнительные филиалы."
              : "Страна, город, адрес и телефон главного филиала — на странице клуба это же показывается в блоке «Контактная информация»."}
          </p>
        </div>

        <label className="club-form-fresh__field">
          {countriesLoading && countries.length === 0 ? (
            <span className="club-form-fresh__coord-hint">Загрузка списка стран…</span>
          ) : null}
          <ComboboxComponent
            items={countries}
            label="Выберите страну"
            required
            value={country}
            placeholder="Страна"
            disabled={countryComboDisabled}
            invalid={showValidation && invalid.country}
            getKey={geoOptionKey}
            getValue={geoOptionLabel}
            onChange={onCountryComboChange}
            leadingIcon={ICON_GLOBE}
          />
          {geoEmptyCountries ? (
            <span className="club-form-fresh__coord-hint">Список стран пуст.</span>
          ) : null}
        </label>

        <label className="club-form-fresh__field">
          {citiesLoading && effectiveCountryCode ? (
            <span className="club-form-fresh__coord-hint">Загрузка городов…</span>
          ) : null}
          <ComboboxComponent
            items={cities}
            label="Выберите город"
            required
            value={city}
            placeholder="Город"
            disabled={cityComboDisabled}
            invalid={showValidation && invalid.city}
            getKey={geoOptionKey}
            getValue={geoOptionLabel}
            onChange={onCityComboChange}
            leadingIcon={ICON_MAP}
          />
          {geoEmptyCities ? (
            <span className="club-form-fresh__coord-hint">
              Города не найдены — введите название вручную в поле выше.
            </span>
          ) : null}
        </label>

        <label className="club-form-fresh__field">
          <Input
            label="Адрес"
            required
            value={address}
            onChange={setAddress}
            placeholder="ул. Тверская, д. 1"
            invalid={showValidation && invalid.address}
            leadingIcon={ICON_MAP}
          />
        </label>

        <label className="club-form-fresh__field">
          <Input
            label="Контактный телефон"
            required
            type="tel"
            value={contactPhone}
            onChange={onContactPhoneChange}
            placeholder="+7 000 000-00-00"
            invalid={showValidation && invalid.contactPhone}
            leadingIcon={ICON_PHONE}
          />
        </label>

        {isCreateMode && allowBranchesOnCreate ? (
          <div className="club-form-fresh__field club-form-fresh__field--full club-form-fresh__branches">
            <span className="club-form-fresh__branches-title">Дополнительные филиалы</span>
            <p className="club-form-fresh__coord-hint">
              У каждой строки укажите город и адрес. После успешного создания клуба они будут добавлены
              как отдельные филиалы.
            </p>
            {branchDrafts.map((draft) => (
              <BranchDraftRow
                key={draft.key}
                draft={draft}
                items={extraBranchCityItems}
                effectiveCountryCode={effectiveCountryCode}
                onPatch={patchBranch}
                onRemove={removeBranch}
              />
            ))}
            <button type="button" className="club-form-fresh__branch-add" onClick={addBranch}>
              <Plus size={16} />
              Добавить филиал
            </button>
          </div>
        ) : null}

        {showPhotoUrlField ? (
          <div className="club-form-fresh__photo-upload club-form-fresh__field--full">
            <div className="club-form-fresh__photo-preview">
              {uploadedPhoto ? (
                <Image
                  src={toApiAssetUrl(uploadedPhoto)}
                  alt="Фото клуба"
                  className="club-form-fresh__photo-img"
                  width={400}
                  height={300}
                  unoptimized
                  style={{ objectFit: "cover" }}
                />
              ) : (
                <ClubLogo variant="form" photoUrl={null} alt="Фото клуба" />
              )}
            </div>
            <label className="club-form-fresh__upload-field">
              {uploadedPhoto ? "Заменить фото" : "Выбрать фото"}
              <input type="file" accept="image/*" onChange={onPhotoFileChange} />
            </label>
            {uploadedPhoto ? (
              <button
                type="button"
                className="club-form-fresh__remove-photo"
                onClick={clearPhoto}
                aria-label="Удалить фото"
              >
                <X size={16} />
              </button>
            ) : null}
          </div>
        ) : null}
      </div>

      {validationError ? (
        <div className="auth-alert auth-alert--error" role="alert">
          {validationError}
        </div>
      ) : null}

      <div className="club-form-fresh__actions">
        {onCancel ? (
          <PrimaryIconButton
            text={cancelButtonText}
            onClick={onCancel}
            icon={X}
            disabled={isSubmitting}
          />
        ) : null}
        {extraAction}
        <PrimaryIconButton
          text={isSubmitting ? "Сохранение…" : submitButtonText}
          onClick={handleSubmit}
          icon={submitIcon}
          disabled={
            isSubmitting ||
            countriesLoading ||
            !!countriesError ||
            geoEmptyCountries ||
            (Boolean(effectiveCountryCode) && citiesLoading && cities.length === 0)
          }
        />
      </div>
    </div>
  );
}

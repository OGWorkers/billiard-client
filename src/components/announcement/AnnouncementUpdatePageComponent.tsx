"use client";

import { memo, useCallback, useEffect, type ChangeEvent, type CSSProperties } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import {
  Award,
  CircleDot,
  Clock,
  Edit,
  Factory,
  FileText,
  Gem,
  GraduationCap,
  Images,
  Layers3,
  MapPin,
  Megaphone,
  Package,
  PackageSearch,
  Palette,
  Phone,
  ReceiptText,
  Ruler,
  Save,
  ShieldCheck,
  Sofa,
  Telescope,
  Trash2,
  TreePine,
  Type,
  UserCog,
  X,
} from "lucide-react";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import Input from "@/components/form/InputComponent";
import SelectDropdown from "@/components/form/SelectDropdown";
import ComboboxComponent from "@/components/form/ComboboxComponent";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import AuthRequiredState from "@/components/feedback/AuthRequiredState";
import ConfirmDialog from "@/components/feedback/ConfirmDialog";
import { useAnnouncementUpdateForm, type GeoComboItem } from "@/hooks/useAnnouncementUpdateForm";
import {
  ANNOUNCEMENT_MASTER_WORK_TYPE_OPTIONS,
  ANNOUNCEMENT_STUDENT_SKILL_OPTIONS,
} from "@/constants/announcementCharacteristics";
import {
  BALL_NUMBERING_OPTIONS,
  CURRENCY_OPTIONS,
  DESCRIPTION_MAX_LENGTH,
  PHOTO_LIMIT,
} from "@/utils/announcementCreateForm";
import { toApiAssetUrl } from "@/lib/apiAsset";
import "@/styles/announcement/common.css";
import "@/styles/announcement/form.css";
import "@/app/(public)/contact/contact.css";

const PHOTO_IMG_STYLE: CSSProperties = { objectFit: "cover" };

const geoComboKey = (item: GeoComboItem) => item.value;
const geoComboLabel = (item: GeoComboItem) => item.label;

function photoPreviewSrc(url: string): string {
  return toApiAssetUrl(url) || url;
}

type AnnouncementUpdatePhotoRowProps = {
  index: number;
  photoDataUrl: string;
  onReplace: (index: number, dataUrl: string) => void;
  onRemove: (index: number) => void;
};

const AnnouncementUpdatePhotoRow = memo(function AnnouncementUpdatePhotoRow({
  index,
  photoDataUrl,
  onReplace,
  onRemove,
}: AnnouncementUpdatePhotoRowProps) {
  const handleFileChange = useCallback(
    (event: ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        const result = typeof reader.result === "string" ? reader.result : null;
        if (result) onReplace(index, result);
      };
      reader.readAsDataURL(file);
    },
    [index, onReplace],
  );

  const handleRemove = useCallback(() => {
    onRemove(index);
  }, [index, onRemove]);

  const src = photoPreviewSrc(photoDataUrl);

  return (
    <div className="announcement-form__photo-row">
      <div className="announcement-form__photo-preview">
        {photoDataUrl ? (
          <Image
            src={src}
            alt={`Фото ${index + 1}`}
            className="announcement-form__photo-img"
            width={120}
            height={120}
            unoptimized
            style={PHOTO_IMG_STYLE}
          />
        ) : (
          <div className="announcement-form__photo-placeholder">
            <Images size={24} />
            <span>{`Фото №${index + 1}`}</span>
          </div>
        )}
      </div>
      <label className="announcement-form__upload-field">
        {photoDataUrl ? "Заменить фото" : "Выбрать фото"}
        <input type="file" accept="image/*" onChange={handleFileChange} />
      </label>
      <button type="button" className="announcement-form__remove-photo" onClick={handleRemove} aria-label={`Удалить фото ${index + 1}`}>
        <X size={16} />
      </button>
    </div>
  );
});

export default function AnnouncementUpdatePageComponent() {
  const router = useRouter();
  const {
    announcementId,
    dict,
    isEquipment,
    isCoach,
    isMaster,
    title,
    setTitle,
    description,
    handleDescriptionChange,
    category,
    condition,
    currency,
    priceType,
    price,
    setPrice,
    priceHourly,
    setPriceHourly,
    country,
    city,
    phoneCall,
    phoneWhatsApp,
    isPhoneSynced,
    experience,
    setExperience,
    studentSkillLevel,
    setStudentSkillLevel,
    qualification,
    setQualification,
    countries,
    cities,
    equipmentType,
    ballDiameter,
    setBallDiameter,
    ballMaterial,
    setBallMaterial,
    ballNumbering,
    setBallNumbering,
    tableSize,
    setTableSize,
    tableMaterial,
    setTableMaterial,
    tableSlabThickness,
    setTableSlabThickness,
    tableFurnitureType,
    setTableFurnitureType,
    tableManufacturer,
    setTableManufacturer,
    furnitureKind,
    setFurnitureKind,
    cueCut,
    setCueCut,
    cueMaterial,
    setCueMaterial,
    cueComposition,
    setCueComposition,
    cueManufacturer,
    setCueManufacturer,
    accessoryType,
    setAccessoryType,
    uploadedPhotos,
    attemptedSubmit,
    saveError,
    isSaving,
    validation,
    photoCountLabel,
    updatePhoto,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    handleMultipleFileSelect,
    handlePhoneCallChange,
    handlePhoneWhatsAppChange,
    handlePhoneSyncInputChange,
    removePhotoField,
    handleSubmit,
    handleCountryComboboxChange,
    handleCityComboboxChange,
    handlePriceTypeSelect,
    handleCurrencySelect,
    handleCategorySelect,
    handleConditionSelect,
    handleEquipmentTypeSelect,
    dictionariesStatus,
    countriesLoad,
    countriesError,
    citiesLoad,
    citiesError,
    showCitiesEmpty,
    announcementEditBreadcrumbs,
    announcementStatus,
    announcementLoadError,
    goToDetail,
    handleDeleteClick,
    handleDeleteCancel,
    handleDeleteConfirm,
    isDeleteDialogOpen,
    isDeleting,
    user,
    initialized,
    isAuthorized,
    dropZoneClassName,
    countryCode,
  } = useAnnouncementUpdateForm();

  useEffect(() => {
    if (!announcementId) {
      router.replace("/announcement");
    }
  }, [announcementId, router]);

  if (!announcementId) {
    return null;
  }

  if (!isAuthorized) {
    return <AuthRequiredState initialized={initialized} />;
  }

  if (user?.type === "physical") {
    return null;
  }

  if (announcementStatus === "loading") {
    return (
      <main className="page-shell">
        <div className="page-shell__wrap max-w w-full">
          <p className="announcement-card__text" role="status">
            Загрузка объявления…
          </p>
        </div>
      </main>
    );
  }

  if (announcementStatus === "error") {
    return (
      <main className="page-shell">
        <div className="page-shell__wrap max-w w-full">
          <div className="auth-alert auth-alert--error" role="alert">
            {announcementLoadError ?? "Не удалось загрузить объявление."}
          </div>
          <PrimaryIconButton text="К списку объявлений" icon={X} onClick={() => router.push("/announcement")} />
        </div>
      </main>
    );
  }

  const formDisabled = isSaving || dictionariesStatus === "loading";

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <AppSectionBandFresh
          greenTitle="Лента платформы"
          title="Редактировать объявление"
          type="announcement"
          icon={Megaphone}
          filters={false}
          manager={true}
          breadcrumbItems={announcementEditBreadcrumbs}
        />
        <section className="announcement-page_update">
          <div className="announcement-card card-surface announcement-form">
            <h2 className="announcement-card__title announcement-form__title">
              <Save size={18} />
              <span>Редактирование объявления</span>
            </h2>



            {countriesLoad === "loading" ? (
              <p className="announcement-card__text" role="status">
                Загрузка списка стран…
              </p>
            ) : null}
            {countriesError ? (
              <p className="auth-alert auth-alert--error" role="alert">
                {countriesError}
              </p>
            ) : null}

            <div className="announcement-form__grid">
              <Input
                label="Заголовок"
                required
                value={title}
                onChange={setTitle}
                placeholder="Например: Кий ручной работы"
                leadingIcon={<FileText size={16} />}
                invalid={attemptedSubmit && !validation.isTitleValid}
                disabled={formDisabled}
              />
              <SelectDropdown
                label="Тип цены"
                required
                value={priceType}
                options={dict.priceTypeOptions}
                onChange={handlePriceTypeSelect}
                ariaLabel="Тип цены"
                leadingIcon={<ReceiptText size={16} />}
                invalid={attemptedSubmit && !validation.isPriceTypeValid}
                disabled={formDisabled}
              />
              {priceType ? (
                <>
                  {priceType === "fixed" ? (
                    <Input
                      label="Цена"
                      type="number"
                      value={price}
                      onChange={setPrice}
                      placeholder="Введите сумму"
                      leadingIcon={<Telescope size={16} />}
                      invalid={attemptedSubmit && !validation.isPriceValid}
                      disabled={formDisabled}
                    />
                  ) : null}
                  {priceType === "hourly" ? (
                    <Input
                      label="Цена за час"
                      type="number"
                      value={priceHourly}
                      onChange={setPriceHourly}
                      placeholder="Введите почасовую ставку"
                      leadingIcon={<Clock size={16} />}
                      invalid={attemptedSubmit && !validation.isPriceValid}
                      disabled={formDisabled}
                    />
                  ) : null}
                  {priceType !== "negotiable" ? (
                    <SelectDropdown
                      label="Валюта"
                      required
                      value={currency}
                      options={CURRENCY_OPTIONS}
                      onChange={handleCurrencySelect}
                      ariaLabel="Валюта"
                      leadingIcon={<ReceiptText size={16} />}
                      invalid={attemptedSubmit && !validation.isCurrencyValid}
                      disabled={formDisabled}
                    />
                  ) : null}
                </>
              ) : null}
              <ComboboxComponent
                items={countries}
                label="Выберите страну"
                value={country}
                placeholder="Страна"
                getKey={geoComboKey}
                getValue={geoComboLabel}
                onChange={handleCountryComboboxChange}
                emptyText={countriesLoad === "loading" ? "Загрузка…" : "Нет стран"}
                leadingIcon={<MapPin size={16} />}
                disabled={formDisabled}
              />
              {citiesError ? (
                <p className="auth-alert auth-alert--error" role="alert">
                  {citiesError}
                </p>
              ) : null}
              {showCitiesEmpty ? (
                <p className="announcement-card__text" role="status">
                  Для выбранной страны города не найдены.
                </p>
              ) : null}
              <ComboboxComponent
                items={cities}
                label="Выберите город"
                required
                invalid={attemptedSubmit && !validation.isCityValid}
                value={city}
                placeholder="Город"
                getKey={geoComboKey}
                getValue={geoComboLabel}
                onChange={handleCityComboboxChange}
                emptyText={
                  !countryCode
                    ? "Сначала выберите страну"
                    : citiesLoad === "loading"
                      ? "Загрузка…"
                      : "Нет городов"
                }
                leadingIcon={<MapPin size={16} />}
                disabled={formDisabled}
              />
              <div>
                <Input
                  label="Телефон (для звонков)"
                  required
                  type="tel"
                  value={phoneCall}
                  onChange={handlePhoneCallChange}
                  placeholder="+7 700 000 00 00"
                  leadingIcon={<Phone size={16} />}
                  invalid={attemptedSubmit && !validation.isPhoneCallValid}
                  disabled={formDisabled}
                />
                <div className="announcement-form__sync-checkbox">
                  <label>
                    <input type="checkbox" checked={isPhoneSynced} onChange={handlePhoneSyncInputChange} disabled={formDisabled} />
                    WhatsApp совпадает с номером телефона
                  </label>
                </div>
              </div>

              <div>
                <Input
                  label="WhatsApp"
                  required
                  type="tel"
                  value={phoneWhatsApp}
                  onChange={handlePhoneWhatsAppChange}
                  placeholder="+7 700 000 00 00"
                  leadingIcon={<Phone size={16} />}
                  invalid={attemptedSubmit && !validation.isPhoneWhatsAppValid}
                  disabled={formDisabled}
                />
              </div>
              <SelectDropdown
                label="Категория"
                required
                value={category}
                options={dict.categoryOptions}
                onChange={handleCategorySelect}
                ariaLabel="Категория объявления"
                leadingIcon={<PackageSearch size={16} />}
                invalid={attemptedSubmit && !validation.isCategoryValid}
                disabled={formDisabled}
              />
              {isEquipment ? (
                <SelectDropdown
                  label="Состояние товара"
                  required
                  value={condition}
                  options={dict.conditionOptions}
                  onChange={handleConditionSelect}
                  ariaLabel="Состояние товара"
                  leadingIcon={<ShieldCheck size={16} />}
                  invalid={attemptedSubmit && !validation.isConditionValid}
                  disabled={formDisabled}
                />
              ) : null}
              {isEquipment ? (
                <SelectDropdown
                  label="Подкатегория оборудования"
                  required
                  value={equipmentType}
                  options={dict.equipmentOptions}
                  onChange={handleEquipmentTypeSelect}
                  ariaLabel="Подкатегория оборудования"
                  leadingIcon={<Layers3 size={16} />}
                  invalid={attemptedSubmit && !validation.isEquipmentTypeValid}
                  disabled={formDisabled}
                />
              ) : null}

              {isEquipment && equipmentType === "ball" ? (
                <>
                  <Input
                    label="Диаметр шаров"
                    type="number"
                    min={0}
                    step={1}
                    value={ballDiameter}
                    onChange={setBallDiameter}
                    placeholder="Например: 57 (мм)"
                    leadingIcon={<CircleDot size={16} />}
                    disabled={formDisabled}
                  />
                  <Input
                    label="Материал шаров"
                    value={ballMaterial}
                    onChange={setBallMaterial}
                    placeholder="Например: фенол"
                    leadingIcon={<Gem size={16} />}
                    disabled={formDisabled}
                  />
                  <SelectDropdown
                    label="Нумерация"
                    value={ballNumbering}
                    options={BALL_NUMBERING_OPTIONS}
                    onChange={setBallNumbering}
                    ariaLabel="Нумерация шаров"
                    leadingIcon={<Type size={16} />}
                    disabled={formDisabled}
                  />
                </>
              ) : null}

              {isEquipment && equipmentType === "table" ? (
                <>
                  <Input
                    label="Производитель стола"
                    value={tableManufacturer}
                    onChange={setTableManufacturer}
                    placeholder="Например: Brunswick"
                    leadingIcon={<Factory size={16} />}
                    disabled={formDisabled}
                  />
                  <Input
                    label="Размер стола"
                    value={tableSize}
                    onChange={setTableSize}
                    placeholder="Например: 284 x 142 см"
                    leadingIcon={<Ruler size={16} />}
                    disabled={formDisabled}
                  />
                  <Input
                    label="Материал стола"
                    value={tableMaterial}
                    onChange={setTableMaterial}
                    placeholder="Например: сланец"
                    leadingIcon={<Factory size={16} />}
                    disabled={formDisabled}
                  />
                  <Input
                    label="Толщина плиты"
                    type="number"
                    min={0}
                    step={1}
                    value={tableSlabThickness}
                    onChange={setTableSlabThickness}
                    placeholder="Например: 25 (мм)"
                    leadingIcon={<Sofa size={16} />}
                    disabled={formDisabled}
                  />
                  <Input
                    label="Обивка / отделка стола"
                    value={tableFurnitureType}
                    onChange={setTableFurnitureType}
                    placeholder="Например: кожа, лён"
                    leadingIcon={<Palette size={16} />}
                    disabled={formDisabled}
                  />
                </>
              ) : null}

              {isEquipment && equipmentType === "furniture" ? (
                <Input
                  label="Вид мебели"
                  value={furnitureKind}
                  onChange={setFurnitureKind}
                  placeholder="Например: стулья, стойки для киев, светильники"
                  leadingIcon={<Sofa size={16} />}
                  disabled={formDisabled}
                />
              ) : null}

              {isEquipment && equipmentType === "cue" ? (
                <>
                  <Input
                    label="Запил кия"
                    value={cueCut}
                    onChange={setCueCut}
                    placeholder="Например: венский, плоский"
                    leadingIcon={<Palette size={16} />}
                    disabled={formDisabled}
                  />
                  <Input
                    label="Материал кия"
                    value={cueMaterial}
                    onChange={setCueMaterial}
                    placeholder="Например: карбон"
                    leadingIcon={<TreePine size={16} />}
                    disabled={formDisabled}
                  />
                  <SelectDropdown
                    label="Состав кия"
                    value={cueComposition}
                    options={dict.cueCompositionOptions}
                    onChange={setCueComposition}
                    ariaLabel="Состав кия"
                    leadingIcon={<Layers3 size={16} />}
                    disabled={formDisabled}
                  />
                  <Input
                    label="Производитель кия"
                    value={cueManufacturer}
                    onChange={setCueManufacturer}
                    placeholder="Например: Predator"
                    leadingIcon={<Factory size={16} />}
                    disabled={formDisabled}
                  />
                </>
              ) : null}

              {isEquipment && equipmentType === "accessory" ? (
                <Input
                  label="Тип аксессуара"
                  value={accessoryType}
                  onChange={setAccessoryType}
                  placeholder="Например: мостик, треугольник, держатель мела"
                  leadingIcon={<Package size={16} />}
                  disabled={formDisabled}
                />
              ) : null}
              {isCoach ? (
                <SelectDropdown
                  label="Уровень учеников"
                  value={studentSkillLevel}
                  options={ANNOUNCEMENT_STUDENT_SKILL_OPTIONS}
                  onChange={setStudentSkillLevel}
                  ariaLabel="Уровень учеников"
                  leadingIcon={<GraduationCap size={16} />}
                  disabled={formDisabled}
                />
              ) : null}
              {isCoach || isMaster ? (
                <Input
                  label="Опыт специалиста"
                  type="number"
                  min={0}
                  step={1}
                  value={experience}
                  onChange={setExperience}
                  placeholder="Лет опыта, например: 7"
                  leadingIcon={<UserCog size={16} />}
                  disabled={formDisabled}
                />
              ) : null}
              {isCoach ? (
                <Input
                  label="Квалификация / звание"
                  value={qualification}
                  onChange={setQualification}
                  placeholder="Например: КМС, сертифицированный тренер"
                  leadingIcon={<Award size={16} />}
                  disabled={formDisabled}
                />
              ) : null}
              {isMaster ? (
                <SelectDropdown
                  label="Тип работы"
                  required
                  value={qualification}
                  options={ANNOUNCEMENT_MASTER_WORK_TYPE_OPTIONS}
                  onChange={setQualification}
                  ariaLabel="Тип работы"
                  leadingIcon={<Award size={16} />}
                  invalid={attemptedSubmit && !validation.isMasterWorkTypeValid}
                  disabled={formDisabled}
                />
              ) : null}
            </div>
            <div className="announcement-form__group">
              <h3 className="announcement-form__subtitle">
                <Edit size={16} />
                <span>Описание</span>
              </h3>
              <label className="contact-field contact-field--textarea">
                <span className="app-input__label">
                  Текст объявления
                  <span className="app-input__label-star" aria-hidden="true">
                    *
                  </span>
                </span>
                <div className="contact-field__textarea-wrap">
                  <Edit size={14} />
                  <textarea
                    value={description}
                    placeholder="Описание"
                    onChange={handleDescriptionChange}
                    maxLength={DESCRIPTION_MAX_LENGTH}
                    rows={6}
                    disabled={formDisabled}
                  />
                </div>
                <div className="contact-field__meta">
                  <span style={{ fontSize: "var(--fs-md)" }}>Минимум 10 символов</span>
                  <span style={{ fontSize: "var(--fs-md)" }}>
                    {description.length}/{DESCRIPTION_MAX_LENGTH}
                  </span>
                </div>
              </label>
            </div>
            <div className="announcement-form__group">
              <div className="announcement-form__media-head">
                <h3 className="announcement-form__subtitle">
                  <Images size={16} />
                  <span>Фото ({photoCountLabel})</span>
                </h3>
                <span className="announcement-form__hint">Лимит: {PHOTO_LIMIT} изображений</span>
              </div>

              <div className={dropZoneClassName} onDragOver={handleDragOver} onDragLeave={handleDragLeave} onDrop={handleDrop}>
                <div className="announcement-form__drop-zone-content">
                  <Images size={32} />
                  <div>
                    <p>
                      Перетащите фото сюда или{" "}
                      <label className="announcement-form__drop-zone-link">
                        выберите файлы
                        <input
                          type="file"
                          multiple
                          accept="image/*"
                          onChange={handleMultipleFileSelect}
                          className="announcement-form__drop-zone-input"
                          disabled={formDisabled}
                        />
                      </label>
                    </p>
                    <small>Можно выбрать несколько файлов одновременно</small>
                  </div>
                </div>
              </div>

              <div className="announcement-form__photos">
                {uploadedPhotos.map((photoDataUrl, index) => (
                  <AnnouncementUpdatePhotoRow
                    key={`photo-${index}`}
                    index={index}
                    photoDataUrl={photoDataUrl}
                    onReplace={updatePhoto}
                    onRemove={removePhotoField}
                  />
                ))}
              </div>
            </div>
            {saveError ? (
              <div className="auth-alert auth-alert--error" role="alert">
                {saveError}
              </div>
            ) : null}
            {isSaving ? (
              <p className="announcement-card__text" role="status">
                Сохранение изменений…
              </p>
            ) : null}
            <div className="announcement-form__actions announcement-form__actions--submit">
              <PrimaryIconButton text="Отмена" icon={X} onClick={goToDetail} disabled={isSaving} />
              <PrimaryIconButton text="Удалить" icon={Trash2} onClick={handleDeleteClick} disabled={isSaving} />
              <PrimaryIconButton text="Сохранить изменения" icon={Save} onClick={handleSubmit} disabled={formDisabled} />
            </div>
          </div>
        </section>
      </div>
      <ConfirmDialog
        isOpen={isDeleteDialogOpen}
        title="Удалить объявление?"
        description="Объявление будет удалено без возможности восстановления."
        confirmText="Удалить"
        isConfirming={isDeleting}
        onCancel={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
      />
    </main>
  );
}

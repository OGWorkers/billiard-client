"use client";

import { memo, useCallback, type ChangeEvent, type CSSProperties } from "react";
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
  Plus,
  ReceiptText,
  Ruler,
  ShieldCheck,
  Sofa,
  Telescope,
  TreePine,
  Type,
  UserCog,
  X,
} from "lucide-react";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import type { BreadcrumbItem } from "@/components/layout/AppBreadcrumbs";
import Input from "@/components/form/InputComponent";
import SelectDropdown from "@/components/form/SelectDropdown";
import ComboboxComponent from "@/components/form/ComboboxComponent";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import { useAnnouncementCreateForm, type GeoComboItem } from "@/hooks/useAnnouncementCreateForm";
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
import "@/styles/announcement/common.css";
import "@/styles/announcement/form.css";
import "@/app/(public)/contact/contact.css";

const ANNOUNCEMENT_CREATE_BREADCRUMBS: BreadcrumbItem[] = [
  { label: "Главная", href: "/" },
  { label: "Объявления", href: "/announcement" },
  { label: "Создать объявление" },
];

const PHOTO_IMG_STYLE: CSSProperties = { objectFit: "cover" };

const geoComboKey = (item: GeoComboItem) => item.value;
const geoComboLabel = (item: GeoComboItem) => item.label;

type AnnouncementCreatePhotoRowProps = {
  index: number;
  photoDataUrl: string;
  onReplace: (index: number, dataUrl: string) => void;
  onRemove: (index: number) => void;
};

const AnnouncementCreatePhotoRow = memo(function AnnouncementCreatePhotoRow({
  index,
  photoDataUrl,
  onReplace,
  onRemove,
}: AnnouncementCreatePhotoRowProps) {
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

  return (
    <div className="announcement-form__photo-row">
      <div className="announcement-form__photo-preview">
        {photoDataUrl ? (
          <Image
            src={photoDataUrl}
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

export default function AnnouncementCreatePageComponent() {
  const {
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
    isDragging,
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
    goToAnnouncementList,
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
    countryCode,
  } = useAnnouncementCreateForm();

  const dropZoneClassName =
    `announcement-form__drop-zone${isDragging ? " announcement-form__drop-zone--dragging" : ""}`;

  const showCitiesEmpty =
    Boolean(countryCode) &&
    citiesLoad === "ready" &&
    cities.length === 0 &&
    !citiesError;

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <AppSectionBandFresh
          greenTitle="Лента платформы"
          title="Создать объявление"
          type="announcement"
          icon={Megaphone}
          filters={false}
          manager={true}
          breadcrumbItems={ANNOUNCEMENT_CREATE_BREADCRUMBS}
        />
        <section className="announcement-page_update">
          <div className="announcement-card card-surface announcement-form">
            <h2 className="announcement-card__title announcement-form__title">
              <Plus size={18} />
              <span>Создание объявления</span>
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
                    />
                  ) : null}
                </>
              ) : null}
              <ComboboxComponent
                items={countries}
                label="Выберите страну"
                required
                invalid={attemptedSubmit && !validation.isCountryValid}
                value={country}
                placeholder="Страна"
                getKey={geoComboKey}
                getValue={geoComboLabel}
                onChange={handleCountryComboboxChange}
                emptyText={countriesLoad === "loading" ? "Загрузка…" : "Нет стран"}
                leadingIcon={<MapPin size={16} />}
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
                />
                <div className="announcement-form__sync-checkbox">
                  <label>
                    <input type="checkbox" checked={isPhoneSynced} onChange={handlePhoneSyncInputChange} />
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
                  />
                  <Input
                    label="Материал шаров"
                    value={ballMaterial}
                    onChange={setBallMaterial}
                    placeholder="Например: фенол"
                    leadingIcon={<Gem size={16} />}
                  />
                  <SelectDropdown
                    label="Нумерация"
                    value={ballNumbering}
                    options={BALL_NUMBERING_OPTIONS}
                    onChange={setBallNumbering}
                    ariaLabel="Нумерация шаров"
                    leadingIcon={<Type size={16} />}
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
                  />
                  <Input
                    label="Размер стола"
                    value={tableSize}
                    onChange={setTableSize}
                    placeholder="Например: 284 x 142 см"
                    leadingIcon={<Ruler size={16} />}
                  />
                  <Input
                    label="Материал стола"
                    value={tableMaterial}
                    onChange={setTableMaterial}
                    placeholder="Например: сланец"
                    leadingIcon={<Factory size={16} />}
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
                  />
                  <Input
                    label="Обивка / отделка стола"
                    value={tableFurnitureType}
                    onChange={setTableFurnitureType}
                    placeholder="Например: кожа, лён"
                    leadingIcon={<Palette size={16} />}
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
                  />
                  <Input
                    label="Материал кия"
                    value={cueMaterial}
                    onChange={setCueMaterial}
                    placeholder="Например: карбон"
                    leadingIcon={<TreePine size={16} />}
                  />
                  <SelectDropdown
                    label="Состав кия"
                    value={cueComposition}
                    options={dict.cueCompositionOptions}
                    onChange={setCueComposition}
                    ariaLabel="Состав кия"
                    leadingIcon={<Layers3 size={16} />}
                  />
                  <Input
                    label="Производитель кия"
                    value={cueManufacturer}
                    onChange={setCueManufacturer}
                    placeholder="Например: Predator"
                    leadingIcon={<Factory size={16} />}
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
                />
              ) : null}
              {isCoach ? (
                <Input
                  label="Квалификация / звание"
                  value={qualification}
                  onChange={setQualification}
                  placeholder="Например: КМС, сертифицированный тренер"
                  leadingIcon={<Award size={16} />}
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
                />
              ) : null}
            </div>
            <div className="announcement-form__group">
              <h3 className="announcement-form__subtitle">
                <Edit size={16} />
                <span>Описание</span>
              </h3>
              <label className="contact-field contact-field--textarea">
                <span className="app-input__label">Текст объявления</span>
                <div className="contact-field__textarea-wrap">
                  <Edit size={14} />
                  <textarea
                    value={description}
                    placeholder="Описание"
                    onChange={handleDescriptionChange}
                    maxLength={DESCRIPTION_MAX_LENGTH}
                    rows={6}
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
                        />
                      </label>
                    </p>
                    <small>Можно выбрать несколько файлов одновременно</small>
                  </div>
                </div>
              </div>

              <div className="announcement-form__photos">
                {uploadedPhotos.map((photoDataUrl, index) => (
                  <AnnouncementCreatePhotoRow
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
                Публикация объявления…
              </p>
            ) : null}
            <div className="announcement-form__actions announcement-form__actions--submit">
              <PrimaryIconButton text="Отмена" icon={X} onClick={goToAnnouncementList} disabled={isSaving} />
              <PrimaryIconButton
                text="Создать объявление"
                icon={Plus}
                onClick={handleSubmit}
                disabled={isSaving || dictionariesStatus === "loading"}
              />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

"use client";

import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Award,
  CircleDot,
  Factory,
  FileText,
  Gem,
  Images,
  Layers3,
  MapPin,
  Megaphone,
  PackageSearch,
  Palette,
  Phone,
  Plus,
  ReceiptText,
  Ruler,
  Save,
  ShieldCheck,
  Sofa,
  Table2,
  Telescope,
  Trash2,
  Type,
  UserCog,
  Wrench,
  X,
} from "lucide-react";
import AppSectionBandFresh from "@/components/layout/AppSectionBandFresh";
import Input from "@/components/form/InputComponent";
import SelectDropdown, { type SelectOption } from "@/components/form/SelectDropdown";
import PrimaryIconButton from "@/components/button/PrimaryIconButton";
import AuthRequiredState from "@/components/feedback/AuthRequiredState";
import { useRequireAuth } from "@/hooks/useRequireAuth";
import "@/styles/announcement/common.css";
import "@/styles/announcement/form.css";

type Category = "equipment" | "coach" | "master";
type PriceType = "fixed" | "negotiable" | "hourly";
type ConditionType = "new" | "used";
type EquipmentType = "ball" | "table" | "furniture" | "cue" | "accessory";
const PHOTO_LIMIT = 5;

type AnnouncementDictionaries = {
  cityOptions: SelectOption[];
  categoryOptions: SelectOption[];
  priceTypeOptions: SelectOption[];
  conditionOptions: SelectOption[];
  equipmentOptions: SelectOption[];
  ballDiameterOptions: SelectOption[];
  ballMaterialOptions: SelectOption[];
  cueBallColorOptions: SelectOption[];
  tableSizeOptions: SelectOption[];
  tableMaterialOptions: SelectOption[];
  tableSlabOptions: SelectOption[];
  furnitureOptions: SelectOption[];
  cueViewOptions: SelectOption[];
  cueTrimmingOptions: SelectOption[];
  cueMaterialOptions: SelectOption[];
  cueCompositionOptions: SelectOption[];
  accessoryOptions: SelectOption[];
  masterActionOptions: SelectOption[];
};

const EMPTY_DICTIONARIES: AnnouncementDictionaries = {
  cityOptions: [],
  categoryOptions: [],
  priceTypeOptions: [],
  conditionOptions: [],
  equipmentOptions: [],
  ballDiameterOptions: [],
  ballMaterialOptions: [],
  cueBallColorOptions: [],
  tableSizeOptions: [],
  tableMaterialOptions: [],
  tableSlabOptions: [],
  furnitureOptions: [],
  cueViewOptions: [],
  cueTrimmingOptions: [],
  cueMaterialOptions: [],
  cueCompositionOptions: [],
  accessoryOptions: [],
  masterActionOptions: [],
};

async function loadAnnouncementDictionaries(): Promise<AnnouncementDictionaries> {
  const response = await fetch("/api/announcements/dictionaries", { method: "GET", cache: "no-store" });
  if (!response.ok) throw new Error("Failed to load dictionaries");
  return (await response.json()) as AnnouncementDictionaries;
}

export default function AnnouncementUpdatePageComponent() {
  const router = useRouter();
  const { user, initialized, isAuthorized } = useRequireAuth();
  const params = useParams<{ id: string }>();
  const announcementId = params.id ?? "";
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<Category>("equipment");
  const [condition, setCondition] = useState<ConditionType>("used");
  const [priceType, setPriceType] = useState<PriceType>("fixed");
  const [price, setPrice] = useState("");
  const [city, setCity] = useState("");
  const [phone, setPhone] = useState("");
  const [experience, setExperience] = useState("");
  const [qualification, setQualification] = useState("");
  const [masterActionType, setMasterActionType] = useState("");
  const [equipmentType, setEquipmentType] = useState<EquipmentType>("ball");
  const [ballDiameter, setBallDiameter] = useState("");
  const [ballMaterial, setBallMaterial] = useState("");
  const [ballNumbering, setBallNumbering] = useState("true");
  const [cueBallColor, setCueBallColor] = useState("");
  const [cueBallDiameter, setCueBallDiameter] = useState("");
  const [tableManufacturer, setTableManufacturer] = useState("");
  const [tableSize, setTableSize] = useState("");
  const [tableMaterial, setTableMaterial] = useState("");
  const [tableSlabThickness, setTableSlabThickness] = useState("");
  const [furnitureType, setFurnitureType] = useState("");
  const [cueView, setCueView] = useState("");
  const [cueTrimming, setCueTrimming] = useState("");
  const [cueMaterial, setCueMaterial] = useState("");
  const [cueComposition, setCueComposition] = useState("");
  const [cueManufacturer, setCueManufacturer] = useState("");
  const [accessoryType, setAccessoryType] = useState("");
  const [photoUrls, setPhotoUrls] = useState<string[]>([""]);
  const [dictionaries, setDictionaries] = useState<AnnouncementDictionaries | null>(null);
  const [isDictionariesLoading, setIsDictionariesLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function bootstrapDictionaries() {
      try {
        const data = await loadAnnouncementDictionaries();
        if (!cancelled) setDictionaries(data);
      } catch {
        if (!cancelled) setDictionaries(EMPTY_DICTIONARIES);
      } finally {
        if (!cancelled) setIsDictionariesLoading(false);
      }
    }
    void bootstrapDictionaries();
    return () => {
      cancelled = true;
    };
  }, []);

  const dict = dictionaries ?? EMPTY_DICTIONARIES;
  const isEquipment = category === "equipment";
  const isCoach = category === "coach";
  const isMaster = category === "master";
  const canShowPriceValue = priceType !== "negotiable";
  const photoCountLabel = useMemo(() => `${photoUrls.filter((url) => url.trim().length > 0).length}/${PHOTO_LIMIT}`, [photoUrls]);

  useEffect(() => {
    if (!initialized) return;
    if (user?.type === "physical") {
      router.replace("/announcement");
    }
  }, [initialized, router, user?.type]);

  function updatePhoto(index: number, value: string) {
    setPhotoUrls((prev) => prev.map((item, idx) => (idx === index ? value : item)));
  }
  function addPhotoField() {
    setPhotoUrls((prev) => (prev.length >= PHOTO_LIMIT ? prev : [...prev, ""]));
  }
  function removePhotoField(index: number) {
    setPhotoUrls((prev) => (prev.length === 1 ? [""] : prev.filter((_, idx) => idx !== index)));
  }
  function handleSubmit() {
    const payload = {
      id: announcementId,
      title,
      description,
      category,
      condition: isEquipment ? condition : undefined,
      price_type: priceType,
      price: canShowPriceValue ? Number(price || 0) : null,
      city,
      phone,
      experience: isCoach || isMaster ? experience : undefined,
      qualification: isCoach ? qualification : undefined,
      action_type: isMaster ? masterActionType : undefined,
      equipment_type: isEquipment ? equipmentType : undefined,
      images: photoUrls
        .map((url, index) => ({ image_url: url.trim(), order_index: index }))
        .filter((item) => item.image_url !== ""),
    };

    void (async () => {
      try {
        const response = await fetch(`/api/announcements/${announcementId}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (response.ok) {
          router.push(`/announcement/${announcementId}`);
          return;
        }
      } catch {
        // fallback while backend update endpoint is not finalized
      }
      console.log("Update announcement payload", payload);
    })();
  }
  function handleDelete() {
    void (async () => {
      try {
        const response = await fetch(`/api/announcements/${announcementId}`, {
          method: "DELETE",
        });
        if (response.ok) {
          router.push("/announcement");
          return;
        }
      } catch {
        // fallback while backend delete endpoint is not finalized
      }
      console.log("Delete announcement payload", { id: announcementId });
    })();
  }

  useEffect(() => {
    let cancelled = false;
    async function bootstrapAnnouncement() {
      try {
        const response = await fetch(`/api/announcements/${announcementId}`, {
          method: "GET",
          cache: "no-store",
        });
        if (!response.ok) return;
        const payload = await response.json();
        const row = payload?.item ?? payload;
        if (!row || cancelled) return;
        setTitle(String(row.title ?? ""));
        setDescription(String(row.description ?? ""));
        setCategory((row.category as Category) ?? "equipment");
        setCondition((row.condition as ConditionType) ?? "used");
        setPriceType((row.price_type as PriceType) ?? "fixed");
        setPrice(String(row.price ?? ""));
        setCity(String(row.city ?? ""));
        setPhone(String(row.phone ?? ""));
        setExperience(String(row.experience ?? ""));
        setQualification(String(row.qualification ?? ""));
        setMasterActionType(String(row.action_type ?? ""));
        setEquipmentType((row.equipment_type as EquipmentType) ?? "ball");
        if (Array.isArray(row.images) && row.images.length > 0) {
          setPhotoUrls(row.images.map((item: any) => String(item.image_url ?? item.url ?? "")).filter(Boolean));
        }
      } catch {
        // keep local defaults when endpoint is unavailable
      }
    }
    if (announcementId) {
      void bootstrapAnnouncement();
    }
    return () => {
      cancelled = true;
    };
  }, [announcementId]);

  if (!announcementId) {
    router.push("/announcement");
    return null;
  }

  if (!isAuthorized) {
    return <AuthRequiredState initialized={initialized} />;
  }

  if (user?.type === "physical") {
    return null;
  }

  return (
    <main className="page-shell">
      <div className="page-shell__wrap max-w w-full">
        <AppSectionBandFresh greenTitle="Лента платформы" title={`Редактировать объявление #${announcementId}`} type="announcement" icon={Megaphone} filters={false} manager={true} />
        <section className="announcement-page">
          <div className="announcement-card card-surface announcement-form">
            <h2 className="announcement-card__title announcement-form__title">
              <Save size={18} />
              <span>{`Редактирование объявления #${announcementId}`}</span>
            </h2>
            <p className="announcement-card__text">Поля соответствуют логике категорий и подкатегорий. Значения селектов сейчас заданы как справочники и далее могут подгружаться из БД.</p>
            {isDictionariesLoading ? <p className="announcement-card__text">Загрузка справочников...</p> : null}
            <div className="announcement-form__grid">
              <Input label="Заголовок" required value={title} onChange={setTitle} placeholder="Например: Кий ручной работы" />
              <SelectDropdown label="Категория" required value={category} options={dict.categoryOptions} onChange={(value) => setCategory(value as Category)} ariaLabel="Категория объявления" leadingIcon={<PackageSearch size={16} />} />
              <SelectDropdown label="Тип цены" required value={priceType} options={dict.priceTypeOptions} onChange={(value) => setPriceType(value as PriceType)} ariaLabel="Тип цены" leadingIcon={<ReceiptText size={16} />} />
              {canShowPriceValue ? <Input label={priceType === "hourly" ? "Цена за час (от)" : "Цена (от)"} type="number" value={price} onChange={setPrice} placeholder="Введите сумму" leadingIcon={<Telescope size={16} />} /> : null}
              <SelectDropdown label="Город" required value={city} options={dict.cityOptions} onChange={setCity} ariaLabel="Город" leadingIcon={<MapPin size={16} />} />
              <Input label="Телефон" required type="tel" value={phone} onChange={setPhone} placeholder="+7 700 000 00 00" leadingIcon={<Phone size={16} />} />
              {isEquipment ? (
                <>
                  <SelectDropdown label="Подкатегория оборудования" required value={equipmentType} options={dict.equipmentOptions} onChange={(value) => setEquipmentType(value as EquipmentType)} ariaLabel="Подкатегория оборудования" leadingIcon={<Layers3 size={16} />} />
                  <SelectDropdown label="Состояние товара" required value={condition} options={dict.conditionOptions} onChange={(value) => setCondition(value as ConditionType)} ariaLabel="Состояние товара" leadingIcon={<ShieldCheck size={16} />} />
                </>
              ) : null}
              {isCoach || isMaster ? <Input label="Опыт специалиста" value={experience} onChange={setExperience} placeholder="Например: 7 лет" leadingIcon={<UserCog size={16} />} /> : null}
              {isCoach ? <Input label="Квалификация / звание" value={qualification} onChange={setQualification} placeholder="Например: КМС, сертифицированный тренер" leadingIcon={<Award size={16} />} /> : null}
              {isMaster ? <SelectDropdown label="Тип услуги" required value={masterActionType} options={dict.masterActionOptions} onChange={setMasterActionType} ariaLabel="Тип услуги мастера" leadingIcon={<Wrench size={16} />} /> : null}
            </div>
            <div className="announcement-form__group">
              <h3 className="announcement-form__subtitle"><FileText size={16} /><span>Описание</span></h3>
              <label className="announcement-form__textarea-wrap">
                <span className="announcement-form__label">Текст объявления <span className="app-input__label-star">*</span></span>
                <textarea className="announcement-form__textarea" value={description} onChange={(event) => setDescription(event.target.value)} rows={6} placeholder="Четко опишите товар или услугу" />
              </label>
            </div>
            <div className="announcement-form__group">
              <div className="announcement-form__media-head">
                <h3 className="announcement-form__subtitle"><Images size={16} /><span>Фото ({photoCountLabel})</span></h3>
                <span className="announcement-form__hint">Лимит: {PHOTO_LIMIT} изображений</span>
              </div>
              <div className="announcement-form__photos">
                {photoUrls.map((url, index) => (
                  <div key={`photo-${index}`} className="announcement-form__photo-row">
                    <Input label={`Фото #${index + 1}`} value={url} onChange={(value) => updatePhoto(index, value)} placeholder="https://..." />
                    <button type="button" className="announcement-form__remove-photo" onClick={() => removePhotoField(index)} aria-label={`Удалить фото ${index + 1}`}>
                      <X size={16} />
                    </button>
                  </div>
                ))}
              </div>
              <div className="announcement-form__actions announcement-form__actions--media">
                <PrimaryIconButton text="Добавить фото" icon={Plus} onClick={addPhotoField} disabled={photoUrls.length >= PHOTO_LIMIT} />
              </div>
            </div>
            <div className="announcement-form__actions announcement-form__actions--submit">
              <PrimaryIconButton text="Отмена" icon={X} onClick={() => router.push(`/announcement/${announcementId}`)} />
              <PrimaryIconButton text="Удалить" icon={Trash2} onClick={handleDelete} />
              <PrimaryIconButton text="Сохранить изменения" icon={Save} onClick={handleSubmit} />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
